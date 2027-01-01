@echo off
rem ================================================================
rem  SudoOps AI - start everything locally on Windows. Double-click me.
rem  Opens one window per service. Close a window to stop that service.
rem    ai_gateway    http://127.0.0.1:5002  (Claude proxy; mock replies without a real API key)
rem    agent_runner  http://127.0.0.1:5001  (runs agent tasks through ai_gateway)
rem    Django API    http://127.0.0.1:8000  (admin at /admin, API docs at /api/docs)
rem    Frontend      http://localhost:3000
rem  Dev mode needs no Postgres, Redis or Celery worker (SQLite + eager tasks).
rem ================================================================
setlocal
set "ROOT=%~dp0"
set "PY=%ROOT%backend\django_app\.venv\Scripts\python.exe"

if not exist "%PY%" (
  echo Python environment not found: "%PY%"
  echo Create it first, from backend\django_app:
  echo   uv venv --python 3.11 .venv
  echo   uv pip install --python .venv\Scripts\python.exe -r ..\..\requirements.txt
  pause
  exit /b 1
)

start "SudoOps ai_gateway 5002" /D "%ROOT%backend\flask_services\ai_gateway" cmd /k ""%PY%" app.py"
start "SudoOps agent_runner 5001" /D "%ROOT%backend\flask_services\agent_runner" cmd /k ""%PY%" app.py"
start "SudoOps Django API 8000" /D "%ROOT%backend\django_app" cmd /k ""%PY%" manage.py migrate && "%PY%" manage.py runserver 127.0.0.1:8000"
start "SudoOps frontend 3000" /D "%ROOT%frontend" cmd /k "npm run dev"

echo Started 4 windows. Open http://localhost:3000 in a few seconds.
endlocal
