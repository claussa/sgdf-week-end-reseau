#!/usr/bin/env bash
# Import people from CSV file into the database

set -euo pipefail

# Get database URL from Supabase
DB_URL=$(supabase status | grep "DB URL" | awk '{print $3}')

if [ -z "$DB_URL" ]; then
    echo "❌ Supabase is not running. Start it with: supabase start"
    exit 1
fi

CSV_FILE="${1:-app/supabase/seed/people_sample.csv}"

if [ ! -f "$CSV_FILE" ]; then
    echo "❌ CSV file not found: $CSV_FILE"
    echo "Usage: $0 [path/to/people.csv]"
    exit 1
fi

echo "📥 Importing people from: $CSV_FILE"
echo "🗄️  Database: $DB_URL"
echo ""

psql "$DB_URL" <<EOF
\copy public.people(email,first_name,last_name,mission,profile) FROM '$CSV_FILE' CSV HEADER;
EOF

echo ""
echo "✅ Import complete!"
