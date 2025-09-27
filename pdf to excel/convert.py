#!/usr/bin/env python3
"""
Script sederhana untuk konversi PDF ke Excel
Gunakan: python convert.py [nama_file.pdf]
"""

import sys
import os
from pdf_to_excel_converter import PDFToExcelConverter

def main():
    """Fungsi utama yang sederhana"""
    
    # Cek apakah ada argumen command line
    if len(sys.argv) > 1:
        pdf_file = sys.argv[1]
    else:
        # Cari file PDF di direktori saat ini
        pdf_files = [f for f in os.listdir('.') if f.lower().endswith('.pdf')]
        
        if not pdf_files:
            print("❌ Tidak ada file PDF ditemukan di direktori ini")
            print("💡 Gunakan: python convert.py nama_file.pdf")
            return
        
        if len(pdf_files) == 1:
            pdf_file = pdf_files[0]
            print(f"📄 Menggunakan file: {pdf_file}")
        else:
            print("📁 File PDF yang ditemukan:")
            for i, f in enumerate(pdf_files, 1):
                print(f"  {i}. {f}")
            
            try:
                choice = int(input(f"\nPilih file (1-{len(pdf_files)}): ")) - 1
                pdf_file = pdf_files[choice]
            except (ValueError, IndexError):
                print("❌ Pilihan tidak valid")
                return
    
    # Validasi file
    if not os.path.exists(pdf_file):
        print(f"❌ File tidak ditemukan: {pdf_file}")
        return
    
    print(f"\n🔄 Mengkonversi: {pdf_file}")
    print("⏳ Mohon tunggu...")
    
    # Konversi
    converter = PDFToExcelConverter(pdf_file)
    success = converter.convert()
    
    if success:
        summary = converter.get_summary()
        print(f"\n✅ Berhasil!")
        print(f"📊 {summary['total_records']} item data")
        print(f"📁 File: {summary['output_path']}")
    else:
        print("\n❌ Gagal mengkonversi")

if __name__ == "__main__":
    main()
