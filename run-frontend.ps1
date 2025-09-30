# PowerShell script to run Langflow frontend in development mode
Write-Host "Starting Langflow frontend in development mode..." -ForegroundColor Green
Write-Host "Note: Make sure the backend is running on http://localhost:7860" -ForegroundColor Yellow
Write-Host "Frontend will be available at http://localhost:3000" -ForegroundColor Cyan
Write-Host ""

# Change to frontend directory and run npm start
Set-Location "src\frontend"
npm start
