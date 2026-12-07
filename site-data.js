(() => {
  const storageKey = "masjidAlFalah.siteConfig";
  const defaultConfig = {
    hero: {
      tagline: "A SANCTUARY OF FAITH & COMMUNITY",
      title: "Masjid Al-Falah GDC",
      subtitle: "Makmur Masjidnya, Sejahtera Jama'ahnya.",
      description:
        "Selamat datang di Masjid Al-Falah Grand Depok City, Rumah ibadah yang hangat, pusat pembinaan umat, dan tempat bertumbuhnya kebersamaan warga sekitar. Merajut ukhuwah, menebar keberkahan.",
      ctaText: "Eksplorasi Layanan",
      ctaHref: "#layanan",
      images: ["Alfalah3.jpg", "Alfalah4.jpeg", "Alfalah5.jpeg", "Alfalah6.jpeg"],
    },
    highlights: [
      { value: "5 Waktu", label: "JADWAL SHOLAT" },
      { value: "ZISWAF", label: "ZAKAT, INFAK, SEDEKAH & WAKAF" },
      { value: "Kajian", label: "ILMU & KEISLAMAN" },
      { value: "Struktur DKM", label: "PENGURUS MASJID AL-FALAH" },
    ],
    boardMembers: [],
    videos: [
      "https://www.youtube.com/live/mdC5nKxhJ3U?si=OCCVPlCzJ5XkAbkc",
      "https://www.youtube.com/live/XbvOr_KGABc?si=O1YCOeqdGo1zGx2d",
      "https://www.youtube.com/live/uE4X_FOAH_8?si=vRIATfVuEinw4QWn",
      "https://www.youtube.com/live/Ys0v8jdbfeY?si=-9fKEDxGS3vQ4939",
    ],
    navigation: [
      { label: "Ramadhan", href: "#" },
      { label: "Berita", href: "#" },
      { label: "Keislaman", href: "#" },
      {
        label: "Layanan",
        children: [
          {
            label: "Jadwal Sholat & Kajian",
            href: "jadwal-sholat.html",
          },
          { label: "Kunjungan Wisata Religi", href: "#" },
          { label: "Layanan Akad Nikah", href: "#" },
          {
            label: "ZISWAF",
            href: "ziswaf.html",
          },
        ],
      },
      { label: "Mimbar Jumat", href: "#" },
      { label: "Galeri", href: "#" },
      {
        label: "Tentang Kami",
        children: [
          { label: "Sejarah Masjid", href: "#" },
          { label: "Struktur Pengurus DKM", href: "struktur-dkm.html" },
          { label: "Kontak & Lokasi", href: "#" },
        ],
      },
    ],
  };

  function defaults() {
    return JSON.parse(JSON.stringify(defaultConfig));
  }

  function load(savedConfig) {
    const stored =
      savedConfig === undefined
        ? localStorage.getItem(storageKey)
        : JSON.stringify(savedConfig);
    if (!stored) return defaults();

    const saved = JSON.parse(stored);
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      throw new Error("Konfigurasi lokal situs tidak valid.");
    }

    const result = { ...defaults(), ...saved };
    if (saved.hero !== undefined && (!saved.hero || typeof saved.hero !== "object")) {
      throw new Error("Pengaturan banner lokal tidak valid.");
    }
    result.hero = { ...defaultConfig.hero, ...saved.hero };
    if (!Array.isArray(result.hero.images)) {
      throw new Error("Daftar gambar banner lokal tidak valid.");
    }
    for (const key of ["highlights", "videos", "navigation", "boardMembers"]) {
      if (saved[key] !== undefined && !Array.isArray(saved[key])) {
        throw new Error(`Pengaturan "${key}" lokal tidak valid.`);
      }
      if (!Array.isArray(result[key])) {
        throw new Error(`Pengaturan "${key}" lokal tidak valid.`);
      }
    }
    result.boardMembers.forEach((member) => {
      if (
        !member ||
        typeof member !== "object" ||
        ["name", "role", "photo", "bio"].some(
          (key) => typeof member[key] !== "string" || !member[key].trim(),
        )
      ) {
        throw new Error("Data struktur pengurus lokal tidak valid.");
      }
    });

    if (result.highlights[1]?.value === "Infak") {
      result.highlights[1] = {
        ...result.highlights[1],
        value: "ZISWAF",
        label: "ZAKAT, INFAK, SEDEKAH & WAKAF",
      };
    }
    if (
      result.highlights[3]?.value === "GDC" ||
      result.highlights[3]?.label === "KAWASAN DEPOK"
    ) {
      result.highlights[3] = {
        ...result.highlights[3],
        value: "Struktur DKM",
        label: "PENGURUS MASJID AL-FALAH",
      };
    }

    result.navigation.forEach((item) => {
      const menus = [item, ...(Array.isArray(item.children) ? item.children : [])];
      menus.forEach((menuItem) => {
        if (
          typeof menuItem.label === "string" &&
          /^(infak|zakat,?\s*infak(?:\s*&\s*sedekah)?|ziswaf)$/i.test(
            menuItem.label,
          )
        ) {
          menuItem.label = "ZISWAF";
          menuItem.href = "ziswaf.html";
        }
        if (
          typeof menuItem.label === "string" &&
          /^jadwal sholat(?:\s*&\s*kajian)?$/i.test(menuItem.label)
        ) {
          menuItem.href = "jadwal-sholat.html";
        }
        if (
          typeof menuItem.label === "string" &&
          /^struktur pengurus(?: dkm)?$/i.test(menuItem.label)
        ) {
          menuItem.href = "struktur-dkm.html";
        }
      });
    });
    return result;
  }

  async function loadPublic() {
    const config = window.MasjidAlFalahSupabase;
    if (
      !config ||
      typeof config.url !== "string" ||
      typeof config.anonKey !== "string" ||
      !config.url.trim() ||
      !config.anonKey.trim()
    ) {
      throw new Error("Konfigurasi Supabase publik belum tersedia.");
    }

    const baseUrl = new URL(config.url);
    if (baseUrl.protocol !== "https:") {
      throw new Error("URL Supabase harus menggunakan HTTPS.");
    }
    const endpoint = new URL("/rest/v1/site_settings", baseUrl);
    endpoint.searchParams.set("select", "config");
    endpoint.searchParams.set("id", "eq.masjid-al-falah");

    const response = await fetch(endpoint, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 240);
      throw new Error(
        `Supabase tidak dapat memuat pengaturan (${response.status}): ${detail}`,
      );
    }

    const rows = await response.json();
    if (!Array.isArray(rows) || rows.length !== 1 || !rows[0]?.config) {
      throw new Error("Pengaturan situs tidak ditemukan di Supabase.");
    }
    return load(rows[0].config);
  }

  async function callAdminFunction(action, password, config) {
    const supabase = window.MasjidAlFalahSupabase;
    if (
      !supabase ||
      typeof supabase.url !== "string" ||
      typeof supabase.anonKey !== "string" ||
      typeof supabase.saveFunction !== "string"
    ) {
      throw new Error("Konfigurasi Supabase belum lengkap.");
    }

    const endpoint = new URL(
      `/functions/v1/${encodeURIComponent(supabase.saveFunction)}`,
      supabase.url,
    );
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        apikey: supabase.anonKey,
        Authorization: `Bearer ${supabase.anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action, password, config }),
      cache: "no-store",
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(
        result?.error || `Supabase menolak permintaan (${response.status}).`,
      );
    }
    return result;
  }

  async function verifyAdminPassword(password) {
    const result = await callAdminFunction("verify", password);
    if (result?.authenticated !== true) {
      throw new Error("Supabase tidak mengonfirmasi akses admin.");
    }
    return true;
  }

  async function savePublic(config, password) {
    const result = await callAdminFunction("save", password, config);
    if (result?.saved !== true) {
      throw new Error("Supabase tidak mengonfirmasi penyimpanan.");
    }
    return true;
  }

  function save(config) {
    localStorage.setItem(storageKey, JSON.stringify(config));
  }

  function reset() {
    localStorage.removeItem(storageKey);
  }

  function getYouTubeVideoId(link) {
    let url;
    try {
      url = new URL(link);
    } catch {
      return null;
    }

    const host = url.hostname.replace(/^www\./, "");
    let videoId = null;
    if (host === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0];
    } else if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v");
      } else {
        const [, route, id] = url.pathname.split("/");
        if (["live", "shorts", "embed"].includes(route)) videoId = id;
      }
    }
    return videoId && /^[\w-]{11}$/.test(videoId) ? videoId : null;
  }

  function isSafeHref(href) {
    if (typeof href !== "string" || !href.trim()) return false;
    const value = href.trim();
    if (value.startsWith("#")) return true;
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    if (value.startsWith("./") || value.startsWith("../")) return true;
    if (!/^[a-z][a-z\d+.-]*:/i.test(value)) return true;

    try {
      const protocol = new URL(value, window.location.href).protocol;
      return ["http:", "https:", "mailto:"].includes(protocol);
    } catch {
      return false;
    }
  }

  function isSafeImageAddress(value) {
    if (typeof value !== "string") return false;
    const image = value.trim();
    if (!image || image.startsWith("//") || image.startsWith("#")) return false;
    if (!/^[a-z][a-z\d+.-]*:/i.test(image)) return true;

    try {
      return ["http:", "https:"].includes(
        new URL(image, window.location.href).protocol,
      );
    } catch {
      return false;
    }
  }

  window.MasjidAlFalahData = {
    storageKey,
    defaults,
    load,
    loadPublic,
    verifyAdminPassword,
    savePublic,
    save,
    reset,
    getYouTubeVideoId,
    isSafeHref,
    isSafeImageAddress,
  };
})();
