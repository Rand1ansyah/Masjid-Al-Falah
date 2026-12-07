async function muatJadwalSholatDepok() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const tanggal = String(sekarang.getDate()).padStart(2, "0");

  // 1. Tampilkan tanggal hari ini
  const opsiTanggal = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  };

  const elTanggal = document.getElementById("tanggal-sholat");
  if (elTanggal) {
    elTanggal.textContent = sekarang.toLocaleDateString("id-ID", opsiTanggal);
  }

  function isiJamSholat(jadwal) {
    const daftarId = {
      "jadwal-subuh": jadwal.subuh,
      "jadwal-terbit": jadwal.terbit,
      "jadwal-dzuhur": jadwal.dzuhur,
      "jadwal-ashar": jadwal.ashar,
      "jadwal-maghrib": jadwal.maghrib,
      "jadwal-isya": jadwal.isya,
    };

    for (const [id, waktu] of Object.entries(daftarId)) {
      const elemen = document.getElementById(id);
      if (elemen) {
        elemen.textContent = waktu;
      }
    }
  }

  try {
    const url = `https://api.myquran.com/v2/sholat/jadwal/1225/${tahun}/${bulan}/${tanggal}`;
    const response = await fetch(url);
    const hasil = await response.json();

    if (hasil.status && hasil.data && hasil.data.jadwal) {
      isiJamSholat(hasil.data.jadwal);
    } else {
      throw new Error("Data API tidak lengkap");
    }
  } catch (error) {
    console.warn("Menggunakan jadwal cadangan Kota Depok:", error);
    isiJamSholat({
      subuh: "04:03",
      terbit: "05:25",
      dzuhur: "11:37",
      ashar: "14:58",
      maghrib: "17:49",
      isya: "19:03",
    });
  }
}

muatJadwalSholatDepok();

// --- SCRIPT SLIDER GAMBAR HALUS (CROSSFADE) ---
const daftarGambar = [
  "Alfalah3.jpg",
  "Alfalah4.jpeg",
  "Alfalah5.jpeg",
  "Alfalah6.jpeg",
];

let indeksAktif = 0;
const img1 = document.getElementById("banner-img-1");
const img2 = document.getElementById("banner-img-2");
const img3 = document.getElementById("banner-img-3");
const img4 = document.getElementById("banner-img-4");

function gantiGambarMulus() {
  // Pindah ke gambar berikutnya
  indeksAktif = (indeksAktif + 1) % daftarGambar.length;

  // Cek gambar mana yang sedang aktif saat ini
  if (img1.classList.contains("active")) {
    // Jika img1 aktif, masukkan gambar baru ke img2, lalu pindahkan efek "active" ke img2
    img2.src = daftarGambar[indeksAktif];
    img2.classList.add("active");
    img1.classList.remove("active");
  } else {
    // Jika img2 aktif, masukkan gambar baru ke img1, lalu pindahkan efek "active" ke img1
    img1.src = daftarGambar[indeksAktif];
    img1.classList.add("active");
    img2.classList.remove("active");
  }
}

// Jalankan pergantian otomatis setiap 5 detik
setInterval(gantiGambarMulus, 5000);
