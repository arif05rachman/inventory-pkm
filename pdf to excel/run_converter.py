#!/usr/bin/env python3
"""
Script sederhana untuk menjalankan PDF to Excel Converter
"""

import os
import sys
from pdf_to_excel_converter import PDFToExcelConverter

def main():
    """Fungsi utama untuk menjalankan converter"""
    print("🔄 PDF to Excel Converter")
    print("=" * 50)
    
    # Cek file PDF yang ada di direktori
    pdf_files = [f for f in os.listdir('.') if f.lower().endswith('.pdf')]
    
    if pdf_files:
        print("📁 File PDF yang ditemukan:")
        for i, pdf_file in enumerate(pdf_files, 1):
            print(f"  {i}. {pdf_file}")
        print()
    
    # Input file PDF
    if len(sys.argv) > 1:
        pdf_path = sys.argv[1]
    else:
        if pdf_files:
            try:
                choice = input(f"Pilih file PDF (1-{len(pdf_files)}) atau masukkan path manual: ").strip()
                if choice.isdigit() and 1 <= int(choice) <= len(pdf_files):
                    pdf_path = pdf_files[int(choice) - 1]
                else:
                    pdf_path = choice
            except (ValueError, IndexError):
                pdf_path = input("Masukkan path file PDF: ").strip()
        else:
            pdf_path = input("Masukkan path file PDF: ").strip()
    
    if not pdf_path:
        print("❌ Path file PDF tidak boleh kosong!")
        return
    
    # Validasi file
    if not os.path.exists(pdf_path):
        print(f"❌ File tidak ditemukan: {pdf_path}")
        return
    
    print(f"\n🔄 Memproses file: {pdf_path}")
    print("-" * 50)
    
    # Jalankan converter
    converter = PDFToExcelConverter(pdf_path)
    success = converter.convert()
    
    if success:
        summary = converter.get_summary()
        print(f"\n✅ Konversi berhasil!")
        print(f"📁 File output: {summary['output_path']}")
        print(f"📊 Total records: {summary['total_records']}")
        print(f"💾 Ukuran file: {summary['file_size']:,} bytes")
        
        # Tanya apakah ingin membuka file
        try:
            open_file = input("\n🔍 Buka file Excel? (y/n): ").strip().lower()
            if open_file in ['y', 'yes', 'ya']:
                import subprocess
                import platform
                
                system = platform.system()
                if system == 'Darwin':  # macOS
                    subprocess.run(['open', summary['output_path']])
                elif system == 'Windows':
                    subprocess.run(['start', summary['output_path']], shell=True)
                elif system == 'Linux':
                    subprocess.run(['xdg-open', summary['output_path']])
                print("📂 File Excel dibuka!")
        except Exception as e:
            print(f"⚠️  Tidak bisa membuka file: {e}")
    else:
        print("\n❌ Konversi gagal! Periksa log untuk detail error.")

if __name__ == "__main__":
    main()
