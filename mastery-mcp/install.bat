@echo off
REM ============================================================================
REM  install.bat — One-shot installer for the mastery-mcp server.
REM  Installs the package in editable mode and prints the Claude Desktop snippet.
REM ============================================================================
setlocal

set "ROOT=%~dp0"
pushd "%ROOT%"

REM Detect python launcher
set "PY=python"
where %PY% >nul 2>&1
if errorlevel 1 (
    set "PY=py"
    where %PY% >nul 2>&1
    if errorlevel 1 (
        echo ERROR: Python 3.10+ not found on PATH.
        popd & exit /b 1
    )
)

echo Installing mastery-mcp ^(editable mode^)...
%PY% -m pip install --user -e .
if errorlevel 1 (
    echo.
    echo Install failed. Try a virtualenv, or run with --break-system-packages.
    popd & exit /b 1
)

echo.
echo ============================================================
echo Install OK. The 'mastery-mcp' command is now on PATH.
echo ============================================================
echo.
echo Add this to your Claude Desktop config:
echo   Windows: %%APPDATA%%\Claude\claude_desktop_config.json
echo.
echo {
echo   "mcpServers": {
echo     "mastery": {
echo       "command": "mastery-mcp",
echo       "env": {
echo         "MASTERY_HOME": "%ROOT:~0,-13%"
echo       }
echo     }
echo   }
echo }
echo.
echo See claude_desktop_config.example.json for the full example.

popd
endlocal
