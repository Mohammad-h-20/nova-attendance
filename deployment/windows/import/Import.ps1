$ErrorActionPreference='Stop'
Set-StrictMode -Version 2
$root=Join-Path $env:ProgramData 'Hozurak'
function Native([string]$exe,[string[]]$arguments) {
 & $exe @arguments
 if($LASTEXITCODE -ne 0){throw "Operation failed: $([IO.Path]::GetFileName($exe)) (exit $LASTEXITCODE)"}
}
function Scalar([string]$exe,[string[]]$arguments) {
 $rows=@(& $exe @arguments)
 if($LASTEXITCODE -ne 0){throw 'Database query failed.'}
 return ($rows -join "`n").Trim()
}
$run=$null
try {
 if(!([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'Right-click START-IMPORT.cmd and choose Run as administrator.'}
 if(!(Test-Path "$root\install.json")){throw 'Managed Hozurak installation not found.'}
 if((Get-Item $root).Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Install root must not be a junction.'}
 $marker=Get-Content "$root\install.json" -Raw | ConvertFrom-Json
 if(!$marker.completed){throw 'Finish the application installation first.'}
 $service=Get-CimInstance Win32_Service -Filter "Name='HozurakPostgres'"
 if(!$service -or $service.PathName -notlike "*$root\postgres\bin\pg_ctl.exe*" -or $service.State -ne 'Running'){throw 'Managed PostgreSQL service is not running or ownership differs.'}
 $info=Get-Content "$PSScriptRoot\backup-info.json" -Raw | ConvertFrom-Json
 foreach($name in @('Import.ps1','Merge.cjs','transfer-database.cjs')){
  if((Get-FileHash -LiteralPath (Join-Path $PSScriptRoot $name) -Algorithm SHA256).Hash -ne $info.toolHashes.$name){throw "Import package integrity failed: $name"}
 }
 $backup=Join-Path $PSScriptRoot $info.file
 if(!(Test-Path $backup) -or (Get-FileHash $backup -Algorithm SHA256).Hash -ne $info.sha256){throw 'Missing or different source backup. Use the backup supplied in this import package.'}
 $id=[guid]::NewGuid().ToString('N')
 $run="$root\install-private\import-$id"
 New-Item -ItemType Directory -Path $run | Out-Null
 Native icacls.exe @($run,'/inheritance:r','/grant:r','*S-1-5-32-544:(OI)(CI)F','*S-1-5-18:(OI)(CI)F')
 Start-Transcript -Path "$run\import.log" | Out-Null
 Copy-Item -LiteralPath "$root\app\.env" -Destination "$run\app-env-before.txt"
 Copy-Item -LiteralPath $backup -Destination "$run\source.backup"
 $settings=Get-Content "$root\install-private\settings.json" -Raw | ConvertFrom-Json
 $pg="$root\postgres\bin"
 $stage="hozurak_import_$id"
 Write-Host '1/4 Checking source archive and restoring into a separate staging database...'
 & "$pg\pg_restore.exe" --list $backup | Set-Content "$run\source-contents.txt" -Encoding utf8
 if($LASTEXITCODE -ne 0){throw 'Source archive cannot be inspected.'}
 $env:PGPASSWORD=$settings.databaseAdmin
 try {
  $exists=Scalar "$pg\psql.exe" @('-h','127.0.0.1','-p','15432','-U','postgres','-d','postgres','-tAc',"SELECT 1 FROM pg_database WHERE datname='$stage'")
  if($exists){throw 'Staging database name collision; no data was changed.'}
  Native "$pg\createdb.exe" @('-h','127.0.0.1','-p','15432','-U','postgres','-O','hozurak_app',$stage)
 }finally{Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue}
 $env:PGPASSWORD=$settings.databaseApp
 try{Native "$pg\pg_restore.exe" @('-h','127.0.0.1','-p','15432','-U','hozurak_app','-d',$stage,'--no-owner','--no-privileges','--exit-on-error','--single-transaction',$backup)}finally{Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue}
 @{stageDatabase=$stage;backupSha256=$info.sha256;sourceDatabase=$info.sourceDatabase} | ConvertTo-Json | Set-Content "$run\source-info.json" -Encoding ascii
 Write-Host '2/4 Backing up the current target and planning a non-destructive merge...'
 Write-Host '3/4 Importing atomically; conflicts stop the entire merge...'
 $env:HOZURAK_APP_ROOT="$root\app"
 $env:HOZURAK_IMPORT_RUN=$run
 $env:HOZURAK_IMPORT_DATABASE=$stage
 $env:HOZURAK_IMPORT_SOURCE_URL="postgresql://hozurak_app:$([uri]::EscapeDataString($settings.databaseApp))@127.0.0.1:15432/$($stage)?schema=public"
 $env:NODE_PATH="$root\app\node_modules"
 try{Native "$root\node\node.exe" @("$PSScriptRoot\Merge.cjs")}finally{
  foreach($name in @('HOZURAK_APP_ROOT','HOZURAK_IMPORT_RUN','HOZURAK_IMPORT_DATABASE','HOZURAK_IMPORT_SOURCE_URL','NODE_PATH')){Remove-Item "Env:$name" -ErrorAction SilentlyContinue}
 }
 $completed=Get-Content "$run\completed.json" -Raw | ConvertFrom-Json
 if(!$completed.committed){throw 'No committed completion marker was found. Inspect the private import report.'}
 Write-Host '4/4 IMPORT COMPLETE. Existing target records and owner password were retained.'
 foreach($name in @('Personnel','AttendanceLog','Request','UserAccount','ManagedLicense')){Write-Host ($name+': '+$completed.counts.$name)}
 Write-Host ('Rows added: '+$completed.inserted)
 Write-Host "Backups and report: $run"
 Write-Host "Staging database retained for verification: $stage"
 try{
  $license=Invoke-RestMethod 'http://127.0.0.1:3000/api/license?refresh=1' -TimeoutSec 15
  Write-Host ('Active license: '+$license.data.isActive)
 }catch{Write-Host 'Data is committed; check license status from the application.'}
 Write-Host 'Refresh http://localhost:3000. Use the same owner login as before this import.'
 Stop-Transcript | Out-Null
}catch{
 Write-Host ('IMPORT STOPPED: '+$_.Exception.Message) -ForegroundColor Red
 Write-Host ('Script line: '+$_.InvocationInfo.ScriptLineNumber)
 if($run){Write-Host "Inspect $run\import.log and plan.json. No automatic database deletion or restore is performed."}
 try{Stop-Transcript | Out-Null}catch{}
 exit 1
}
