param([ValidateSet('Start','Stop','Status')][string]$Action='Status')
$ErrorActionPreference='Stop'
$root=Join-Path $env:ProgramData 'Hozurak'
if (!(Test-Path "$root\install.json")) { throw 'This computer has no managed Hozurak installation.' }
$marker=Get-Content "$root\install.json" -Raw | ConvertFrom-Json
$service=Get-CimInstance Win32_Service -Filter "Name='HozurakPostgres'"
if (!$service -or $service.PathName -notlike "*$root\postgres\bin\pg_ctl.exe*") { throw 'Database service ownership does not match.' }
foreach($name in @('Hozurak-Web','Hozurak-Verification')) {
 $task=Get-ScheduledTask -TaskName $name -ErrorAction Stop
 if ($task.Actions.Execute -ne "$root\node\node.exe" -or $task.Actions.Arguments -notlike "*Run.cjs*") { throw 'Task ownership does not match.' }
}
if ($Action -eq 'Start') {
 Start-Service HozurakPostgres
 Start-ScheduledTask -TaskName Hozurak-Verification
 Start-ScheduledTask -TaskName Hozurak-Web
}
if ($Action -eq 'Stop') {
 # Stop only this installation. No database or application files are deleted.
 Stop-ScheduledTask -TaskName Hozurak-Web
 Stop-ScheduledTask -TaskName Hozurak-Verification
 Stop-Service HozurakPostgres
}
Get-Service HozurakPostgres | Select-Object Name,Status
Get-ScheduledTask -TaskName Hozurak-Web,Hozurak-Verification | Select-Object TaskName,State
try { Invoke-RestMethod http://127.0.0.1:3000/api/health -TimeoutSec 10 | ConvertTo-Json -Depth 4 } catch { Write-Output 'Readiness failed. Check the dated log files under C:\ProgramData\Hozurak\logs.' }
