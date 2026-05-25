@echo off
REM ============================================================================
REM  run-viewer.bat — One-click launch of the Mastery Viewer from the repo root.
REM
REM  Pairs with run-mastery.bat:
REM     run-mastery.bat "Topic"   → generate a new profile
REM     run-viewer.bat            → browse all profiles in the configured root
REM
REM  Optional: set MASTERY_ROOT here to override the viewer's default root.
REM  Otherwise it uses ~/.mastery-viewer-config.json or D:/src/master.
REM ============================================================================
setlocal

REM Uncomment and edit to pin the root that the viewer scans for profiles:
REM set "MASTERY_ROOT=D:/src/master"

set "VIEWER_DIR=%~dp0mastery-viewer"

if not exist "%VIEWER_DIR%\start.bat" (
    echo ERROR: mastery-viewer\start.bat not found at:
    echo   %VIEWER_DIR%
    echo Is this script being run from the repo root?
    exit /b 2
)

call "%VIEWER_DIR%\start.bat" %*
set "RC=%ERRORLEVEL%"

endlocal & exit /b %RC%
