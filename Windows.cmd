@echo off
setlocal
set "dest=%LOCALAPPDATA%\Mixxx\controllers"
if not exist "%LOCALAPPDATA%\Mixxx\" (
 echo Open Mixxx once first. For custom locations follow README.md.
 pause
 exit /b 1
)
if not exist "%dest%\" mkdir "%dest%" || goto failed
for %%F in (Xponent01.js Xponent01.midi.xml) do (
 if not exist "%~dp0Mapping\%%F" goto failed
 for %%G in ("%~dp0Mapping\%%F") do if %%~zG EQU 0 goto failed
 if exist "%dest%\%%F" (
  fc /b "%~dp0Mapping\%%F" "%dest%\%%F" >nul || goto conflict
 )
)
for %%F in (Xponent01.js Xponent01.midi.xml) do (
 if not exist "%dest%\%%F" copy /-y "%~dp0Mapping\%%F" "%dest%\%%F" <nul >nul
 fc /b "%~dp0Mapping\%%F" "%dest%\%%F" >nul || goto failed
)
echo Mapping installed. In Mixxx Preferences / Controllers enable Xponent ^| Two Decks 0.1
if exist "%ProgramFiles%\Mixxx\mixxx.exe" (
 start "" "%ProgramFiles%\Mixxx\mixxx.exe"
) else (
 echo Open Mixxx manually.
 pause
)
exit /b 0
:conflict
echo Existing mapping differs. No files copied.
pause
exit /b 1
:failed
echo Setup incomplete. Check the Mapping folder and follow README.md.
pause
exit /b 1
