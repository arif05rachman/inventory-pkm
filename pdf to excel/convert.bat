@echo off
REM Script untuk Windows - PDF to Excel Converter
REM Gunakan: convert.bat [nama_file.pdf]

echo ========================================
echo    PDF to Excel Converter
echo ========================================
echo.

REM Aktifkan virtual environment
call venv\Scripts\activate.bat

REM Jalankan script Python
python convert.py %*

pause
