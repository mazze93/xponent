# Only install software on an ephemeral hosted Windows runner.
$ErrorActionPreference = 'Stop'
if ($env:RUNNER_ENVIRONMENT -ne 'github-hosted' -or !$IsWindows) { throw 'Hosted Windows only' }
$url = 'https://downloads.mixxx.org/releases/2.6.1/mixxx-2.6.1-win64.msi'
$msi = Join-Path $env:RUNNER_TEMP 'mixxx.msi'
Invoke-WebRequest "$url.sha256sum" -OutFile "$msi.sha256"
$expected = [regex]::Match((Get-Content "$msi.sha256" -Raw),'(?i)\b[0-9a-f]{64}\b').Value
if ($expected -ne "5b31b74b031480f20463c419bc7779f9d11480863a364f43e5b174f9d66a17e3") { throw "Unexpected vendor digest" }
Invoke-WebRequest $url -OutFile $msi
if ((Get-FileHash $msi -Algorithm SHA256).Hash -ne $expected) { throw 'Mixxx checksum mismatch' }
Write-Host "Verified Mixxx installer $expected"
$install = Start-Process msiexec.exe -ArgumentList "/i `"$msi`" /qn /norestart" -PassThru -Wait
if ($install.ExitCode -notin 0,3010) { throw "MSI returned $($install.ExitCode)" }
$exe = Get-Item "$env:ProgramFiles\Mixxx\mixxx.exe"
Write-Host $exe.VersionInfo.ProductVersion
if ($exe.VersionInfo.ProductVersion -notmatch '^2\.6\.1\b') { throw 'Unexpected Mixxx version' }
# Qt on Windows may present command-line output in a modal dialog.
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
$stdout = Join-Path $env:RUNNER_TEMP 'version.txt'
$stderr = Join-Path $env:RUNNER_TEMP 'diagnostics.txt'
$probe = Start-Process $exe.FullName -ArgumentList '--version' -PassThru -RedirectStandardOutput $stdout -RedirectStandardError $stderr
$verified = $false
$watch = [Diagnostics.Stopwatch]::StartNew()
while (!$probe.WaitForExit(500) -and $watch.Elapsed.TotalSeconds -lt 35) {
    $probe.Refresh()
    if ($probe.MainWindowHandle -eq [IntPtr]::Zero) { continue }
    $window = [Windows.Automation.AutomationElement]::FromHandle($probe.MainWindowHandle)
    $children = $window.FindAll([Windows.Automation.TreeScope]::Subtree,[Windows.Automation.Condition]::TrueCondition)
    $labels = ($children | ForEach-Object { $_.Current.Name }) -join ' '
    Write-Host "Mixxx window: $labels"
    if ($labels -match '\b2\.6\.1\b' -and $labels -match 'Mixxx') {
        $verified = $true
        [void]$probe.CloseMainWindow()
        [void]$probe.WaitForExit(5000)
        break
    }
    if ($watch.Elapsed.TotalSeconds -gt 12) { break }
}
$output = (Get-Content $stdout,$stderr -ErrorAction SilentlyContinue) -join ' '
Write-Host "Mixxx output: $output"
if (!$probe.HasExited) { throw 'Mixxx version probe did not exit' }
if ($probe.ExitCode -ne 0) { throw "Mixxx failed with $($probe.ExitCode)" }
if (!$verified -and $output -notmatch '\b2\.6\.1\b') { throw 'No runtime version evidence' }
