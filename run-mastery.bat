@echo off
REM ============================================================================
REM  run-mastery.bat — One-click launcher for the Mastery Profile generator.
REM
REM  Edit the variables in the CONFIGURE block below, then run:
REM      run-mastery.bat                    (uses TOPIC defined below)
REM      run-mastery.bat "My Topic Name"    (overrides TOPIC for this run)
REM
REM  Every parameter accepted by scripts\generate-mastery.py is exposed here.
REM  Leave a value empty to fall back to mastery-defaults.yaml / built-ins.
REM ============================================================================
setlocal EnableDelayedExpansion

REM ---------- CONFIGURE: edit these once, keep them for future runs ----------

REM Required: what you're learning. Multi-word topics are fine — keep the quotes.
set "TOPIC=Options Pricing and Greeks"

REM Optional: parent domain (e.g., "Quantitative Finance"). Leave empty to skip.
set "DOMAIN=Quantitative Finance"

REM How many hours/week you can dedicate. Built-in default is 10.
set "HOURS_PER_WEEK=10"

REM Sprint length in days. Built-in default is 90.
set "TARGET_DAYS=90"

REM Starting Dreyfus level:
REM   Novice | AdvancedBeginner | Competent | Proficient | Expert
set "DREYFUS=Novice"

REM One-sentence ultimate goal. Optional.
set "GOAL=Build and deploy a live options trading strategy"

REM One-sentence prior-knowledge summary. Optional.
set "PRIOR_KNOWLEDGE=Solid Python, basic probability, no derivatives experience"

REM Exact output folder (overrides OUTPUT_DIR if set). Leave empty to use
REM OUTPUT_DIR + slugified topic name.
set "OUTPUT="

REM Parent directory for the generated mastery-^<slug^> folder. "." = current dir.
set "OUTPUT_DIR=."

REM Path to mastery-template/ (leave empty to auto-detect next to this file).
set "TEMPLATE_DIR="

REM Path to a custom defaults file (leave empty to auto-detect).
set "CONFIG="

REM Path to a sources YAML file (e.g., my-sources.yaml) — its contents
REM will replace the generated 09-resources\sources-manifest.yaml.
REM See mastery-template\09-resources\sources-manifest.yaml for the format.
set "SOURCES="

REM Set to 1 to overwrite an existing destination folder. Use with care.
set "FORCE=0"

REM Set to 1 to print the plan without writing any files.
set "DRY_RUN=0"

REM ---------- END CONFIGURE ----------

REM Allow CLI override of TOPIC: run-mastery.bat "Different Topic"
if not "%~1"=="" set "TOPIC=%~1"

if "%TOPIC%"=="" (
    echo ERROR: TOPIC is empty. Edit run-mastery.bat or pass a topic as the first argument.
    echo Example: run-mastery.bat "Event-Driven Architecture"
    exit /b 2
)

REM Resolve which Python to use.
set "PY=python"
where %PY% >nul 2>&1
if errorlevel 1 (
    set "PY=py"
    where %PY% >nul 2>&1
    if errorlevel 1 (
        echo ERROR: Python not found on PATH. Install Python 3.9+ and retry.
        exit /b 3
    )
)

set "SCRIPT=%~dp0scripts\generate-mastery.py"
if not exist "%SCRIPT%" (
    echo ERROR: cannot find %SCRIPT%
    exit /b 3
)

REM Build the command incrementally so empty values are simply omitted.
set "CMD=%PY% "%SCRIPT%" "%TOPIC%""

if not "%DOMAIN%"=="" set CMD=!CMD! --domain "%DOMAIN%"
if not "%HOURS_PER_WEEK%"=="" set CMD=!CMD! --hours-per-week %HOURS_PER_WEEK%
if not "%TARGET_DAYS%"=="" set CMD=!CMD! --target-days %TARGET_DAYS%
if not "%DREYFUS%"=="" set CMD=!CMD! --dreyfus %DREYFUS%
if not "%GOAL%"=="" set CMD=!CMD! --goal "%GOAL%"
if not "%PRIOR_KNOWLEDGE%"=="" set CMD=!CMD! --prior-knowledge "%PRIOR_KNOWLEDGE%"
if not "%OUTPUT%"=="" set CMD=!CMD! --output "%OUTPUT%"
if not "%OUTPUT_DIR%"=="" set CMD=!CMD! --output-dir "%OUTPUT_DIR%"
if not "%TEMPLATE_DIR%"=="" set CMD=!CMD! --template-dir "%TEMPLATE_DIR%"
if not "%CONFIG%"=="" set CMD=!CMD! --config "%CONFIG%"
if not "%SOURCES%"=="" set CMD=!CMD! --sources "%SOURCES%"
if "%FORCE%"=="1" set CMD=!CMD! --force
if "%DRY_RUN%"=="1" set CMD=!CMD! --dry-run

echo Running: !CMD!
echo.
call !CMD!
set "RC=%ERRORLEVEL%"

endlocal & exit /b %RC%
