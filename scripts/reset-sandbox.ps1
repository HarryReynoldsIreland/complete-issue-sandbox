# Restores the sandbox to its known start. See "Resetting the sandbox" in README.md.
# Run from anywhere inside the local clone, with branch protection on main turned off.

# Failures are caught by exit code, not $ErrorActionPreference = 'Stop': in Windows PowerShell 5.1
# that would turn git's ordinary progress output on stderr into a terminating error.
$StartTag = 'sandbox-start'

function Invoke-Native {
    # Runs a native command and stops the script if it fails.
    param([string]$Command, [string[]]$Arguments)
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Command $($Arguments -join ' ') failed with exit code $LASTEXITCODE" }
}

$root = (& git rev-parse --show-toplevel)
if ($LASTEXITCODE -ne 0) { throw 'Run this from inside the sandbox clone.' }
Set-Location $root

# 1. Code: local main, origin/main and the tracked tree back to the start tag.
#    Untracked files are left alone.
Invoke-Native git @('fetch', 'origin', '--tags', '--force')
Invoke-Native git @('checkout', '--force', 'main')
Invoke-Native git @('reset', '--hard', $StartTag)
Invoke-Native git @('push', '--force', 'origin', 'main')

# 2. Fixture issues (label "fixture"): comments deleted, then exactly the labels and open/closed state
#    their start state asks for. The fixture labels are kept; every other label a run added is removed.
#    Default: open and ready-for-agent.
#    "fixture:closed": closed and ready-for-agent. "fixture:not-ready": open without ready-for-agent.
$fixtureLabels = @('fixture', 'fixture:closed', 'fixture:not-ready')
$fixtures = & gh issue list --label fixture --state all --limit 500 --json number,state,labels | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw 'gh issue list failed' }

foreach ($issue in $fixtures) {
    $number = $issue.number
    $labels = @($issue.labels | ForEach-Object { $_.name })
    $startClosed = $labels -contains 'fixture:closed'
    $startReady = -not ($labels -contains 'fixture:not-ready')

    $commentIds = & gh api --paginate "repos/{owner}/{repo}/issues/$number/comments" --jq '.[].id'
    if ($LASTEXITCODE -ne 0) { throw "Could not list comments on #$number" }
    foreach ($id in $commentIds) {
        if ($id) { Invoke-Native gh @('api', '--method', 'DELETE', "repos/{owner}/{repo}/issues/comments/$id", '--silent') }
    }

    $readyFlag = if ($startReady) { '--add-label' } else { '--remove-label' }
    $editArgs = @('issue', 'edit', "$number", $readyFlag, 'ready-for-agent')
    $extraLabels = @($labels | Where-Object { ($fixtureLabels -notcontains $_) -and ($_ -ne 'ready-for-agent') })
    if ($extraLabels.Count -gt 0) { $editArgs += @('--remove-label', ($extraLabels -join ',')) }
    Invoke-Native gh $editArgs

    if ($startClosed -and $issue.state -eq 'OPEN') { Invoke-Native gh @('issue', 'close', "$number") }
    if (-not $startClosed -and $issue.state -ne 'OPEN') { Invoke-Native gh @('issue', 'reopen', "$number") }
    Write-Output "Reset fixture #$number"
}

Write-Output "Sandbox reset to $StartTag ($(& git rev-parse --short "$StartTag^{commit}")); $(@($fixtures).Count) fixture issue(s) reset."
