@echo off
cd Backend
..\venv311\Scripts\python.exe -m uvicorn Backend:app --host 0.0.0.0 --port 8000 --reload
