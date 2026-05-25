@echo off
REM ============================================================================
REM  start.bat - Launch the Mastery Viewer (Express API + Vite React app).
REM  First run installs dependencies; subsequent runs just start the app.
REM ============================================================================
setlocal

set "ROOT=%~dp0"
pushd "%ROOT%"

REM Optional override: edit this to set the root path the server scans
REM (otherwise the viewer uses ~/.mastery-viewer-config.json or D:/src/master).
REM set "MASTERY_ROOT=D:/src/master"

if not exist "node_modules\" goto :install
goto :launch

:install
echo Installing dependencies, one-time, around 30 seconds...
call npm install
if errorlevel 1 (
    echo.
    echo Dependency install failed. Check that Node.js 18 or newer is installed.
    popd
    exit /b 1
)

:launch
echo.
echo Starting Mastery Viewer...
echo   API:  http://localhost:3001
echo   Web:  http://localhost:5173
echo.

call npm run dev

popd
endlocal
