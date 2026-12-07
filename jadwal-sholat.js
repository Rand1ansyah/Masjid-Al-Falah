const scheduleDate = document.getElementById("scheduleDate");
const scheduleStatus = document.getElementById("scheduleStatus");
const prayerTimes = document.getElementById("prayerTimes");
const retrySchedule = document.getElementById("retrySchedule");

function getJakartaDate() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return {
    year: values.year,
    month: values.month,
    day: values.day,
    display: new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    }).format(new Date()),
  };
}

function setScheduleError(message) {
  prayerTimes.hidden = true;
  scheduleStatus.hidden = false;
  scheduleStatus.classList.add("error");
  scheduleStatus.textContent = message;
  retrySchedule.hidden = false;
}

async function loadPrayerSchedule() {
  const date = getJakartaDate();
  scheduleDate.textContent = date.display;
  scheduleStatus.hidden = false;
  scheduleStatus.classList.remove("error");
  scheduleStatus.textContent = "Memuat jadwal shalat…";
  retrySchedule.hidden = true;

  try {
    const url = `https://api.myquran.com/v2/sholat/jadwal/1225/${date.year}/${date.month}/${date.day}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Layanan jadwal merespons ${response.status}.`);
    }

    const result = await response.json();
    const schedule = result?.data?.jadwal;
    if (
      result?.status !== true ||
      result?.data?.id !== 1225 ||
      !schedule ||
      !["subuh", "dzuhur", "ashar", "maghrib", "isya"].every((key) =>
        /^\d{2}:\d{2}$/.test(schedule[key] || ""),
      )
    ) {
      throw new Error("Data jadwal Depok tidak lengkap atau tidak valid.");
    }

    document.getElementById("timeSubuh").textContent = schedule.subuh;
    document.getElementById("timeDzuhur").textContent = schedule.dzuhur;
    document.getElementById("timeAshar").textContent = schedule.ashar;
    document.getElementById("timeMaghrib").textContent = schedule.maghrib;
    document.getElementById("timeIsya").textContent = schedule.isya;
    scheduleStatus.hidden = true;
    prayerTimes.hidden = false;
  } catch (error) {
    console.error("Gagal memuat jadwal shalat Depok.", error);
    setScheduleError(
      "Jadwal belum dapat dimuat. Periksa koneksi internet, lalu coba lagi.",
    );
  }
}

retrySchedule.addEventListener("click", loadPrayerSchedule);
loadPrayerSchedule();
