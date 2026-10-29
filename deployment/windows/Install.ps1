# Install a private, additive Hozurak instance. No existing database is reused.
$ErrorActionPreference='Stop'
Set-StrictMode -Version 2
$root=Join-Path $env:ProgramData 'Hozurak'
$bundle=$PSScriptRoot
function Native([string]$exe,[string[]]$arguments) {
 & $exe @arguments
 if($LASTEXITCODE -ne 0) { throw "Native operation failed: $([IO.Path]::GetFileName($exe)) (exit $LASTEXITCODE)" }
}
function NativeScalar([string]$exe,[string[]]$arguments) {
 $rows=@(& $exe @arguments)
 if($LASTEXITCODE -ne 0){throw "Native query failed: $([IO.Path]::GetFileName($exe)) (exit $LASTEXITCODE)"}
 # Windows PowerShell propagates empty native output even through a string cast.
 return ($rows -join "`n").Trim()
}
function Secret {
 $bytes=New-Object byte[] 32
 $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
 try{$rng.GetBytes($bytes)}finally{$rng.Dispose()}
 return ([BitConverter]::ToString($bytes)).Replace('-','').ToLowerInvariant()
}
function PrivateFile([string]$file) {
 Native icacls.exe @($file,'/inheritance:r','/grant:r','*S-1-5-32-544:F','*S-1-5-18:F')
}
function InitdbPassword([string]$file,[string]$password) {
 # initdb drops the Administrators group; its restricted token keeps the user's SID.
 [IO.File]::WriteAllText($file,'')
 $sid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
 Native icacls.exe @($file,'/inheritance:r','/grant:r','*S-1-5-32-544:F','*S-1-5-18:F',"*$($sid):(R,W)")
 [IO.File]::WriteAllText($file,$password)
 Native icacls.exe @($file,'/grant:r',"*$($sid):R")
}
function DataPermissions([string]$data) {
 # Do not traverse tablespace junctions or any path outside this owned cluster.
 $pending=New-Object 'System.Collections.Generic.Queue[string]'
 $pending.Enqueue($data)
 while($pending.Count) {
  $directory=$pending.Dequeue()
  if((Get-Item -LiteralPath $directory -Force).Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Data ACL repair refuses junctions and symlinks.'}
  foreach($item in Get-ChildItem -LiteralPath $directory -Force) {
   if($item.Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Data ACL repair refuses junctions and symlinks.'}
   if($item.PSIsContainer){$pending.Enqueue($item.FullName)}
  }
 }
 # (OI)(CI) belongs on the directory. /T with these grants can empty file DACLs.
 Native icacls.exe @($data,'/inheritance:r','/grant:r','*S-1-5-32-544:(OI)(CI)F','*S-1-5-18:(OI)(CI)F','*S-1-5-20:(OI)(CI)F','/Q')
 if(Get-ChildItem -LiteralPath $data -Force | Select-Object -First 1) {
  Native icacls.exe @((Join-Path $data '*'),'/reset','/T','/Q')
 }
}
function Readiness {
 try{ $r=Invoke-RestMethod http://127.0.0.1:3000/api/health -TimeoutSec 5; return $r.ready -eq $true }catch{return $false}
}
function ValidatePackage([string]$base) {
 $manifest=Get-Content (Join-Path $base 'manifest.json') -Raw | ConvertFrom-Json
 foreach($item in $manifest.sha256.PSObject.Properties) {
  $file=[IO.Path]::GetFullPath((Join-Path $base $item.Name))
  if(!$file.StartsWith(([IO.Path]::GetFullPath($base).TrimEnd('\')+'\'),[StringComparison]::OrdinalIgnoreCase)) { throw 'Invalid package path.' }
  if(!(Test-Path -LiteralPath $file) -or (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $item.Value) { throw "Damaged package: $($item.Name)" }
 }
 return $manifest
}
function ValidateDestination([string]$destination,[string]$packageId) {
 if(!(Test-Path -LiteralPath $destination)){return}
 if((Get-Item -LiteralPath $destination).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Install root must not be a junction or symlink.' }
 if(!(Test-Path "$destination\install.json")) { throw 'Destination exists and is not owned by this installer. Nothing was changed.' }
 $existing=Get-Content "$destination\install.json" -Raw | ConvertFrom-Json
 if($existing.packageId -ne $packageId) { throw 'Another release is installed. Use the update procedure; no files were replaced.' }
}
try {
 if(!([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw 'Right-click START-HERE.cmd and choose Run as administrator.' }
 $os=Get-CimInstance Win32_OperatingSystem
 if(![Environment]::Is64BitOperatingSystem -or [int]$os.BuildNumber -lt 20348) { throw 'Windows Server 2022 x64 or newer is required.' }
 Write-Host '1/7 Checking package integrity...'
 $manifest=ValidatePackage $bundle
 ValidateDestination $root $manifest.id
 if(!(Test-Path $root)) {
  if((Get-PSDrive -Name ([IO.Path]::GetPathRoot($root).Substring(0,1))).Free -lt 5GB) { throw 'At least 5 GB free disk space is required.' }
  foreach($port in @(3000,15432,18001)) {
   if(Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue) { throw "Port $port is in use. Existing services will not be changed." }
  }
  if(Get-Service HozurakPostgres -ErrorAction SilentlyContinue) { throw 'Service name is already in use.' }
  if(Get-ScheduledTask -TaskName Hozurak-Web,Hozurak-Verification -ErrorAction SilentlyContinue) { throw 'Task names are already in use.' }
  New-Item -ItemType Directory -Path $root | Out-Null
  $sid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
  Native icacls.exe @($root,'/inheritance:r','/grant:r','*S-1-5-32-544:(OI)(CI)F','*S-1-5-18:(OI)(CI)F',"*$($sid):(OI)(CI)F",'*S-1-5-19:(OI)(CI)RX','*S-1-5-20:(OI)(CI)RX')
  @{packageId=$manifest.id;completed=$false} | ConvertTo-Json | Set-Content "$root\install.json" -Encoding ascii
 }
 foreach($name in @('install-private','logs','state','runner')) { New-Item -ItemType Directory -Path "$root\$name" -Force | Out-Null }
 Native icacls.exe @("$root\install-private",'/inheritance:r','/grant:r','*S-1-5-32-544:(OI)(CI)F','*S-1-5-18:(OI)(CI)F')
 Start-Transcript -Path "$root\install-private\setup.log" -Append | Out-Null
 Write-Host '2/7 Installing private runtimes (existing installations remain unchanged)...'
 if(!(Test-Path "$root\payload.ready")) {
  Copy-Item "$bundle\payload\*" $root -Recurse -Force
  Copy-Item "$bundle\Run.cjs" "$root\runner\Run.cjs"
  Set-Content "$root\payload.ready" $manifest.id -Encoding ascii
 }
 $signature=Get-AuthenticodeSignature "$root\vc-redist.exe"
 if($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Microsoft Corporation') { throw 'Microsoft runtime signature validation failed.' }
 $vc=Start-Process "$root\vc-redist.exe" -ArgumentList '/install /quiet /norestart' -Wait -PassThru -WindowStyle Hidden
 if($vc.ExitCode -notin @(0,3010,1638)) { throw "Visual C++ runtime installation failed: $($vc.ExitCode)" }
 $node="$root\node\node.exe"
 Native $node @('-v')
 Native "$root\python\python.exe" @('-c',"import cv2,numpy,fastapi,uvicorn,PIL; print('Verification dependencies OK')")
 $settingsPath="$root\install-private\settings.json"
 if(!(Test-Path $settingsPath)) {
  $settings=@{databaseAdmin=Secret;databaseApp=Secret;ownerPassword=Secret;licenseAdmin=Secret;licenseSigning=Secret;verification=Secret}
  $settings | ConvertTo-Json | Set-Content $settingsPath -Encoding ascii
  PrivateFile $settingsPath
 }
 $settings=Get-Content $settingsPath -Raw | ConvertFrom-Json
 Write-Host '3/7 Creating the isolated PostgreSQL cluster on 127.0.0.1:15432...'
 $data="$root\pgdata"
 if(!(Test-Path "$data\PG_VERSION")) {
  if((Test-Path $data) -and (Get-ChildItem $data -Force | Select-Object -First 1)) { throw 'Incomplete data directory found. It will not be deleted or reinitialized.' }
  New-Item -ItemType Directory -Path $data -Force | Out-Null
  $pwFile="$root\.initdb-password.txt"
  InitdbPassword $pwFile $settings.databaseAdmin
  try{Native "$root\postgres\bin\initdb.exe" @('-D',$data,'-U','postgres','--encoding=UTF8','--locale=C','--auth-host=scram-sha-256','--auth-local=scram-sha-256',"--pwfile=$pwFile")}finally{Remove-Item -LiteralPath $pwFile -Force}
  Add-Content "$data\postgresql.conf" "`r`nlisten_addresses='127.0.0.1'`r`nport=15432`r`nshared_buffers='128MB'`r`nmax_connections=30`r`nlogging_collector=on`r`nlog_directory='log'"
 }
 $service=Get-CimInstance Win32_Service -Filter "Name='HozurakPostgres'"
 if($service -and $service.PathName -notlike "*$root\postgres\bin\pg_ctl.exe*") { throw 'Service ownership conflict.' }
 if(!$service -or $service.State -ne 'Running'){DataPermissions $data}
 if(!$service) { Native "$root\postgres\bin\pg_ctl.exe" @('register','-N','HozurakPostgres','-D',$data,'-U','NT AUTHORITY\NetworkService','-S','auto') }
 Start-Service HozurakPostgres
 $env:PGPASSWORD=$settings.databaseAdmin
 try {
  $role=NativeScalar "$root\postgres\bin\psql.exe" @('-h','127.0.0.1','-p','15432','-U','postgres','-d','postgres','-tAc',"SELECT 1 FROM pg_roles WHERE rolname='hozurak_app'")
  if($role -ne '1') {
   $sql="$root\install-private\create-role.sql"
   [IO.File]::WriteAllText($sql,"CREATE ROLE hozurak_app LOGIN PASSWORD '$($settings.databaseApp)';")
   try{Native "$root\postgres\bin\psql.exe" @('-h','127.0.0.1','-p','15432','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1','-f',$sql)}finally{Remove-Item -LiteralPath $sql -Force}
  }
  $db=NativeScalar "$root\postgres\bin\psql.exe" @('-h','127.0.0.1','-p','15432','-U','postgres','-d','postgres','-tAc',"SELECT 1 FROM pg_database WHERE datname='hozurak'")
  if($db -ne '1') {Native "$root\postgres\bin\createdb.exe" @('-h','127.0.0.1','-p','15432','-U','postgres','-O','hozurak_app','hozurak')}
 }finally{Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue}
 Write-Host '4/7 Configuring application and applying additive schema migrations...'
 $envFile="$root\app\.env"
 if(!(Test-Path $envFile)) {
  @"
DATABASE_URL=postgresql://hozurak_app:$($settings.databaseApp)@127.0.0.1:15432/hozurak?schema=public
BOOTSTRAP_ADMIN_USERNAME=owner
BOOTSTRAP_ADMIN_PASSWORD=$($settings.ownerPassword)
LICENSE_ADMIN_PASSWORD=$($settings.licenseAdmin)
LICENSE_MASTER_SECRET=$($settings.licenseSigning)
VERIFICATION_SERVICE_URL=http://127.0.0.1:18001
VERIFICATION_SERVICE_SECRET=$($settings.verification)
LICENSE_INSTALLATION_PATH=$($root.Replace('\','/'))/state/license-installation.json
HOSTNAME=0.0.0.0
PORT=3000
"@ | Set-Content $envFile -Encoding ascii
 }
 $env:DATABASE_URL="postgresql://hozurak_app:$($settings.databaseApp)@127.0.0.1:15432/hozurak?schema=public"
 Push-Location "$root\app"
 try {
  Native $node @('node_modules/prisma/build/index.js','migrate','deploy')
  Native $node @('scripts/bootstrap-owner.cjs','--if-configured')
 }finally{Pop-Location;Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue}
 foreach($name in @('logs','state','app\.next\cache')) {
  New-Item -ItemType Directory -Path "$root\$name" -Force | Out-Null
  Native icacls.exe @("$root\$name",'/grant:r','*S-1-5-19:(OI)(CI)M')
 }
 Write-Host '5/7 Registering startup tasks as LOCAL SERVICE (not Administrator)...'
 $principal=New-ScheduledTaskPrincipal -UserId 'S-1-5-19' -LogonType ServiceAccount -RunLevel Limited
 $trigger=New-ScheduledTaskTrigger -AtStartup
 $taskSettings=New-ScheduledTaskSettingsSet -StartWhenAvailable -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew
 foreach($mode in @('web','verification')) {
  $name=if($mode -eq 'web'){'Hozurak-Web'}else{'Hozurak-Verification'}
  $prior=Get-ScheduledTask -TaskName $name -ErrorAction SilentlyContinue
  if($prior -and ($prior.Actions.Execute -ne $node -or $prior.Actions.Arguments -notlike '*Run.cjs*')){throw 'Task ownership conflict.'}
  $action=New-ScheduledTaskAction -Execute $node -Argument ('"'+$root+'\runner\Run.cjs" '+$mode) -WorkingDirectory "$root\app"
  if(!$prior){Register-ScheduledTask -TaskName $name -Action $action -Trigger $trigger -Principal $principal -Settings $taskSettings | Out-Null}
  Start-ScheduledTask -TaskName $name
 }
 Write-Host '6/7 Waiting for database, web and face service readiness...'
 $ready=$false
 for($attempt=0;$attempt -lt 60;$attempt++){if(Readiness){$ready=$true;break};Start-Sleep -Seconds 2}
 if(!$ready){throw 'Readiness failed. Run Status.cmd and inspect the dated logs. Existing data has been preserved.'}
 @{packageId=$manifest.id;completed=$true;installedAt=(Get-Date).ToUniversalTime().ToString('o')} | ConvertTo-Json | Set-Content "$root\install.json" -Encoding ascii
 $credentials="$root\install-private\LOGIN.txt"
 @"
Hozurak local server: http://localhost:3000
Login: owner
Password: $($settings.ownerPassword)
License management: http://localhost:3000/license-management
License management password: $($settings.licenseAdmin)

This is a NEW EMPTY installation. No Runflare data or license was imported.
Keep this file private. Runflare remains unchanged. Do not seed sample data.
Database records and signing settings must be migrated together in a separate backed-up operation.
"@ | Set-Content $credentials -Encoding ascii
 PrivateFile $credentials
 Write-Host "7/7 READY: http://localhost:3000"
 Write-Host "Private login details: $credentials"
 Write-Host 'No firewall rules, SSH access or public domains were created. HTTPS is required for phone biometrics.'
 Stop-Transcript | Out-Null
 Start-Process notepad.exe -ArgumentList ('"'+$credentials+'"')
}catch{
 Write-Host ('INSTALLATION STOPPED: '+$_.Exception.Message) -ForegroundColor Red
 Write-Host ('Installer line: '+$_.InvocationInfo.ScriptLineNumber)
 Write-Host "No database was deleted. Details: $root\install-private\setup.log"
 try{Stop-Transcript | Out-Null}catch{}
 exit 1
}
