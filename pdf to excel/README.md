# PDF to Excel Converter

Script Python untuk mengkonversi file PDF (khusus dokumen KIB - Kartu Inventaris Barang) ke format Excel dengan parsing yang rapi dan akurat.

## 🚀 Fitur

- ✅ Konversi PDF ke Excel dengan parsing otomatis
- ✅ Parsing data KIB (Kode Barang, Nama Barang, Jumlah, Harga, dll.)
- ✅ Error handling dan validasi input
- ✅ Auto-formatting Excel dengan column width yang optimal
- ✅ Logging untuk monitoring proses
- ✅ Interface command line yang user-friendly
- ✅ Support untuk multiple PDF files

## 📋 Requirements

- Python 3.7+
- Dependencies (lihat requirements.txt)

## 🛠️ Instalasi

1. **Clone atau download project ini**

2. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

3. **Pastikan Python 3 sudah aktif:**
   ```bash
   python --version
   ```

## 📖 Cara Penggunaan

### Metode 1: Script Sederhana (Recommended)

```bash
python run_converter.py
```

Script ini akan:

- Menampilkan daftar file PDF yang ada
- Meminta Anda memilih file atau memasukkan path manual
- Menjalankan konversi otomatis
- Menawarkan untuk membuka file Excel hasil

### Metode 2: Script Utama

```bash
python pdf_to_excel_converter.py [path_to_pdf]
```

### Metode 3: Import sebagai Module

```python
from pdf_to_excel_converter import PDFToExcelConverter

converter = PDFToExcelConverter("file.pdf")
success = converter.convert()
```

## 📁 Struktur Output

File Excel yang dihasilkan akan memiliki kolom:

- **Kode Barang**: Kode inventaris (format: XX.XX.XX.XX.XXX)
- **Nama Barang**: Nama item inventaris
- **Merk/Type**: Merk atau tipe barang
- **Jumlah**: Jumlah unit
- **Harga Satuan**: Harga per unit
- **Total Harga**: Total nilai
- **Kondisi**: Kondisi barang (Baik/Rusak/Sedang)
- **Keterangan**: Informasi tambahan
- **Raw Content**: Data mentah untuk referensi

## 🔧 Konfigurasi

### Mengubah Pola Parsing

Edit fungsi `parse_kib_data()` di `pdf_to_excel_converter.py` untuk menyesuaikan dengan format PDF Anda.

### Mengubah Output Format

Edit fungsi `create_excel()` untuk mengubah format Excel output.

## 📝 Log

Script menggunakan Python logging untuk monitoring:

- INFO: Informasi proses normal
- WARNING: Peringatan (misal: tidak ada data ditemukan)
- ERROR: Error yang terjadi

## 🐛 Troubleshooting

### Error: "File PDF tidak ditemukan"

- Pastikan path file PDF benar
- Pastikan file PDF ada di direktori yang dimaksud

### Error: "Tidak ada data yang ditemukan"

- Periksa format PDF apakah sesuai dengan pola yang diharapkan
- PDF mungkin menggunakan format yang berbeda

### Error: "Gagal membuka PDF"

- Pastikan file PDF tidak corrupt
- Pastikan file PDF tidak sedang dibuka di aplikasi lain

## 📊 Contoh Output

```
=== PDF to Excel Converter ===
Khusus untuk dokumen KIB (Kartu Inventaris Barang)

🔄 Memproses file: KIB_B_PAGERAGEUNG_2025.pdf
--------------------------------------------------
2024-01-15 10:30:15 - INFO - PDF berhasil dibuka: 5 halaman
2024-01-15 10:30:15 - INFO - Mengekstrak teks dari PDF...
2024-01-15 10:30:16 - INFO - Memparsing data...
2024-01-15 10:30:16 - INFO - Ditemukan 25 item data
2024-01-15 10:30:16 - INFO - Membuat file Excel...
2024-01-15 10:30:17 - INFO - Excel berhasil dibuat: KIB_B_PAGERAGEUNG_2025_converted_20240115_103017.xlsx

✅ Konversi berhasil!
📁 File output: KIB_B_PAGERAGEUNG_2025_converted_20240115_103017.xlsx
📊 Total records: 25
💾 Ukuran file: 15,432 bytes
```

## 🤝 Kontribusi

Silakan buat issue atau pull request untuk perbaikan dan fitur tambahan.

## 📄 Lisensi

Project ini dibuat untuk keperluan internal. Silakan sesuaikan dengan kebutuhan Anda.
