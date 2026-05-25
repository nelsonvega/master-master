@echo off
REM ============================================================================
REM  run.bat — One-shot orchestrator for the Mastery System.
REM
REM    1. Bootstraps .env if missing
REM    2. Builds + starts the dashboard via Docker Compose
REM    3. Builds the MCP Docker image
REM    4. Installs the MCP natively (so the 'mastery-mcp' command works locally)
REM    5. Prints the access URL + both ways to register the MCP with Claude
REM
REM  Usage:
REM    run.bat              -> full bring-up
REM    run.bat down         -> stop the dashboard container (keeps images)
REM    run.bat logs         -> tail the dashboard container's logs
REM    run.bat status       -> show running services
REM ============================================================================
setlocal EnableDelayedExpansion

set "ROOT=%~dp0"
pushd "%ROOT%"

REM ---------- Subcommands (down / logs / status) ----------
if /I "%~1"=="down"   ( docker compose down            & goto :END )
if /I "%~1"=="logs"   ( docker compose logs -f mastery & goto :END )
if /I "%~1"=="status" ( docker compose ps              & goto :END )

REM ---------- Sanity ----------
where docker >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker not found on PATH. Install Docker Desktop and retry.
    popd & exit /b 1
)
docker compose version >nul 2>&1
if errorlevel 1 (
    echo ERROR: 'docker compose' subcommand not available. Update Docker Desktop.
    popd & exit /b 1
)

REM ---------- .env bootstrap ----------
if not exist .env (
    if exist .env.example (
        echo Creating .env from .env.example ...
        copy /Y .env.example .env >nul
    )
)

REM Read HOST_PORT, MASTERY_DATA, MASTERY_PATHS from .env (best-effort)
set "HOST_PORT="
set "MASTERY_DATA="
set "MASTERY_PATHS="
if exist .env (
    for /f "usebackq tokens=1,* delims==" %%a in (".env") do (
        if /I "%%a"=="HOST_PORT"     set "HOST_PORT=%%b"
        if /I "%%a"=="MASTERY_DATA"  set "MASTERY_DATA=%%b"
        if /I "%%a"=="MASTERY_PATHS" set "MASTERY_PATHS=%%b"
    )
)
if "%HOST_PORT%"==""    set "HOST_PORT=3001"
if "%MASTERY_DATA%"=="" set "MASTERY_DATA=.\data"
REM If MASTERY_PATHS isn't set, fall back to a single-entry list containing MASTERY_DATA.
if "%MASTERY_PATHS%"=="" set "MASTERY_PATHS=%MASTERY_DATA%"

REM Generate docker-compose.override.yml from MASTERY_PATHS so each host
REM folder becomes /data/<N> in the container.
echo Generating docker-compose.override.yml from MASTERY_PATHS=%MASTERY_PATHS%
where python >nul 2>&1
if errorlevel 1 (
    echo WARN: python not on PATH. Falling back to single-mount mode.
    if exist docker-compose.override.yml del docker-compose.override.yml
) else (
    python scripts\generate-compose-override.py
    if errorlevel 1 (
        echo WARN: override generator failed. Falling back to single-mount mode.
        if exist docker-compose.override.yml del docker-compose.override.yml
    )
)

REM Also keep the legacy single MASTERY_DATA_ABS so the back-compat code
REM path in server.mjs still works if the override file isn't there.
for %%I in ("%MASTERY_DATA%") do set "DATA_ABS=%%~fI"
set "DATA_ABS_FWD=%DATA_ABS:\=/%"
set "MASTERY_DATA_ABS=%DATA_ABS_FWD%"

echo.
echo === [1/4] Dashboard (Docker Compose) ===
docker compose up -d --build
if errorlevel 1 (
    echo ERROR: docker compose up failed. See output above.
    popd & exit /b 1
)

echo.
echo === [2/4] MCP Docker image ===
docker build -f Dockerfile.mcp -t mastery-mcp:latest .
if errorlevel 1 (
    echo WARN: MCP image build failed. The dashboard is still up; you can rerun later.
)

echo.
echo === [3/4] MCP native install (so 'mastery-mcp' is callable from any shell) ===
set "PY="
where python >nul 2>&1 && set "PY=python"
if "%PY%"=="" ( where py >nul 2>&1 && set "PY=py" )
if "%PY%"=="" (
    echo SKIP: Python not on PATH. Use the Docker image instead.
) else (
    pushd mastery-mcp
    %PY% -m pip install --user --quiet -e . 2>nul
    if errorlevel 1 (
        echo WARN: 'pip install --user -e .' failed. Try a virtualenv or pipx.
    ) else (
        echo MCP installed locally (editable mode^).
    )
    popd
)

echo.
echo === [4/4] Summary ===
echo.
echo ============================================================
echo  Mastery System is up.
echo ============================================================
echo.
echo  Dashboard:  http://localhost:%HOST_PORT%
echo  Profiles:   %DATA_ABS%
echo  Compose:    'docker compose ps' / 'docker compose logs -f mastery'
echo.
echo  --- MCP server — two ways to register with Claude Desktop ---
echo.
echo  Config file location:
echo    Windows: %%APPDATA%%\Claude\claude_desktop_config.json
echo.
echo  A) Native (recommended — lower latency):
echo     {
echo       "mcpServers": {
echo         "mastery": {
echo           "command": "python",
echo           "args": ["-m", "mastery_mcp.server"]
echo         }
echo       }
echo     }
echo.
echo  B) Docker image (no native Python install needed):
echo     {
echo       "mcpServers": {
echo         "mastery": {
echo           "command": "docker",
echo           "args": [
echo             "run", "-i", "--rm",
echo             "-v", "%DATA_ABS_FWD%:/data",
echo             "-v", "mastery-mcp-config:/var/lib/mastery",
echo             "mastery-mcp:latest"
echo           ]
echo         }
echo       }
echo     }
echo.
echo  Restart Claude Desktop after editing the config.
echo.
echo  Common ops:
echo    run.bat status     - show service state
echo    run.bat logs       - tail dashboard logs
echo    run.bat down       - stop the dashboard
echo.

:END
popd
endlocal
