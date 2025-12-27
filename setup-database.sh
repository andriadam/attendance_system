#!/bin/bash

echo "🗄️  Setting up database..."
echo ""

# Prompt for MySQL credentials
read -p "Enter MySQL username (default: root): " DB_USER
DB_USER=${DB_USER:-root}

read -sp "Enter MySQL password (press Enter if no password): " DB_PASS
echo ""

# Database name
DB_NAME="attendance_system"

echo ""
echo "Creating database and tables..."

# Import schema
if [ -f "database/schema.sql" ]; then
    mysql -u "$DB_USER" -p"$DB_PASS" < database/schema.sql
    echo "✅ Database setup complete!"
else
    echo "❌ schema.sql not found in database/ directory"
    exit 1
fi

echo ""
echo "Generating admin password hash..."
node create-admin.js

echo ""
echo "🎉 Database setup complete!"
echo ""
echo "You can now start the application with:"
echo "  ./start-dev.sh"