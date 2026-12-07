const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const navbarWrapper = document.getElementById("navbarWrapper");
const videoTrack = document.getElementById("videoTrack");
const videosPrevious = document.getElementById("videosPrevious");
const videosNext = document.getElementById("videosNext");
const siteData = window.MasjidAlFalahData;
let siteConfig = siteData.defaults();

function renderNavigation(items) {
  navLinks.replaceChildren();

  const homeItem = document.createElement("li");
  homeItem.className = "nav-home-item";
  const homeLink = document.createElement("a");
  homeLink.href = "index.html";
  homeLink.textContent = "Beranda";
  homeItem.append(homeLink);
  navLinks.append(homeItem);

  items.forEach((item) => {
    if (!item || typeof item.label !== "string") return;
    const listItem = document.createElement("li");
    const link = document.createElement("a");
    link.textContent = item.label;
    setNavigationHref(link, item.href);

    if (Array.isArray(item.children) && item.children.length > 0) {
      listItem.className = "dropdown";
      link.className = "dropdown-toggle";
      link.href = "#";
      link.textContent += " ▾";

      const submenu = document.createElement("ul");
      submenu.className = "dropdown-menu";
      item.children.forEach((child) => {
        if (!child || typeof child.label !== "string") return;
        const childItem = document.createElement("li");
        const childLink = document.createElement("a");
        childLink.textContent = child.label;
        setNavigationHref(childLink, child.href);
        childItem.append(childLink);
        submenu.append(childItem);
      });
      listItem.append(link, submenu);
    } else {
      listItem.append(link);
    }

    navLinks.append(listItem);
  });

  const adminItem = document.createElement("li");
  adminItem.className = "admin-nav-item";
  const adminLink = document.createElement("a");
  adminLink.href = "admin.html";
  adminLink.textContent = "Admin";
  adminItem.append(adminLink);
  navLinks.append(adminItem);
}

function setNavigationHref(link, href) {
  const safeHref = siteData.isSafeHref(href) ? href : "#";
  link.href = safeHref;

  if (/^https?:\/\//i.test(safeHref)) {
    const destination = new URL(safeHref, window.location.href);
    if (destination.origin !== window.location.origin) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  }
}

function applySiteConfig() {
  const { hero, highlights } = siteConfig;
  document.getElementById("heroTagline").textContent = hero.tagline;
  document.getElementById("heroTitle").textContent = hero.title;
  document.getElementById("heroSubtitle").textContent = hero.subtitle;
  document.getElementById("heroDescription").textContent = hero.description;
  document.getElementById("heroCtaText").textContent = hero.ctaText;

  const heroCta = document.getElementById("heroCta");
  heroCta.href = siteData.isSafeHref(hero.ctaHref) ? hero.ctaHref : "#";

  const heroImages = hero.images.filter(
    (image) => typeof image === "string" && image.trim(),
  );
  if (heroImages.length > 0) {
    document.getElementById("hero-banner-1").src = heroImages[0];
    document.getElementById("hero-banner-2").src =
      heroImages[1] || heroImages[0];
  }

  document.querySelectorAll(".highlight-card").forEach((card, index) => {
    const highlight = highlights[index];
    if (!highlight) return;
    card.querySelector("[data-highlight-value]").textContent = highlight.value;
    card.querySelector("[data-highlight-label]").textContent = highlight.label;
  });

  renderNavigation(siteConfig.navigation);
  startHeroSlideshow();
  renderVideos();
}

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

navLinks.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const toggle = event.target.closest(".dropdown-toggle");
  if (!toggle || !navLinks.contains(toggle)) return;
  event.preventDefault();
  toggle.parentElement.classList.toggle("active");
});

window.addEventListener("scroll", () => {
  navbarWrapper.style.top = window.scrollY > 40 ? "12px" : "24px";
});

let daftarGambarHero = [];
let indeksAktifHero = 0;
const heroImg1 = document.getElementById("hero-banner-1");
const heroImg2 = document.getElementById("hero-banner-2");

function gantiGambarHeroMulus() {
  if (!heroImg1 || !heroImg2 || daftarGambarHero.length < 2) return;

  indeksAktifHero = (indeksAktifHero + 1) % daftarGambarHero.length;
  if (heroImg1.classList.contains("active")) {
    heroImg2.src = daftarGambarHero[indeksAktifHero];
    heroImg2.classList.add("active");
    heroImg1.classList.remove("active");
  } else {
    heroImg1.src = daftarGambarHero[indeksAktifHero];
    heroImg1.classList.add("active");
    heroImg2.classList.remove("active");
  }
}

function startHeroSlideshow() {
  daftarGambarHero = siteConfig.hero.images.filter(
    (image) => typeof image === "string" && image.trim(),
  );
  indeksAktifHero = 0;
  if (daftarGambarHero.length > 1) {
    setInterval(gantiGambarHeroMulus, 5000);
  }
}

const btnDonasi = document.getElementById("btnDonasi");
const donasiModal = document.getElementById("donasiModal");
const btnTutupDonasi = document.getElementById("btnTutupDonasi");
const closeDonasiX = document.getElementById("closeDonasiX");

function bukaModalDonasi(event) {
  if (event) event.preventDefault();
  if (!donasiModal) return;
  donasiModal.classList.add("show");
  donasiModal.setAttribute("aria-hidden", "false");
}

function tutupModalDonasi() {
  if (!donasiModal) return;
  donasiModal.classList.remove("show");
  donasiModal.setAttribute("aria-hidden", "true");
}

if (btnDonasi) btnDonasi.addEventListener("click", bukaModalDonasi);
if (btnTutupDonasi) btnTutupDonasi.addEventListener("click", tutupModalDonasi);
if (closeDonasiX) closeDonasiX.addEventListener("click", tutupModalDonasi);
if (donasiModal) {
  donasiModal.addEventListener("click", (event) => {
    if (event.target === donasiModal) tutupModalDonasi();
  });
}

function buatKartuVideo(tautan, indeks) {
  const videoId = siteData.getYouTubeVideoId(tautan);
  if (!videoId) {
    const pesanError = document.createElement("p");
    pesanError.className = "video-error";
    pesanError.textContent = `Tautan video ke-${indeks + 1} tidak valid.`;
    videoTrack.append(pesanError);
    return;
  }

  const card = document.createElement("article");
  card.className = "video-card";
  const thumbnail = document.createElement("button");
  thumbnail.className = "video-thumbnail";
  thumbnail.type = "button";
  thumbnail.setAttribute(
    "aria-label",
    `Putar video terbaru Masjid Al-Falah ${indeks + 1}`,
  );

  const gambar = document.createElement("img");
  gambar.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  gambar.alt = "";
  gambar.loading = "lazy";

  const ikonPutar = document.createElement("span");
  ikonPutar.className = "video-play";
  ikonPutar.setAttribute("aria-hidden", "true");
  ikonPutar.textContent = "▶";

  thumbnail.append(gambar, ikonPutar);
  thumbnail.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    iframe.title = `Video terbaru Masjid Al-Falah ${indeks + 1}`;
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    thumbnail.replaceWith(iframe);
  });

  const tautanYouTube = document.createElement("a");
  tautanYouTube.className = "video-link";
  tautanYouTube.href = tautan;
  tautanYouTube.target = "_blank";
  tautanYouTube.rel = "noopener noreferrer";
  tautanYouTube.textContent = "Tonton di YouTube";
  card.append(thumbnail, tautanYouTube);
  videoTrack.append(card);
}

function renderVideos() {
  if (!videoTrack) return;
  videoTrack.replaceChildren();
  if (siteConfig.videos.length === 0) {
    videoTrack.textContent = "Belum ada video untuk ditampilkan.";
  } else {
    siteConfig.videos.forEach(buatKartuVideo);
  }
}

async function loadPublicSite() {
  try {
    siteConfig = await siteData.loadPublic();
  } catch (error) {
    console.error("Gagal memuat pengaturan publik dari Supabase.", error);
    const notice = document.createElement("p");
    notice.className = "site-data-warning";
    notice.setAttribute("role", "status");
    notice.textContent =
      "Data situs dari Supabase belum dapat dimuat. Untuk sementara ditampilkan pengaturan bawaan.";
    document.body.prepend(notice);
  }
  applySiteConfig();
}

if (videoTrack && videosPrevious && videosNext) {
  const scrollVideos = (direction) => {
    const videoCard = videoTrack.querySelector(".video-card");
    if (!videoCard) return;

    const gap = Number.parseFloat(getComputedStyle(videoTrack).columnGap) || 0;
    const distance = videoCard.getBoundingClientRect().width + gap;
    videoTrack.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  videosPrevious.addEventListener("click", () => scrollVideos(-1));
  videosNext.addEventListener("click", () => scrollVideos(1));
}

loadPublicSite();
