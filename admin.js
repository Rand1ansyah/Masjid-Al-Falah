const siteData = window.MasjidAlFalahData;
const pinHashKey = `${siteData.storageKey}.adminPinHash`;
const sessionKey = `${siteData.storageKey}.adminSession`;
const authPanel = document.getElementById("authPanel");
const editorPanel = document.getElementById("editorPanel");
const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const pinLabel = document.getElementById("pinLabel");
const pinInput = document.getElementById("pinInput");
const pinConfirmField = document.getElementById("pinConfirmField");
const pinConfirmInput = document.getElementById("pinConfirm");
const authSubmit = document.getElementById("authSubmit");
const authMessage = document.getElementById("authMessage");
const adminForm = document.getElementById("adminForm");
const saveMessage = document.getElementById("saveMessage");
const highlightEditor = document.getElementById("highlightEditor");
const boardMemberEditor = document.getElementById("boardMemberEditor");
const addBoardMemberButton = document.getElementById("addBoardMemberButton");
const resetButton = document.getElementById("resetButton");
const logoutButton = document.getElementById("logoutButton");
let settingUpPin = !localStorage.getItem(pinHashKey);

function setMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("error", isError);
}

function showEditor() {
  const config = siteData.load();
  populateForm(config);
  authPanel.hidden = true;
  editorPanel.hidden = false;
}

function setupAuthForm() {
  if (settingUpPin) {
    authTitle.textContent = "Buat password admin";
    pinLabel.textContent = "Password baru (minimal 6 karakter)";
    pinInput.autocomplete = "new-password";
    pinConfirmField.hidden = false;
    authSubmit.textContent = "Buat password & masuk";
  } else {
    authTitle.textContent = "Masuk ke panel";
    pinLabel.textContent = "Password admin";
    pinInput.autocomplete = "current-password";
    pinConfirmField.hidden = true;
    authSubmit.textContent = "Masuk";
  }
}

function createField(labelText, name, value) {
  const wrapper = document.createElement("div");
  wrapper.className = "form-field";
  const label = document.createElement("label");
  label.htmlFor = name;
  label.textContent = labelText;
  const input = document.createElement("input");
  input.id = name;
  input.name = name;
  input.value = value;
  input.required = true;
  wrapper.append(label, input);
  return wrapper;
}

function createTextAreaField(labelText, name, value, memberField) {
  const wrapper = document.createElement("div");
  wrapper.className = "form-field";
  const label = document.createElement("label");
  label.htmlFor = name;
  label.textContent = labelText;
  const textarea = document.createElement("textarea");
  textarea.id = name;
  textarea.name = name;
  textarea.rows = 3;
  textarea.maxLength = 240;
  textarea.required = true;
  textarea.value = value;
  textarea.dataset.memberField = memberField;
  wrapper.append(label, textarea);
  return wrapper;
}

function readBoardMemberValues() {
  return Array.from(
    boardMemberEditor.querySelectorAll(".board-member-editor"),
    (group) =>
      Object.fromEntries(
        Array.from(group.querySelectorAll("[data-member-field]"), (field) => [
          field.dataset.memberField,
          field.value.trim(),
        ]),
      ),
  );
}

function renderBoardMembers(members) {
  boardMemberEditor.replaceChildren();
  members.forEach((member, index) => {
    const group = document.createElement("fieldset");
    group.className = "board-member-editor";
    const legend = document.createElement("legend");
    legend.textContent = `Pengurus ${index + 1}`;

    const fields = document.createElement("div");
    fields.className = "field-grid";
    const nameField = createField(
      "Nama",
      `boardMemberName${index}`,
      member.name || "",
    );
    nameField.querySelector("input").dataset.memberField = "name";
    const roleField = createField(
      "Jabatan",
      `boardMemberRole${index}`,
      member.role || "",
    );
    roleField.querySelector("input").dataset.memberField = "role";
    const photoField = createField(
      "Foto (nama file atau URL)",
      `boardMemberPhoto${index}`,
      member.photo || "",
    );
    photoField.querySelector("input").dataset.memberField = "photo";
    fields.append(nameField, roleField, photoField);

    const bioField = createTextAreaField(
      "Identitas singkat",
      `boardMemberBio${index}`,
      member.bio || "",
      "bio",
    );
    const removeButton = document.createElement("button");
    removeButton.className = "button button-remove-member";
    removeButton.type = "button";
    removeButton.textContent = "Hapus pengurus ini";
    removeButton.addEventListener("click", () => {
      const currentMembers = readBoardMemberValues();
      currentMembers.splice(index, 1);
      renderBoardMembers(currentMembers);
    });

    group.append(legend, fields, bioField, removeButton);
    boardMemberEditor.append(group);
  });
}

function navigationToLines(items) {
  const lines = [];
  items.forEach((item) => {
    const href = item.href || "#";
    lines.push(`${item.label} | ${href}`);
    if (Array.isArray(item.children)) {
      item.children.forEach((child) => {
        lines.push(`${item.label} > ${child.label} | ${child.href || "#"}`);
      });
    }
  });
  return lines.join("\n");
}

function populateForm(config) {
  document.getElementById("heroTaglineInput").value = config.hero.tagline;
  document.getElementById("heroTitleInput").value = config.hero.title;
  document.getElementById("heroSubtitleInput").value = config.hero.subtitle;
  document.getElementById("heroDescriptionInput").value =
    config.hero.description;
  document.getElementById("heroCtaTextInput").value = config.hero.ctaText;
  document.getElementById("heroCtaHrefInput").value = config.hero.ctaHref;
  document.getElementById("heroImagesInput").value =
    config.hero.images.join("\n");
  document.getElementById("videosInput").value = config.videos.join("\n");
  document.getElementById("navigationInput").value = navigationToLines(
    config.navigation,
  );

  highlightEditor.replaceChildren();
  config.highlights.forEach((highlight, index) => {
    const group = document.createElement("fieldset");
    group.className = "highlight-item";
    const legend = document.createElement("legend");
    legend.textContent = `Kartu ${index + 1}`;
    group.append(
      legend,
      createField("Judul/nilai", `highlightValue${index}`, highlight.value),
      createField("Keterangan", `highlightLabel${index}`, highlight.label),
    );
    highlightEditor.append(group);
  });
  renderBoardMembers(config.boardMembers);
}

function linesFromTextarea(value) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseNavigation(value) {
  const items = [];
  const groups = new Map();

  for (const [index, line] of linesFromTextarea(value).entries()) {
    const separator = line.indexOf("|");
    if (separator < 1 || separator === line.length - 1) {
      throw new Error(
        `Format menu baris ${index + 1} salah. Gunakan Nama menu | tautan.`,
      );
    }

    const path = line
      .slice(0, separator)
      .split(">")
      .map((part) => part.trim());
    const href = line.slice(separator + 1).trim();
    if (
      path.length > 2 ||
      path.some((part) => !part) ||
      !siteData.isSafeHref(href)
    ) {
      throw new Error(`Nama menu atau tautan pada baris ${index + 1} tidak valid.`);
    }

    if (path.length === 1) {
      let item = groups.get(path[0]);
      if (!item) {
        item = { label: path[0], href };
        groups.set(path[0], item);
        items.push(item);
      } else {
        item.href = href;
      }
      continue;
    }

    let parent = groups.get(path[0]);
    if (!parent) {
      parent = { label: path[0], href: "#", children: [] };
      groups.set(path[0], parent);
      items.push(parent);
    }
    if (!parent.children) parent.children = [];
    parent.children.push({ label: path[1], href });
  }

  if (items.length === 0) {
    throw new Error("Tambahkan minimal satu menu navigasi.");
  }
  return items;
}

function readFormConfig() {
  const formData = new FormData(adminForm);
  const heroImages = linesFromTextarea(formData.get("heroImages"));
  const videos = linesFromTextarea(formData.get("videos"));

  if (
    heroImages.length === 0 ||
    !heroImages.every(siteData.isSafeImageAddress)
  ) {
    throw new Error("Masukkan minimal satu alamat gambar yang valid.");
  }
  if (!siteData.isSafeHref(formData.get("heroCtaHref"))) {
    throw new Error("Tautan tombol beranda tidak valid.");
  }
  if (
    videos.some((video) => !siteData.getYouTubeVideoId(video)) ||
    new Set(videos).size !== videos.length
  ) {
    throw new Error("Pastikan semua tautan video YouTube valid dan tidak duplikat.");
  }

  const boardMembers = readBoardMemberValues();
  if (
    boardMembers.some(
      (member) =>
        !member.name ||
        !member.role ||
        !member.photo ||
        !member.bio ||
        !siteData.isSafeImageAddress(member.photo),
    )
  ) {
    throw new Error(
      "Lengkapi nama, jabatan, foto, dan identitas singkat setiap pengurus.",
    );
  }

  const highlights = Array.from(highlightEditor.querySelectorAll(".highlight-item"))
    .map((group, index) => ({
      value: formData.get(`highlightValue${index}`).trim(),
      label: formData.get(`highlightLabel${index}`).trim(),
    }));
  if (highlights.length !== 4 || highlights.some((item) => !item.value || !item.label)) {
    throw new Error("Lengkapi judul dan keterangan untuk keempat kartu informasi.");
  }

  const hero = {
    tagline: formData.get("heroTagline").trim(),
    title: formData.get("heroTitle").trim(),
    subtitle: formData.get("heroSubtitle").trim(),
    description: formData.get("heroDescription").trim(),
    ctaText: formData.get("heroCtaText").trim(),
    ctaHref: formData.get("heroCtaHref").trim(),
    images: heroImages,
  };
  if (Object.values(hero).some((value) => !value || Array.isArray(value) && !value.length)) {
    throw new Error("Lengkapi semua teks banner dan tombol.");
  }

  return {
    hero,
    highlights,
    boardMembers,
    videos,
    navigation: parseNavigation(formData.get("navigation")),
  };
}

addBoardMemberButton.addEventListener("click", () => {
  const members = readBoardMemberValues();
  members.push({ name: "", role: "", photo: "", bio: "" });
  renderBoardMembers(members);
});

async function hashPin(pin) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Fitur hash tidak tersedia. Buka melalui Live Server.");
  }
  const bytes = new TextEncoder().encode(pin);
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage(authMessage, "");
  authSubmit.disabled = true;
  try {
    const pin = pinInput.value;
    const enteredHash = await hashPin(pin);
    if (settingUpPin) {
      if (pin.length < 6) {
        setMessage(authMessage, "Password harus minimal 6 karakter.", true);
        return;
      }
      if (pin !== pinConfirmInput.value) {
        setMessage(authMessage, "Konfirmasi password tidak sama.", true);
        return;
      }
      localStorage.setItem(pinHashKey, enteredHash);
      settingUpPin = false;
    } else if (enteredHash !== localStorage.getItem(pinHashKey)) {
      setMessage(authMessage, "Password tidak sesuai.", true);
      return;
    }

    sessionStorage.setItem(sessionKey, "active");
    showEditor();
  } catch (error) {
    setMessage(authMessage, `Tidak dapat membuka panel: ${error.message}`, true);
  } finally {
    authSubmit.disabled = false;
  }
});

adminForm.addEventListener("submit", (event) => {
  event.preventDefault();
  setMessage(saveMessage, "");
  const submitButton = adminForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    siteData.save(readFormConfig());
    setMessage(saveMessage, "Perubahan tersimpan di browser ini.");
  } catch (error) {
    setMessage(saveMessage, `Perubahan belum tersimpan: ${error.message}`, true);
  } finally {
    submitButton.disabled = false;
  }
});

resetButton.addEventListener("click", () => {
  if (!window.confirm("Kembalikan seluruh konten ke pengaturan awal?")) return;
  siteData.reset();
  populateForm(siteData.defaults());
  setMessage(
    saveMessage,
    "Konten default dipulihkan. Tekan Simpan untuk menyimpannya kembali.",
  );
});

logoutButton.addEventListener("click", () => {
  sessionStorage.removeItem(sessionKey);
  editorPanel.hidden = true;
  authPanel.hidden = false;
  setupAuthForm();
  pinInput.value = "";
  pinConfirmInput.value = "";
  setMessage(authMessage, "");
});

setupAuthForm();
if (sessionStorage.getItem(sessionKey) === "active") {
  try {
    showEditor();
  } catch (error) {
    setMessage(authMessage, `Tidak dapat memuat pengaturan: ${error.message}`, true);
  }
}
