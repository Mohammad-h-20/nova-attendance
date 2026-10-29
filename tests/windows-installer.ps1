param([string]$NodePath='node.exe',[string]$PgBin='')
$ErrorActionPreference='Stop'
$installer=Join-Path $PSScriptRoot '..\deployment\windows\Install.ps1'
$tokens=$null;$errors=$null
$tree=[Management.Automation.Language.Parser]::ParseFile($installer,[ref]$tokens,[ref]$errors)
if($errors.Count){throw 'Installer parse failed'}
foreach($function in $tree.FindAll({param($node) $node -is [Management.Automation.Language.FunctionDefinitionAst]},$false)) {
 . ([scriptblock]::Create($function.Extent.Text))
}
function Assert([bool]$condition,[string]$message){if(!$condition){throw $message}}
function Reject([scriptblock]$action){$rejected=$false;try{& $action | Out-Null}catch{$rejected=$true};Assert $rejected 'Expected rejection'}
$secrets=@(1..100 | ForEach-Object {Secret})
Assert (($secrets | Select-Object -Unique).Count -eq 100) 'Secrets repeat'
foreach($value in $secrets){Assert ($value -cmatch '^[a-f0-9]{64}$') 'Secret format'}
Native $NodePath @('-e','if(process.argv[1].length!==11)process.exit(3)','with spaces')
Reject {Native $NodePath @('-e','process.exit(7)')}
Assert ((NativeScalar $NodePath @('-e','process.exit(0)')) -ceq '') 'Zero rows must return an empty string'
Assert ((NativeScalar $NodePath @('-e','process.stdout.write(String(1))')) -ceq '1') 'Scalar value was lost'
Reject {NativeScalar $NodePath @('-e','process.exit(7)')}
$temporary=Join-Path $env:TEMP ('hozurak-installer-test-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $temporary | Out-Null
ValidateDestination "$temporary\missing" 'release-a'
Reject {ValidateDestination $temporary 'release-a'}
Set-Content "$temporary\install.json" '{"packageId":"release-a"}'
ValidateDestination $temporary 'release-a'
Reject {ValidateDestination $temporary 'release-b'}
Assert ((Get-Content "$temporary\install.json" -Raw).Contains('release-a')) 'Existing marker changed'
Set-Content "$temporary\example.txt" 'original'
$checksum=(Get-FileHash "$temporary\example.txt").Hash
@{id='release-a';sha256=@{'example.txt'=$checksum}} | ConvertTo-Json -Depth 3 | Set-Content "$temporary\manifest.json"
Assert ((ValidatePackage $temporary).id -eq 'release-a') 'Valid package rejected'
Add-Content "$temporary\example.txt" 'tampered'
Reject {ValidatePackage $temporary}
@{id='release-a';sha256=@{'..\outside.txt'=$checksum}} | ConvertTo-Json -Depth 3 | Set-Content "$temporary\manifest.json"
Reject {ValidatePackage $temporary}
# The executing user's SID remains readable even when initdb drops the admin group.
$passwordFile=Join-Path $temporary 'init-password.txt'
$password=Secret
InitdbPassword $passwordFile $password
Assert ([IO.File]::ReadAllText($passwordFile) -eq $password) 'Restricted-token password read failed'
$acl=Get-Acl -LiteralPath $passwordFile
$sid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$entries=@($acl.Access | Where-Object {$_.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value -eq $sid})
Assert ($entries.Count -eq 1) 'Missing user-specific password rule'
Assert (($entries[0].FileSystemRights -band [Security.AccessControl.FileSystemRights]::ReadData) -ne 0) 'User cannot read password'
Assert (($entries[0].FileSystemRights -band [Security.AccessControl.FileSystemRights]::WriteData) -eq 0) 'Temporary write permission was retained'
foreach($rule in $acl.Access) {
 Assert ($rule.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value -in @($sid,'S-1-5-18','S-1-5-32-544')) 'Unexpected password reader'
}
if($PgBin) {
 Native (Join-Path $PgBin 'initdb.exe') @('-D',"$temporary\pgdata",'-U','postgres','--encoding=UTF8','--locale=C','--auth-host=scram-sha-256','--auth-local=scram-sha-256',"--pwfile=$passwordFile")
 Assert (Test-Path "$temporary\pgdata\PG_VERSION") 'Native initdb did not complete'
}
Native icacls.exe @($passwordFile,'/grant:r',"*$($sid):F")
Remove-Item -LiteralPath $passwordFile -Force
$data=Join-Path $temporary 'acl-data'
New-Item -ItemType Directory (Join-Path $data 'nested') -Force | Out-Null
Set-Content (Join-Path $data 'postgresql.conf') 'configuration preserved'
Set-Content (Join-Path $data 'nested\records.bin') 'records preserved'
# Keep the unprivileged test owner explicit, like initdb's cluster owner.
Native icacls.exe @($data,'/grant:r',"*$($sid):(OI)(CI)F")
$before=(Get-FileHash (Join-Path $data 'nested\records.bin')).Hash
# Reproduce the old installer: inherited file rules are removed by the /T grant.
Native icacls.exe @($data,'/inheritance:r','/grant:r','*S-1-5-32-544:(OI)(CI)F','*S-1-5-18:(OI)(CI)F','*S-1-5-20:(OI)(CI)F',"*$($sid):(OI)(CI)F",'/T','/Q')
Assert ((Get-Acl (Join-Path $data 'postgresql.conf')).Access.Count -eq 0) 'Old file DACL bug was not reproduced'
DataPermissions $data
foreach($file in @((Join-Path $data 'postgresql.conf'),(Join-Path $data 'nested\records.bin'))) {
 $rules=@((Get-Acl $file).Access | Where-Object {$_.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value -eq 'S-1-5-20'})
 Assert ($rules.Count -ge 1) 'NetworkService rule missing after repair'
 Assert (($rules[0].FileSystemRights -band [Security.AccessControl.FileSystemRights]::ReadData) -ne 0) 'NetworkService cannot read data'
 Assert ($rules[0].IsInherited) 'Data file should inherit directory policy'
}
Assert ((Get-FileHash (Join-Path $data 'nested\records.bin')).Hash -eq $before) 'Data content changed during ACL repair'
DataPermissions $data
Assert ((Get-FileHash (Join-Path $data 'nested\records.bin')).Hash -eq $before) 'Repeated ACL repair changed data'
# Keep the tiny isolated test evidence; never touch installed services or real databases.
Write-Output 'Installer checks passed: syntax, random secrets, native exit/arguments, ownership, rerun/version guard, tampering, traversal.'
