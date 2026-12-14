@echo off
echo Starting Fill Decorating Services local preview at http://localhost:8080
echo Press Ctrl+C in this window to stop the preview server.
start "" http://localhost:8080/
python -m http.server 8080 --directory "%~dp0"
