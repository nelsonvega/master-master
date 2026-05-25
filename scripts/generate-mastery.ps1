<#
.SYNOPSIS
    Generate a Mastery Profile folder for a topic, with config-file defaults.

.DESCRIPTION
    Clones mastery-template/, substitutes placeholders, fills mastery-profile.yaml.

    Precedence (lowest → highest):
        built-in defaults → mastery-defaults.yaml → CLI args

    Defaults file search order (first found wins):
        1. -Config PATH
        2. $env:MASTERY_DEFAULTS
        3. .\mastery-defaults.yaml
        4. <script-dir>\mastery-defaults.yaml
        5. $HOME\.mastery-defaults.yaml

    Output location (first set wins):
        -Output PATH       → that exact folder is created
        -OutputDir DIR     → DIR\mastery-<slug>\
        (neither)          → .\mastery-<slug>\

.EXAMPLE
    # With a populated mastery-defaults.yaml, only the topic is required:
    .\generate-mastery.ps1 "Options Pricing and Greeks"

.EXAMPLE
    .\generate-mastery.ps1 -Topic "Event-Driven Architecture" -Output "D:\projects\eda-mastery"

.EXAMPLE
    .\generate-mastery.ps1 -ShowDefaults
#>
[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [string]$Topic,

    [string]$Domain,
    [Nullable[int]]$HoursPerWeek,
    [Nullable[int]]$TargetDays,
    [ValidateSet("Novice", "AdvancedBeginner", "Competent", "Proficient", "Expert")]
    [string]$DreyfusLevel,
    [string]$UltimateGoal,
    [string]$PriorKnowledge,

    [string]$Output,
    [string]$OutputDir,
    [string]$TemplateDir,

    [string]$Config,

    [switch]$Force,
    [switch]$DryRun,
    [switch]$ShowDefaults
)

$ErrorActionPreference = "Stop"
$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

# ----- Built-in defaults -----
$builtin = [ordered]@{
    domain          = ""
    hours_per_week  = 10
    target_days     = 90
    dreyfus         = "Novice"
    goal            = ""
    prior_knowledge = ""
    output          = ""
    output_dir      = "."
    template_dir    = ""
}

# ----- Defaults-file loader (flat YAML) -----
function Get-DefaultsFile {
    param([string]$Explicit)

    $candidates = @()
    if ($Explicit)            { $candidates += $Explicit }
    if ($env:MASTERY_DEFAULTS) { $candidates += $env:MASTERY_DEFAULTS }
    $candidates += (Join-Path (Get-Location) "mastery-defaults.yaml")
    $candidates += (Join-Path $scriptRoot "mastery-defaults.yaml")
    $candidates += (Join-Path $HOME ".mastery-defaults.yaml")

    foreach ($c in $candidates) {
        if ($c -and (Test-Path $c -PathType Leaf)) { return (Resolve-Path $c).Path }
    }
    return $null
}

function Read-FlatYaml {
    param([string]$Path)
    $aliases = @{
        "hours-per-week"  = "hours_per_week"
        "target-days"     = "target_days"
        "prior-knowledge" = "prior_knowledge"
        "output-dir"      = "output_dir"
        "template-dir"    = "template_dir"
    }
    $intKeys = @("hours_per_week", "target_days")
    $out = @{}

    foreach ($raw in (Get-Content -Path $Path)) {
        $line = $raw.Trim()
        if (-not $line -or $line.StartsWith("#")) { continue }
        $idx = $line.IndexOf(":")
        if ($idx -lt 0) { continue }
        $key = $line.Substring(0, $idx).Trim()
        $val = $line.Substring($idx + 1)
        # strip inline comments
        $hash = $val.IndexOf("#")
        if ($hash -ge 0) { $val = $val.Substring(0, $hash) }
        $val = $val.Trim()
        if (($val.StartsWith('"') -and $val.EndsWith('"')) -or
            ($val.StartsWith("'") -and $val.EndsWith("'"))) {
            $val = $val.Substring(1, $val.Length - 2)
        }
        if ($aliases.ContainsKey($key)) { $key = $aliases[$key] }
        else { $key = $key -replace "-", "_" }
        if ($intKeys -contains $key -and $val -ne "") {
            try { $val = [int]$val } catch {
                Write-Warning "defaults file: non-int value for $key`: $val (ignoring)"
                continue
            }
        }
        $out[$key] = $val
    }
    return $out
}

function Merge-Defaults {
    param($Builtin, $Config)
    $merged = [ordered]@{}
    foreach ($k in $Builtin.Keys) { $merged[$k] = $Builtin[$k] }
    foreach ($k in $Config.Keys) {
        if (-not $merged.Contains($k)) {
            Write-Warning "unknown key in defaults file: $k (ignoring)"
            continue
        }
        if ($Config[$k] -is [string] -and $Config[$k] -eq "") { continue }
        $merged[$k] = $Config[$k]
    }
    return $merged
}

# ----- Resolve defaults -----
$defaultsFile = Get-DefaultsFile -Explicit $Config
$configDefaults = if ($defaultsFile) { Read-FlatYaml -Path $defaultsFile } else { @{} }
$defaults = Merge-Defaults -Builtin $builtin -Config $configDefaults

if ($ShowDefaults) {
    if ($defaultsFile) { Write-Host "Defaults source: $defaultsFile" }
    else { Write-Host "Defaults source: (no config file found; using built-ins)" }
    foreach ($k in $defaults.Keys) { Write-Host ("  {0}: {1}" -f $k, ($defaults[$k] | Out-String).Trim()) }
    return
}

if (-not $Topic) { throw "Topic is required (unless using -ShowDefaults)." }

# ----- Apply defaults to unset params (CLI args win when present) -----
if (-not $PSBoundParameters.ContainsKey("Domain"))         { $Domain         = [string]$defaults.domain }
if (-not $PSBoundParameters.ContainsKey("HoursPerWeek"))    { $HoursPerWeek   = [int]$defaults.hours_per_week }
if (-not $PSBoundParameters.ContainsKey("TargetDays"))      { $TargetDays     = [int]$defaults.target_days }
if (-not $PSBoundParameters.ContainsKey("DreyfusLevel"))    { $DreyfusLevel   = [string]$defaults.dreyfus }
if (-not $PSBoundParameters.ContainsKey("UltimateGoal"))    { $UltimateGoal   = [string]$defaults.goal }
if (-not $PSBoundParameters.ContainsKey("PriorKnowledge"))  { $PriorKnowledge = [string]$defaults.prior_knowledge }
if (-not $PSBoundParameters.ContainsKey("Output"))          { $Output         = [string]$defaults.output }
if (-not $PSBoundParameters.ContainsKey("OutputDir"))       { $OutputDir      = [string]$defaults.output_dir }
if (-not $PSBoundParameters.ContainsKey("TemplateDir"))     { $TemplateDir    = [string]$defaults.template_dir }

# ----- Resolve template -----
if (-not $TemplateDir) {
    $TemplateDir = Join-Path (Split-Path -Parent $scriptRoot) "mastery-template"
}
if (-not (Test-Path $TemplateDir)) {
    throw "Template directory not found: $TemplateDir"
}
$TemplateDir = (Resolve-Path $TemplateDir).Path

# ----- Slugify -----
function ConvertTo-Slug {
    param([string]$Text)
    $s = $Text.ToLowerInvariant()
    $s = $s -replace "[^a-z0-9]+", "-"
    return $s.Trim('-')
}

$slug = ConvertTo-Slug -Text $Topic
if (-not $slug) { throw "Topic produced an empty slug." }

# ----- Resolve destination -----
if ($Output) {
    $destPath = if ([System.IO.Path]::IsPathRooted($Output)) { $Output }
                else { Join-Path (Get-Location) $Output }
} else {
    if (-not (Test-Path $OutputDir)) { New-Item -ItemType Directory -Path $OutputDir | Out-Null }
    $OutputDir = (Resolve-Path $OutputDir).Path
    $destPath = Join-Path $OutputDir "mastery-$slug"
}

# ----- Derived values -----
$today    = (Get-Date).ToString("yyyy-MM-dd")
$endDate  = (Get-Date).AddDays($TargetDays).ToString("yyyy-MM-dd")
$estHoursProf    = [int][Math]::Round(($HoursPerWeek * $TargetDays) / 7.0)
$estHoursMastery = $estHoursProf * 5
$now = Get-Date
$qNum = [Math]::Ceiling($now.Month / 3.0)
$quarter = "Q$qNum $($now.Year)"

# ----- Banner -----
Write-Host "Generating Mastery Profile" -ForegroundColor Cyan
Write-Host "  Topic:        $Topic"
Write-Host "  Domain:       $(if ($Domain) { $Domain } else { '(unset)' })"
Write-Host "  Hours/week:   $HoursPerWeek"
Write-Host "  Target days:  $TargetDays"
Write-Host "  Dreyfus:      $DreyfusLevel"
Write-Host "  Destination:  $destPath"
if ($defaultsFile) { Write-Host "  Defaults:     $defaultsFile" }
Write-Host ""

# ----- Destination handling -----
if (Test-Path $destPath) {
    if ($Force -and -not $DryRun) {
        Remove-Item -Recurse -Force $destPath
    } elseif ($Force -and $DryRun) {
        Write-Host "[dry-run] Would remove existing $destPath"
    } else {
        throw "Destination already exists: $destPath`nUse -Force to overwrite."
    }
}

if ($DryRun) {
    Write-Host "[dry-run] Would copy $TemplateDir -> $destPath"
    Write-Host "[dry-run] Would substitute placeholders and fill metadata."
    return
}

# ----- Copy -----
$destParent = Split-Path -Parent $destPath
if ($destParent -and -not (Test-Path $destParent)) {
    New-Item -ItemType Directory -Path $destParent | Out-Null
}
Copy-Item -Recurse -Path $TemplateDir -Destination $destPath

# ----- Substitution table -----
$substitutions = [ordered]@{
    '[Topic Name]'                                      = $Topic
    '[Parent Domain]'                                   = if ($Domain) { $Domain } else { '[Parent Domain]' }
    '[e.g., "Options Pricing and Greeks"]'              = "`"$Topic`""
    '[e.g., "Software Architecture"]'                   = if ($Domain) { "`"$Domain`"" } else { '[e.g., "Software Architecture"]' }
    '[e.g., "Quantitative Finance"]'                    = if ($Domain) { "`"$Domain`"" } else { '[e.g., "Quantitative Finance"]' }
}
if ($UltimateGoal)    { $substitutions['[your motivation — written in plain language]'] = $UltimateGoal }
if ($PriorKnowledge)  { $substitutions['[e.g., "I know Python and basic statistics"]']   = $PriorKnowledge }

# ----- Walk and substitute -----
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$files = Get-ChildItem -Recurse -Path $destPath -File -Include *.md, *.yaml, *.yml
$replacementCount = 0
foreach ($file in $files) {
    $content = Get-Content -Raw -Path $file.FullName
    $original = $content
    foreach ($key in $substitutions.Keys) {
        $content = $content.Replace($key, $substitutions[$key])
    }
    if ($content -ne $original) {
        [System.IO.File]::WriteAllText($file.FullName, $content, $utf8NoBom)
        $replacementCount++
    }
}

# ----- Fill mastery-profile.yaml -----
$yamlPath = Join-Path $destPath "mastery-profile.yaml"
$yaml = Get-Content -Raw -Path $yamlPath
$yaml = $yaml.Replace('estimated_hours_to_proficiency: 0', "estimated_hours_to_proficiency: $estHoursProf")
$yaml = $yaml.Replace('estimated_hours_to_mastery: 0',     "estimated_hours_to_mastery: $estHoursMastery")
$yaml = $yaml.Replace('dreyfus_level: Novice',             "dreyfus_level: $DreyfusLevel")
$yaml = $yaml.Replace('last_assessed: "YYYY-MM-DD"',       "last_assessed: `"$today`"")
$yaml = $yaml.Replace(
    'objective: "Achieve proficient-level mastery of [Topic] within 90 days"',
    "objective: `"Achieve proficient-level mastery of $Topic within $TargetDays days`"")
[System.IO.File]::WriteAllText($yamlPath, $yaml, $utf8NoBom)

# ----- Fill OKR sprint window -----
$okrPath = Join-Path $destPath "06-okrs\current-okrs.md"
if (Test-Path $okrPath) {
    $okr = Get-Content -Raw -Path $okrPath
    $okr = $okr -replace '- \*\*Start:\*\* YYYY-MM-DD',       "- **Start:** $today"
    $okr = $okr -replace '- \*\*End \(90d\):\*\* YYYY-MM-DD', "- **End ($($TargetDays)d):** $endDate"
    $okr = $okr -replace '- \*\*Quarter:\*\* QX YYYY',        "- **Quarter:** $quarter"
    [System.IO.File]::WriteAllText($okrPath, $okr, $utf8NoBom)
}

# ----- Fill current-state files -----
foreach ($rel in @("10-current-state\dreyfus-level.md", "10-current-state\kc-mastery-vector.md")) {
    $p = Join-Path $destPath $rel
    if (-not (Test-Path $p)) { continue }
    $content = Get-Content -Raw -Path $p
    $content = $content -replace 'Last updated: YYYY-MM-DD', "Last updated: $today"
    if ($rel -like "*dreyfus-level*") {
        $content = $content -replace '\*\*\[Novice / Advanced Beginner / Competent / Proficient / Expert / Master\]\*\*', "**$DreyfusLevel**"
    }
    [System.IO.File]::WriteAllText($p, $content, $utf8NoBom)
}

# ----- Manifest -----
function Quote-Yaml {
    # Single-quote a YAML scalar so backslashes (Windows paths) survive parsing.
    param([string]$s)
    return "'" + ($s -replace "'", "''") + "'"
}

$manifestPath = Join-Path $destPath ".generation-manifest.yaml"
$qTopic       = Quote-Yaml $Topic
$qDomain      = Quote-Yaml $Domain
$qDreyfus     = Quote-Yaml $DreyfusLevel
$qGoal        = Quote-Yaml $UltimateGoal
$qPrior       = Quote-Yaml $PriorKnowledge
$qToday       = Quote-Yaml $today
$qEnd         = Quote-Yaml $endDate
$qTemplate    = Quote-Yaml $TemplateDir
$qDefaults    = Quote-Yaml ([string]$defaultsFile)
$manifest = @"
# Auto-generated by generate-mastery.ps1
generated_at: $qToday
topic: $qTopic
domain: $qDomain
hours_per_week: $HoursPerWeek
target_days: $TargetDays
dreyfus_level_start: $qDreyfus
ultimate_goal: $qGoal
prior_knowledge: $qPrior
estimated_hours_to_proficiency: $estHoursProf
estimated_hours_to_mastery: $estHoursMastery
sprint_start: $qToday
sprint_end: $qEnd
template_source: $qTemplate
defaults_source: $qDefaults
files_substituted: $replacementCount
"@
[System.IO.File]::WriteAllText($manifestPath, $manifest, $utf8NoBom)

# ----- Summary -----
Write-Host "OK Created profile with substitutions in $replacementCount files." -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. cd `"$destPath`""
Write-Host "  2. Open 00-orientation\domain-map.md and start filling it out"
Write-Host "  3. Draft KCs in 01-knowledge-components\kc-index.md"
Write-Host "  4. Set initial OKRs in 06-okrs\current-okrs.md"
Write-Host ""
Write-Host "Sprint window: $today -> $endDate ($TargetDays days)" -ForegroundColor Cyan
