#!/bin/bash

# Wait for PostgreSQL to be available
echo "Waiting for PostgreSQL to be available..."
until pg_isready -h $DB_HOST -U $DB_USER; do
  echo "Waiting for PostgreSQL...1"
  sleep 2
done

if [[ "${RESET_DB:-true}" == "true" ]]; then
  echo "Dropping and recreating database..."
  npx sequelize-cli db:drop || true # ok if it doesn't exist yet
  npx sequelize-cli db:create
fi

# Run the migrations
echo "Running Sequelize migrations..."
npx sequelize-cli db:migrate

echo "Running Sequelize seeders..."
npx sequelize-cli db:seed:all

# Start the application
echo "Starting application..."

if [[ "${NODE_ENV:-development}" == "production" ]]; then
  echo "Running in production mode"
  npm start
  exit $?
fi

echo "Running in development mode"
npm run dev