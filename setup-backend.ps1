$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$backend = Join-Path $root 'backend'
if (Test-Path -LiteralPath $backend) {
    throw 'The backend directory already exists. Setup stopped to preserve existing files.'
}

Push-Location $root
try {
    & composer create-project laravel/laravel backend '^11.0' --prefer-dist --no-interaction
    if ($LASTEXITCODE -ne 0) { throw 'Laravel installation failed.' }
    Push-Location $backend
    try {
        & php artisan install:api --no-interaction
        if ($LASTEXITCODE -ne 0) { throw 'Laravel API installation failed.' }
    } finally { Pop-Location }
    Copy-Item -Path (Join-Path $root 'backend-overlay\*') -Destination $backend -Recurse -Force
    Add-Content -LiteralPath (Join-Path $backend '.env') -Value "`nFRONTEND_URL=http://localhost:3000`nAI_PROVIDER=gemini`nGEMINI_API_KEY=`nGEMINI_MODEL=gemini-3.5-flash-lite`nAI_DAILY_LIMIT=50`n"
    Push-Location $backend
    try {
        & php artisan migrate --seed --no-interaction
        if ($LASTEXITCODE -ne 0) { throw 'Database initialization failed.' }
    } finally { Pop-Location }
} finally { Pop-Location }
