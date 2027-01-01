# 💰 SakuRapi — Pengatur Keuangan Harian

**SakuRapi** adalah aplikasi web pencatat keuangan harian sederhana yang dirancang untuk memantau pemasukan dan pengeluaran secara otomatis, memisahkan kebutuhan pokok dan gaya hidup, serta menyajikan rekap bulanan lengkap dengan grafik interaktif.

🔗 **Live Demo:** [Buka Aplikasi SakuRapi](https://muhammadmuhammadhamdani22-dev.github.io/saku-rapi/)

---

## ✨ Fitur Utama

- **Pencatatan Harian Praktis:** Catat pemasukan dan pengeluaran lengkap dengan tanggal, nominal, kategori, dan catatan.
- **Pemisahan Kategori Relatable:** Mengelompokkan transaksi ke dalam **Kebutuhan Pokok** (Makan & Minum, Transportasi, Tagihan/Kuota, Pakaian), **Gaya Hidup & Lainnya** (Jajan/Kopi, Hiburan, Lain-lain), serta **Pemasukan**.
- **Rekap Otomatis Bulanan:** Cukup pilih bulan dan tahun untuk langsung melihat total saldo, total pemasukan, total pengeluaran, dan riwayat transaksi di bulan tersebut.
- **Grafik Interaktif:** Visualisasi persentase pengeluaran per kategori menggunakan grafik donat (Chart.js).
- **Privasi Terjaga (`localStorage`):** Seluruh data tersimpan secara lokal di browser masing-masing perangkat—tidak ada database terpusat, sehingga catatan antar pengguna tetap terpisah dan aman.
- **Export CSV:** Unduh rekap transaksi bulanan dalam format `.csv` untuk dibuka di Microsoft Excel atau Google Sheets.
- **Backup & Restore JSON:** Simpan cadangan seluruh data dalam format `.json` dan pulihkan kembali kapan saja saat berpindah perangkat.

---

## 🛠️ Teknologi yang Digunakan

- **HTML5** — Struktur halaman
- **CSS3** — Tata letak responsif (Flexbox & CSS Grid)
- **JavaScript (Vanilla)** — Logika aplikasi, manipulasi DOM, dan `localStorage`
- **Chart.js** — Visualisasi grafik pengeluaran

---

## 📂 Struktur File

```text
saku-rapi/
├── index.html      # Kerangka utama halaman web
├── style.css       # Desain, warna, dan layout responsif
├── script.js       # Logika pencatatan, filter, grafik, export/backup
└── README.md       # Dokumentasi proyek