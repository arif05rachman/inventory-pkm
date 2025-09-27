import fitz  # PyMuPDF
import pandas as pd
import re

# Path file PDF (ubah sesuai lokasi file Anda)
pdf_path = "KIB B PAGERAGEUNG 2025.pdf"
output_excel = "KIB_B_PAGERAGEUNG_2025.xlsx"

# Buka file PDF
doc = fitz.open(pdf_path)

# Gabungkan semua teks
all_text = "\n".join([page.get_text("text") for page in doc])

# Pola kode barang (misal: 02.01.03.04.005)
pattern = re.compile(r"(\d{2}\.\d{2}\.\d{2}\.\d{2}\.\d{3})")

# Split berdasarkan kode barang
entries = pattern.split(all_text)

records = []
for i in range(1, len(entries), 2):
    kode = entries[i].strip()
    content = entries[i+1].strip().replace("\n", " ")
    records.append((kode, content))

# Masukkan ke DataFrame
df = pd.DataFrame(records, columns=["Kode Barang", "Raw Content"])

# Simpan ke Excel
df.to_excel(output_excel, index=False)

print(f"Konversi selesai! File Excel tersimpan di: {output_excel}")
