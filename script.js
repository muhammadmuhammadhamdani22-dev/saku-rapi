// 1. Ambil elemen-elemen HTML berdasarkan ID
const formTransaksi = document.getElementById('form-transaksi');
const inputTanggal = document.getElementById('tanggal');
const inputTipe = document.getElementById('tipe');
const inputKategori = document.getElementById('kategori');
const inputNominal = document.getElementById('nominal');
const inputCatatan = document.getElementById('catatan');
const filterBulan = document.getElementById('filter-bulan');

const elTotalSaldo = document.getElementById('total-saldo');
const elTotalPemasukan = document.getElementById('total-pemasukan');
const elTotalPengeluaran = document.getElementById('total-pengeluaran');
const tabelTransaksi = document.getElementById('tabel-transaksi');
const btnExport = document.getElementById('btn-export');
const btnBackupJson = document.getElementById('btn-backup-json');
const btnRestoreJson = document.getElementById('btn-restore-json');
const inputRestoreJson = document.getElementById('input-restore-json');
const chartEmpty = document.getElementById('chart-empty');
const canvasGrafik = document.getElementById('grafik-kategori');

// 2. Key untuk localStorage & variabel penyimpan data
const STORAGE_KEY = 'sakuRapi_transaksi';
let daftarTransaksi = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let chartInstance = null;

// 3. Set tanggal hari ini & bulan aktif secara default saat web dibuka
const hariIni = new Date();
const yyyy = hariIni.getFullYear();
const mm = String(hariIni.getMonth() + 1).padStart(2, '0');
const dd = String(hariIni.getDate()).padStart(2, '0');

inputTanggal.value = `${yyyy}-${mm}-${dd}`;
filterBulan.value = `${yyyy}-${mm}`;

// 4. Fungsi helper format Rupiah
function formatRupiah(angka) {
  return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

// 5. Simpan data ke localStorage browser
function simpanKeStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(daftarTransaksi));
}

// 6. Ambil transaksi sesuai bulan yang dipilih di filter
function getTransaksiBulanIni() {
  const bulanDipilih = filterBulan.value; // Format: "YYYY-MM"
  return daftarTransaksi
    .filter(item => item.tanggal.startsWith(bulanDipilih))
    .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
}

// 7. Fungsi utama untuk memperbarui seluruh tampilan (UI)
function renderUI() {
  const dataBulan = getTransaksiBulanIni();

  // Hitung total pemasukan, pengeluaran, dan saldo
  let totalMasuk = 0;
  let totalKeluar = 0;
  const rekapKategori = {};

  dataBulan.forEach(item => {
    if (item.tipe === 'pemasukan') {
      totalMasuk += item.nominal;
    } else {
      totalKeluar += item.nominal;
      // Kelompokkan nominal pengeluaran per kategori untuk grafik
      rekapKategori[item.kategori] = (rekapKategori[item.kategori] || 0) + item.nominal;
    }
  });

  const saldo = totalMasuk - totalKeluar;

  elTotalPemasukan.textContent = formatRupiah(totalMasuk);
  elTotalPengeluaran.textContent = formatRupiah(totalKeluar);
  elTotalSaldo.textContent = formatRupiah(saldo);

  // Render baris tabel
  tabelTransaksi.innerHTML = '';
  if (dataBulan.length === 0) {
    tabelTransaksi.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; color:#9ca3af;">
          Belum ada transaksi di bulan ini.
        </td>
      </tr>
    `;
  } else {
    dataBulan.forEach(item => {
      const baris = document.createElement('tr');
      const kelasTipe = item.tipe === 'pemasukan' ? 'badge-masuk' : 'badge-keluar';
      const tanda = item.tipe === 'pemasukan' ? '+' : '-';

      baris.innerHTML = `
        <td>${item.tanggal}</td>
        <td>${item.kategori}</td>
        <td>${item.catatan || '-'}</td>
        <td class="${kelasTipe}">${item.tipe === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran'}</td>
        <td class="${kelasTipe}">${tanda} ${formatRupiah(item.nominal)}</td>
        <td>
          <button class="btn-delete" onclick="hapusTransaksi(${item.id})">Hapus</button>
        </td>
      `;
      tabelTransaksi.appendChild(baris);
    });
  }

  // Perbarui Grafik Donat
  renderGrafik(rekapKategori);
}

// 8. Fungsi menggambar/memperbarui grafik Chart.js
function renderGrafik(rekapKategori) {
  const labels = Object.keys(rekapKategori);
  const values = Object.values(rekapKategori);

  // Hancurkan grafik lama agar tidak bertumpuk saat data diperbarui
  if (chartInstance) {
    chartInstance.destroy();
  }

  if (labels.length === 0) {
    canvasGrafik.style.display = 'none';
    chartEmpty.style.display = 'block';
    return;
  }

  canvasGrafik.style.display = 'block';
  chartEmpty.style.display = 'none';

  chartInstance = new Chart(canvasGrafik, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: values,
        backgroundColor: [
          '#2563eb', '#dc2626', '#16a34a', '#f59e0b',
          '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'
        ]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  });
}

// 9. Event saat form disubmit (Tambah Transaksi)
formTransaksi.addEventListener('submit', function(event) {
  event.preventDefault(); // Mencegah halaman reload

  const transaksiBaru = {
    id: Date.now(), // ID unik sederhana dari waktu saat ini
    tanggal: inputTanggal.value,
    tipe: inputTipe.value,
    kategori: inputKategori.value,
    nominal: Number(inputNominal.value),
    catatan: inputCatatan.value.trim()
  };

  daftarTransaksi.push(transaksiBaru);
  simpanKeStorage();

  // Reset input nominal & catatan saja agar input berikutnya cepat
  inputNominal.value = '';
  inputCatatan.value = '';

  // Pastikan filter bulan mengikuti bulan transaksi yang baru diinput
  filterBulan.value = transaksiBaru.tanggal.slice(0, 7);
  renderUI();
});

// 10. Fungsi hapus transaksi
function hapusTransaksi(id) {
  const konfirmasi = confirm('Yakin ingin menghapus transaksi ini?');
  if (!konfirmasi) return;

  daftarTransaksi = daftarTransaksi.filter(item => item.id !== id);
  simpanKeStorage();
  renderUI();
}

// 11. Event saat user mengganti filter bulan
filterBulan.addEventListener('change', renderUI);

// 12. Fitur Export ke file CSV
btnExport.addEventListener('click', function() {
  const dataBulan = getTransaksiBulanIni();
  if (dataBulan.length === 0) {
    alert('Tidak ada data transaksi di bulan ini untuk diekspor.');
    return;
  }

  let csvContent = 'Tanggal,Jenis,Kategori,Nominal,Catatan\n';
  dataBulan.forEach(item => {
    const catatanAman = `"${(item.catatan || '').replace(/"/g, '""')}"`;
    csvContent += `${item.tanggal},${item.tipe},${item.kategori},${item.nominal},${catatanAman}\n`;
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rekap-keuangan-${filterBulan.value}.csv`;
  link.click();
  URL.revokeObjectURL(url);
});

// 13. Jalankan render pertama kali saat halaman selesai dimuat
renderUI();

// 14. Fitur Backup (Export semua data ke JSON)
btnBackupJson.addEventListener('click', function() {
  if (daftarTransaksi.length === 0) {
    alert('Belum ada data transaksi untuk di-backup.');
    return;
  }

  const dataJson = JSON.stringify(daftarTransaksi, null, 2);
  const blob = new Blob([dataJson], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const tanggalBackup = `${yyyy}-${mm}-${dd}`;

  link.href = url;
  link.download = `backup-sakurapi-${tanggalBackup}.json`;
  link.click();
  URL.revokeObjectURL(url);
});

// 15. Fitur Restore (Import data dari file JSON)
btnRestoreJson.addEventListener('click', function() {
  inputRestoreJson.click();
});

inputRestoreJson.addEventListener('change', function(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const dataImport = JSON.parse(e.target.result);

      if (!Array.isArray(dataImport)) {
        throw new Error('Format bukan array transaksi.');
      }

      // Validasi dasar struktur setiap transaksi
      const valid = dataImport.every(item =>
        item &&
        typeof item.id !== 'undefined' &&
        typeof item.tanggal === 'string' &&
        (item.tipe === 'pemasukan' || item.tipe === 'pengeluaran') &&
        typeof item.kategori === 'string' &&
        typeof item.nominal === 'number'
      );

      if (!valid) {
        throw new Error('Struktur data di dalam file JSON tidak sesuai.');
      }

      const konfirmasi = confirm(
        `Ditemukan ${dataImport.length} transaksi di file backup.\n\n` +
        `Klik OK untuk mengganti data saat ini dengan data backup.`
      );

      if (konfirmasi) {
        daftarTransaksi = dataImport;
        simpanKeStorage();
        renderUI();
        alert('Data berhasil di-restore!');
      }
    } catch (error) {
      alert('Gagal membaca file backup JSON: ' + error.message);
    } finally {
      // Reset nilai input file agar file yang sama bisa dipilih lagi lain waktu
      inputRestoreJson.value = '';
    }
  };

  reader.readAsText(file);
});