# PowerShell script to run Langflow backend in development mode with PostgreSQL
Write-Host "Starting Langflow backend in development mode with PostgreSQL..." -ForegroundColor Green
Write-Host "Backend will be available at http://localhost:7860" -ForegroundColor Cyan
Write-Host "API documentation at http://localhost:7860/docs" -ForegroundColor Yellow
Write-Host "Health check at http://localhost:7860/health" -ForegroundColor Yellow
Write-Host "Database: PostgreSQL (langflow@localhost:5432)" -ForegroundColor Magenta
Write-Host ""

# Set environment variables for development with PostgreSQL
$env:LANGFLOW_DATABASE_URL = "postgresql+asyncpg://langflow:langflow123@localhost:5432/langflow"
$env:LANGFLOW_LOG_LEVEL = "debug"
$env:LANGFLOW_HOST = "127.0.0.1"
$env:LANGFLOW_PORT = "7860"
$env:LANGFLOW_DEV = "true"

# Run the backend using uv with env file
python -m uv run langflow run --env-file .env.postgres --host $env:LANGFLOW_HOST --port $env:LANGFLOW_PORT --log-level $env:LANGFLOW_LOG_LEVEL --dev --no-open-browser
