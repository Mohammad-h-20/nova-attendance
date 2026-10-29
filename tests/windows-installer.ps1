param([string]$NodePath='node.exe')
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
# Keep the tiny isolated test evidence; never touch installed services or real databases.
Write-Output 'Installer checks passed: syntax, random secrets, native exit/arguments, ownership, rerun/version guard, tampering, traversal.'
