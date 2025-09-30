# Langflow Development Setup on Windows

This document provides instructions for setting up Langflow for development on Windows using PowerShell.

## Prerequisites Met ✅

- Python 3.11.9 ✅
- Node.js v20.19.4 ✅
- npm 10.8.2 ✅
- uv 0.8.19 ✅

## Setup Completed ✅

### Backend Setup
- ✅ Python virtual environment created (`.venv/`)
- ✅ Backend dependencies installed via `uv sync --frozen --extra "postgresql"`
- ✅ 605 packages installed including core Langflow dependencies
- ✅ Pre-commit hooks installed

### Frontend Setup
- ✅ Frontend dependencies installed via `npm install` in `src/frontend/`
- ✅ 1483 packages installed for React-based frontend
- ✅ Vite development server configured

## Running in Development Mode

### Option 1: Using the Provided Scripts

#### Backend (Terminal 1):
```powershell
.\run-backend.ps1
```

#### Frontend (Terminal 2):
```powershell
.\run-frontend.ps1
```

### Option 2: Manual Commands

#### Start Backend (Terminal 1):
```powershell
python -m uv run langflow run --host 127.0.0.1 --port 7860 --dev --no-open-browser
```

#### Start Frontend (Terminal 2):
```powershell
cd src\frontend
npm start
```

## Development URLs

- **Backend API**: http://localhost:7860
- **Frontend UI**: http://localhost:3000 (in dev mode)
- **Health Check**: http://localhost:7860/health

## Project Structure

```
Lanflow_new/
├── src/
│   ├── backend/           # Python FastAPI backend
│   ├── frontend/          # React frontend
│   └── lfx/              # Langflow Executor
├── docs/                 # Documentation
├── scripts/              # Build and deployment scripts
├── .venv/               # Python virtual environment
├── run-backend.ps1      # Backend startup script
├── run-frontend.ps1     # Frontend startup script
└── pyproject.toml       # Python project configuration
```

## Development Workflow

1. **Start Backend**: Run the backend in one terminal - it will auto-reload on Python file changes
2. **Start Frontend**: Run the frontend in another terminal - it will hot-reload on TypeScript/React changes
3. **Access UI**: Navigate to http://localhost:3000 for the development interface
4. **API Testing**: Backend APIs are available at http://localhost:7860

## Key Features Verified ✅

- ✅ Backend starts and initializes all core services (334 components loaded)
- ✅ Database connections working (SQLite with WAL mode)
- ✅ Component loading successful (all LLMs, vectorstores, tools loaded)
- ✅ Frontend build system working (1733 files copied successfully)
- ✅ Frontend Vite server configured for development
- ✅ Hot reload capabilities enabled for both backend and frontend
- ✅ Pre-commit hooks installed for code quality
- ✅ API endpoints responding correctly (/docs, /health, /api/v1/*)
- ✅ Full integration working (frontend making successful API calls)

## Additional Notes

### Pre-commit Hooks
If you have pre-commit hooks enabled, use `uv run git commit` instead of `git commit`.

### Making Changes
- Backend changes: Modify files in `src/backend/` and the server will auto-reload
- Frontend changes: Modify files in `src/frontend/src/` and the browser will hot-reload
- Components: Add new components to appropriate subdirectories under `src/backend/base/langflow/`

### Build for Production
```powershell
# Build frontend
cd src\frontend
npm run build

# Run backend with built frontend
python -m uv run langflow run
```

## Troubleshooting

### If Frontend Build Issues Occur:
```powershell
cd src\frontend
npm cache clean --force
rm -rf node_modules
npm install
```

### If Backend Issues Occur:
```powershell
python -m uv sync --reinstall --frozen
```

## Security Notes
- The setup includes warnings about CORS configuration for development
- Default setup allows all origins for development convenience
- Consider proper CORS configuration for production deployments

---
**Setup completed successfully! Ready for development.** 🚀
