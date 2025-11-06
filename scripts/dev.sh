#!/usr/bin/env bash
# Development startup script for Unix/Linux/macOS

set -euo pipefail

echo "🚀 Starting Week-end Réseau V2 Development Environment"
echo ""

## Check if Supabase CLI is installed
#if ! command -v supabase &> /dev/null; then
#    echo "❌ Supabase CLI is not installed"
#    echo "Install it from: https://supabase.com/docs/guides/cli"
#    exit 1
#fi

# Start Supabase
echo "📦 Starting Supabase..."
cd "$(dirname "$0")/.."
npx supabase start

# Reset database with migrations and seed
echo "🗄️  Resetting database with migrations..."
npx supabase db reset

# Display connection info
echo ""
echo "✅ Supabase is running!"
npx supabase status

# Start Angular dev server
echo ""
echo "🅰️  Starting Angular development server..."

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing npm dependencies..."
    npm install
fi

echo ""
echo "🎉 Development environment ready!"
echo ""
echo "📱 Frontend: http://localhost:4200"
echo "🗄️  Supabase Studio: http://localhost:54323"
echo "📧 Inbucket (Email): http://localhost:54324"
echo ""
echo "Starting Angular dev server..."
source .env.local
npm run start
