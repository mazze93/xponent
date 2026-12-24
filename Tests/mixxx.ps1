# Only install software on an ephemeral hosted Windows runner.
$ErrorActionPreference = 'Stop'
if ($env:RUNNER_ENVIRONMENT -ne 'github-hosted' -or !$IsWindows) { throw 'Hosted Windows only' }
$url = 'https://downloads.mixxx.org/releases/2.6.1/mixxx-2.6.1-win64.msi'
$msi = Join-Path $env:RUNNER_TEMP 'mixxx.msi'
Invoke-WebRequest "$url.sha256sum" -OutFile "$msi.sha256"
$expected = [regex]::Match((Get-Content "$msi.sha256" -Raw),'(?i)\b[0-9a-f]{64}\b').Value
if (!$expected) { throw 'No SHA-256 digest in vendor response' }
Invoke-WebRequest $url -OutFile $msi
if ((Get-FileHash $msi -Algorithm SHA256).Hash -ne $expected) { throw 'Mixxx checksum mismatch' }
Write-Host "Verified Mixxx installer $expected"
$install = Start-Process msiexec.exe -ArgumentList "/i `"$msi`" /qn /norestart" -PassThru -Wait
if ($install.ExitCode -notin 0,3010) { throw "MSI returned $($install.ExitCode)" }
$exe = Get-Item "$env:ProgramFiles\Mixxx\mixxx.exe"
Write-Host $exe.VersionInfo.ProductVersion
if ($exe.VersionInfo.ProductVersion -notmatch '^2\.6\.1\b') { throw 'Unexpected Mixxx version' }
$env:QT_QPA_PLATFORM = 'offscreen'
$probe = Start-Process $exe.FullName -ArgumentList '--version' -PassThru
if (!$probe.WaitForExit(45000)) { throw 'Mixxx version probe timed out' }
if ($probe.ExitCode -ne 0) { throw "Mixxx failed with $($probe.ExitCode)" }
