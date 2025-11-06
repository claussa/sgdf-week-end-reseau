# Development startup script for Windows PowerShell

Write-Host "🚀 Starting Week-end Réseau V2 Development Environment" -ForegroundColor Green
Write-Host ""

# Check if Supabase CLI is installed
if (!(Get-Command supabase -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Supabase CLI is not installed" -ForegroundColor Red
    Write-Host "Install it from: https://supabase.com/docs/guides/cli"
    exit 1
}

# Navigate to project root
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location (Split-Path -Parent $scriptPath)

# Start Supabase
Write-Host "📦 Starting Supabase..." -ForegroundColor Cyan
supabase start

# Reset database with migrations and seed
Write-Host "🗄️  Resetting database with migrations..." -ForegroundColor Cyan
supabase db reset

# Display connection info
Write-Host ""
Write-Host "✅ Supabase is running!" -ForegroundColor Green
supabase status

# Start Angular dev server
Write-Host ""
Write-Host "🅰️  Starting Angular development server..." -ForegroundColor Cyan
Set-Location app\frontend

# Install dependencies if node_modules doesn't exist
if (!(Test-Path "node_modules")) {
    Write-Host "📦 Installing npm dependencies..." -ForegroundColor Cyan
    npm install
}

Write-Host ""
Write-Host "🎉 Development environment ready!" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Frontend: http://localhost:4200" -ForegroundColor Yellow
Write-Host "🗄️  Supabase Studio: http://localhost:54323" -ForegroundColor Yellow
Write-Host "📧 Inbucket (Email): http://localhost:54324" -ForegroundColor Yellow
Write-Host ""
Write-Host "Starting Angular dev server..." -ForegroundColor Cyan
npm run start
