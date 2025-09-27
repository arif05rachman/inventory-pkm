#!/usr/bin/env python3
"""
PDF to Excel Converter
Script untuk mengkonversi file PDF ke Excel dengan parsing yang rapi
Khusus untuk dokumen KIB (Kartu Inventaris Barang)
"""

import fitz  # PyMuPDF
import pandas as pd
import re
import os
import sys
from datetime import datetime
from typing import List, Tuple, Dict, Optional
import logging

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class PDFToExcelConverter:
    """Class untuk mengkonversi PDF ke Excel dengan parsing yang rapi"""
    
    def __init__(self, pdf_path: str, output_path: Optional[str] = None):
        """
        Inisialisasi converter
        
        Args:
            pdf_path: Path ke file PDF
            output_path: Path output Excel (optional)
        """
        self.pdf_path = pdf_path
        self.output_path = output_path or self._generate_output_path()
        self.doc = None
        self.data = []
        
    def _generate_output_path(self) -> str:
        """Generate nama file output berdasarkan nama PDF"""
        base_name = os.path.splitext(os.path.basename(self.pdf_path))[0]
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        return f"{base_name}_converted_{timestamp}.xlsx"
    
    def validate_pdf(self) -> bool:
        """Validasi file PDF"""
        if not os.path.exists(self.pdf_path):
            logger.error(f"File PDF tidak ditemukan: {self.pdf_path}")
            return False
            
        if not self.pdf_path.lower().endswith('.pdf'):
            logger.error("File harus berformat PDF")
            return False
            
        return True
    
    def open_pdf(self) -> bool:
        """Buka file PDF"""
        try:
            self.doc = fitz.open(self.pdf_path)
            logger.info(f"PDF berhasil dibuka: {len(self.doc)} halaman")
            return True
        except Exception as e:
            logger.error(f"Gagal membuka PDF: {str(e)}")
            return False
    
    def extract_text_from_pdf(self) -> str:
        """Ekstrak teks dari semua halaman PDF"""
        if not self.doc:
            raise ValueError("PDF belum dibuka")
            
        all_text = []
        for page_num in range(len(self.doc)):
            page = self.doc[page_num]
            text = page.get_text("text")
            all_text.append(f"=== HALAMAN {page_num + 1} ===\n{text}")
            
        return "\n".join(all_text)
    
    def clean_text(self, text: str) -> str:
        """Membersihkan teks dari karakter yang tidak diinginkan"""
        # Hapus karakter kontrol dan whitespace berlebihan
        text = re.sub(r'\s+', ' ', text)
        text = re.sub(r'[^\w\s\.\-\/\(\)]', '', text)
        return text.strip()
    
    def parse_kib_data(self, text: str) -> List[Dict[str, str]]:
        """
        Parse data KIB dari teks PDF
        
        Args:
            text: Teks yang diekstrak dari PDF
            
        Returns:
            List dictionary berisi data yang sudah diparsing
        """
        # Pola untuk kode barang (format: XX.XX.XX.XX.XXX)
        kode_pattern = re.compile(r'(\d{2}\.\d{2}\.\d{2}\.\d{2}\.\d{3})')
        
        # Split teks berdasarkan kode barang
        parts = kode_pattern.split(text)
        
        records = []
        for i in range(1, len(parts), 2):
            if i + 1 < len(parts):
                kode_barang = parts[i].strip()
                content = parts[i + 1].strip()
                
                # Parse detail dari content
                parsed_data = self._parse_content_detail(content)
                parsed_data['Kode Barang'] = kode_barang
                
                records.append(parsed_data)
        
        return records
    
    def _parse_content_detail(self, content: str) -> Dict[str, str]:
        """
        Parse detail dari content untuk mendapatkan informasi yang lebih spesifik
        
        Args:
            content: String content yang akan diparsing
            
        Returns:
            Dictionary berisi data yang sudah diparsing
        """
        lines = [line.strip() for line in content.split('\n') if line.strip()]
        
        # Inisialisasi data
        data = {
            'Nama Barang': '',
            'Merk/Type': '',
            'Jumlah': '',
            'Harga Satuan': '',
            'Total Harga': '',
            'Kondisi': '',
            'Keterangan': '',
            'Raw Content': content
        }
        
        # Coba parsing berdasarkan pola yang umum
        for line in lines:
            # Cari nama barang (biasanya di awal)
            if not data['Nama Barang'] and len(line) > 5:
                data['Nama Barang'] = line
            
            # Cari jumlah (format: angka)
            jumlah_match = re.search(r'(\d+)\s*(?:unit|pcs|buah|set)', line, re.IGNORECASE)
            if jumlah_match and not data['Jumlah']:
                data['Jumlah'] = jumlah_match.group(1)
            
            # Cari harga (format: Rp atau angka dengan titik/koma)
            harga_match = re.search(r'(?:Rp\.?\s*)?([\d.,]+)', line)
            if harga_match and not data['Harga Satuan']:
                data['Harga Satuan'] = harga_match.group(1)
            
            # Cari kondisi
            kondisi_match = re.search(r'(baik|rusak|sedang)', line, re.IGNORECASE)
            if kondisi_match and not data['Kondisi']:
                data['Kondisi'] = kondisi_match.group(1).title()
        
        return data
    
    def create_excel(self, data: List[Dict[str, str]]) -> bool:
        """
        Buat file Excel dari data yang sudah diparsing
        
        Args:
            data: List dictionary berisi data
            
        Returns:
            True jika berhasil, False jika gagal
        """
        try:
            # Buat DataFrame
            df = pd.DataFrame(data)
            
            # Reorder kolom untuk tampilan yang lebih baik
            column_order = [
                'Kode Barang', 'Nama Barang', 'Merk/Type', 'Jumlah', 
                'Harga Satuan', 'Total Harga', 'Kondisi', 'Keterangan'
            ]
            
            # Pastikan semua kolom ada
            for col in column_order:
                if col not in df.columns:
                    df[col] = ''
            
            # Reorder kolom
            df = df[column_order + ['Raw Content']]
            
            # Simpan ke Excel dengan formatting
            with pd.ExcelWriter(self.output_path, engine='openpyxl') as writer:
                df.to_excel(writer, sheet_name='KIB Data', index=False)
                
                # Format worksheet
                worksheet = writer.sheets['KIB Data']
                
                # Auto-adjust column widths
                for column in worksheet.columns:
                    max_length = 0
                    column_letter = column[0].column_letter
                    
                    for cell in column:
                        try:
                            if len(str(cell.value)) > max_length:
                                max_length = len(str(cell.value))
                        except:
                            pass
                    
                    adjusted_width = min(max_length + 2, 50)
                    worksheet.column_dimensions[column_letter].width = adjusted_width
            
            logger.info(f"Excel berhasil dibuat: {self.output_path}")
            return True
            
        except Exception as e:
            logger.error(f"Gagal membuat Excel: {str(e)}")
            return False
    
    def convert(self) -> bool:
        """
        Proses utama konversi PDF ke Excel
        
        Returns:
            True jika berhasil, False jika gagal
        """
        try:
            # Validasi input
            if not self.validate_pdf():
                return False
            
            # Buka PDF
            if not self.open_pdf():
                return False
            
            # Ekstrak teks
            logger.info("Mengekstrak teks dari PDF...")
            text = self.extract_text_from_pdf()
            
            # Parse data
            logger.info("Memparsing data...")
            data = self.parse_kib_data(text)
            
            if not data:
                logger.warning("Tidak ada data yang ditemukan")
                return False
            
            logger.info(f"Ditemukan {len(data)} item data")
            
            # Buat Excel
            logger.info("Membuat file Excel...")
            success = self.create_excel(data)
            
            # Tutup PDF
            if self.doc:
                self.doc.close()
            
            return success
            
        except Exception as e:
            logger.error(f"Error dalam proses konversi: {str(e)}")
            return False
    
    def get_summary(self) -> Dict[str, any]:
        """Dapatkan ringkasan hasil konversi"""
        return {
            'pdf_path': self.pdf_path,
            'output_path': self.output_path,
            'total_records': len(self.data),
            'file_size': os.path.getsize(self.output_path) if os.path.exists(self.output_path) else 0
        }

def main():
    """Fungsi utama"""
    print("=== PDF to Excel Converter ===")
    print("Khusus untuk dokumen KIB (Kartu Inventaris Barang)\n")
    
    # Input file PDF
    if len(sys.argv) > 1:
        pdf_path = sys.argv[1]
    else:
        pdf_path = input("Masukkan path file PDF: ").strip()
    
    if not pdf_path:
        print("Path file PDF tidak boleh kosong!")
        return
    
    # Input output path (optional)
    output_path = input("Masukkan path output Excel (kosongkan untuk auto-generate): ").strip()
    if not output_path:
        output_path = None
    
    # Buat converter
    converter = PDFToExcelConverter(pdf_path, output_path)
    
    # Jalankan konversi
    print(f"\nMemproses file: {pdf_path}")
    success = converter.convert()
    
    if success:
        summary = converter.get_summary()
        print(f"\n✅ Konversi berhasil!")
        print(f"📁 File output: {summary['output_path']}")
        print(f"📊 Total records: {summary['total_records']}")
        print(f"💾 Ukuran file: {summary['file_size']:,} bytes")
    else:
        print("\n❌ Konversi gagal! Periksa log untuk detail error.")

if __name__ == "__main__":
    main()
