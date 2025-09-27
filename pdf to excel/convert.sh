#!/bin/bash
# Script untuk macOS/Linux - PDF to Excel Converter
# Gunakan: ./convert.sh [nama_file.pdf]

echo "========================================"
echo "    PDF to Excel Converter"
echo "========================================"
echo

# Aktifkan virtual environment
source venv/bin/activate

# Jalankan script Python
python convert.py "$@"
