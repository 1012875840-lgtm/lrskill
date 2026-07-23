param(
  [Parameter(Position = 0, Mandatory = $true)]
  [ValidateSet("status", "setup", "login", "validate", "preview", "publish")]
  [string]$Action,

  [string]$InputFile,
  [int]$ReviewSeconds = 300,
  [int]$LoginSeconds = 300,
  [int]$TimeoutMs = 60000,
  [string]$Confirm,
  [string]$BrowserExecutable,
  [switch]$Headless
)

$ErrorActionPreference = "Stop"
$PublisherRoot = Join-Path $PSScriptRoot "publisher"
$HermesHome = if ($env:HERMES_HOME) {
  $env:HERMES_HOME
} else {
  Join-Path $env:LOCALAPPDATA "hermes"
}
$StateRoot = Join-Path $HermesHome "local\douyin-imagetext-publisher"
$ProfilePath = Join-Path $StateRoot "browser-profile"
$LoginMarker = Join-Path $StateRoot "login-confirmed.json"

$NodeCandidates = @(
  (Join-Path $HermesHome "node\node.exe"),
  (Join-Path $env:LOCALAPPDATA "hermes\node\node.exe"),
  (Join-Path $env:LOCALAPPDATA "Programs\nodejs\node.exe"),
  "C:\Program Files\nodejs\node.exe"
)
$NpmCandidates = @(
  (Join-Path $HermesHome "node\npm.cmd"),
  (Join-Path $env:LOCALAPPDATA "hermes\node\npm.cmd"),
  (Join-Path $env:LOCALAPPDATA "Programs\nodejs\npm.cmd"),
  "C:\Program Files\nodejs\npm.cmd"
)
$BrowserCandidates = @(
  $BrowserExecutable,
  (Join-Path $env:PROGRAMFILES "Google\Chrome\Application\chrome.exe"),
  (Join-Path ${env:PROGRAMFILES(X86)} "Google\Chrome\Application\chrome.exe"),
  (Join-Path $env:LOCALAPPDATA "Google\Chrome\Application\chrome.exe"),
  (Join-Path $env:PROGRAMFILES "Microsoft\Edge\Application\msedge.exe"),
  (Join-Path ${env:PROGRAMFILES(X86)} "Microsoft\Edge\Application\msedge.exe")
)

function Find-ExistingPath([string[]]$Candidates) {
  foreach ($Candidate in $Candidates) {
    if ($Candidate -and (Test-Path -LiteralPath $Candidate -PathType Leaf)) {
      return (Resolve-Path -LiteralPath $Candidate).Path
    }
  }
  return $null
}

$NodePath = Find-ExistingPath $NodeCandidates
$NpmPath = Find-ExistingPath $NpmCandidates
$ResolvedBrowser = Find-ExistingPath $BrowserCandidates
$ModulesReady = Test-Path -LiteralPath (Join-Path $PublisherRoot "node_modules\playwright-core")
$ProfileReady = Test-Path -LiteralPath $ProfilePath
$LoginPreviouslyConfirmed = Test-Path -LiteralPath $LoginMarker

if ($Action -eq "status") {
  [pscustomobject]@{
    Node = $NodePath
    Npm = $NpmPath
    Browser = $ResolvedBrowser
    DependenciesInstalled = $ModulesReady
    BrowserProfileExists = $ProfileReady
    LoginPreviouslyConfirmed = $LoginPreviouslyConfirmed
    BrowserProfile = $ProfilePath
    PublisherRoot = $PublisherRoot
  } | Format-List
  if (-not $NodePath -or -not $NpmPath -or -not $ResolvedBrowser -or -not $ModulesReady) {
    exit 1
  }
  exit 0
}

if (-not $NodePath) {
  throw "Node.js was not found. Verify the Hermes Desktop runtime."
}

if ($Action -eq "setup") {
  if (-not $NpmPath) {
    throw "npm.cmd was not found; dependencies cannot be installed."
  }
  $NodeDir = Split-Path -Parent $NodePath
  $env:PATH = "$NodeDir;$env:PATH"
  Push-Location $PublisherRoot
  try {
    & $NpmPath ci --omit=dev --ignore-scripts
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  } finally {
    Pop-Location
  }
  exit 0
}

if (-not $ModulesReady) {
  throw "Publisher dependencies are missing. Run run.ps1 setup first."
}

$PublisherScript = Join-Path $PublisherRoot "src\publish-douyin-imagetext.mjs"
if ($Action -eq "validate") {
  if (-not $InputFile) { throw "validate requires -InputFile." }
  & $NodePath $PublisherScript --validate-only $InputFile
  exit $LASTEXITCODE
}

if (-not $ResolvedBrowser) {
  throw "Chrome or Edge was not found. Pass its absolute path with -BrowserExecutable."
}
$env:DOUYIN_BROWSER_EXECUTABLE = $ResolvedBrowser

switch ($Action) {
  "login" {
    if ($LoginSeconds -lt 30 -or $LoginSeconds -gt 1800) {
      throw "LoginSeconds must be between 30 and 1800."
    }
    $LoginScript = Join-Path $PublisherRoot "src\auth-douyin.mjs"
    & $NodePath $LoginScript --profile $ProfilePath --marker $LoginMarker --timeout $TimeoutMs --wait-seconds $LoginSeconds
  }
  "preview" {
    if (-not $InputFile) { throw "preview requires -InputFile." }
    if ($ReviewSeconds -lt 10 -or $ReviewSeconds -gt 3600) {
      throw "ReviewSeconds must be between 10 and 3600."
    }
    $Arguments = @($PublisherScript, "--profile", $ProfilePath, "--marker", $LoginMarker, "--timeout", [string]$TimeoutMs, "--preview", "--review-seconds", [string]$ReviewSeconds, $InputFile)
    if ($Headless) { $Arguments += "--headless" }
    & $NodePath @Arguments
  }
  "publish" {
    if (-not $InputFile) { throw "publish requires -InputFile." }
    if ($Confirm -cne "PUBLISH") {
      throw "Final publishing requires explicit -Confirm PUBLISH."
    }
    $Arguments = @($PublisherScript, "--profile", $ProfilePath, "--marker", $LoginMarker, "--timeout", [string]$TimeoutMs, "--publish", "--confirm-publish", "PUBLISH", $InputFile)
    if ($Headless) { $Arguments += "--headless" }
    & $NodePath @Arguments
  }
}

exit $LASTEXITCODE
