#!/bin/sh
set -e

echo "Installing PHP dependencies..."
# --no-scripts avoids slow/hanging artisan hooks on Windows-mounted code
composer install --no-interaction --prefer-dist --no-scripts

if [ ! -f .env ]; then
  echo "Creating .env from .env.example..."
  cp .env.example .env
fi

# Apply Docker DB settings into .env so artisan uses MySQL (not sqlite from .env.example)
php -r "
\$env = file_get_contents('.env');
\$map = [
  'DB_CONNECTION' => getenv('DB_CONNECTION') ?: 'mysql',
  'DB_HOST' => getenv('DB_HOST') ?: 'db',
  'DB_PORT' => getenv('DB_PORT') ?: '3306',
  'DB_DATABASE' => getenv('DB_DATABASE') ?: 'tms',
  'DB_USERNAME' => getenv('DB_USERNAME') ?: 'tms',
  'DB_PASSWORD' => getenv('DB_PASSWORD') ?: 'secret',
  'SESSION_DRIVER' => getenv('SESSION_DRIVER') ?: 'file',
  'CACHE_STORE' => getenv('CACHE_STORE') ?: 'file',
  'QUEUE_CONNECTION' => getenv('QUEUE_CONNECTION') ?: 'sync',
  'APP_URL' => getenv('APP_URL') ?: 'http://localhost:8000',
];
foreach (\$map as \$key => \$value) {
  if (preg_match('/^#?' . \$key . '=.*$/m', \$env)) {
    \$env = preg_replace('/^#?' . \$key . '=.*$/m', \$key . '=' . \$value, \$env, 1);
  } else {
    \$env .= PHP_EOL . \$key . '=' . \$value;
  }
}
file_put_contents('.env', \$env);
"

if ! grep -q '^APP_KEY=base64:' .env; then
  echo "Generating APP_KEY..."
  php artisan key:generate --force
fi

echo "Discovering packages..."
php artisan package:discover --ansi

echo "Waiting for MySQL..."
until php -r "new PDO('mysql:host=' . getenv('DB_HOST') . ';port=' . getenv('DB_PORT') . ';dbname=' . getenv('DB_DATABASE'), getenv('DB_USERNAME'), getenv('DB_PASSWORD'));" 2>/dev/null; do
  sleep 2
done
echo "MySQL is ready."

echo "Running migrations and seeders..."
php artisan migrate --force
php artisan db:seed --force

echo "Starting Laravel..."
PORT="${PORT:-8000}"
exec php artisan serve --host=0.0.0.0 --port="$PORT"
