# PowerShell script to switch Supabase config based on git branch
$branch = git branch --show-current

if ($branch -eq "main") {
    $projectId = "10xdevs-project"
} elseif ($branch -eq "cards") {
    $projectId = "10xdevs-project-cards"
} else {
    Write-Host "No specific Supabase config for branch: $branch"
    Write-Host "Using default project_id: 10xdevs-project"
    $projectId = "10xdevs-project"
}

# Update the config.toml file
$configPath = "supabase\config.toml"
$content = Get-Content $configPath -Raw
$content = $content -replace 'project_id = "[^"]*"', "project_id = ""$projectId"""
$content | Set-Content $configPath

Write-Host "Switched Supabase project_id to: $projectId"
Write-Host "Restart Supabase with: supabase stop && supabase start"
