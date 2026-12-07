const boardGrid = document.getElementById("boardGrid");
const boardStatus = document.getElementById("boardStatus");

function createMemberCard(member) {
  const card = document.createElement("article");
  card.className = "member-card";

  const photoFrame = document.createElement("div");
  photoFrame.className = "member-photo-frame";
  const image = document.createElement("img");
  image.className = "member-photo";
  image.src = member.photo;
  image.alt = `Foto ${member.name}`;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.remove();
    const placeholder = document.createElement("span");
    placeholder.className = "photo-placeholder";
    placeholder.setAttribute("aria-label", "Foto tidak tersedia");
    placeholder.textContent = member.name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();
    photoFrame.append(placeholder);
  });
  photoFrame.append(image);

  const role = document.createElement("p");
  role.className = "member-role";
  role.textContent = member.role;
  const name = document.createElement("h2");
  name.className = "member-name";
  name.textContent = member.name;
  const bio = document.createElement("p");
  bio.className = "member-bio";
  bio.textContent = member.bio;

  card.append(photoFrame, role, name, bio);
  return card;
}

async function loadBoardMembers() {
  try {
    const data = await window.MasjidAlFalahData.loadPublic();
    if (data.boardMembers.length === 0) {
      boardStatus.textContent = "";
      boardStatus.append(
        "Informasi pengurus belum ditambahkan. Silakan atur melalui ",
      );
      const adminLink = document.createElement("a");
      adminLink.href = "admin.html";
      adminLink.textContent = "menu Admin";
      boardStatus.append(adminLink, ".");
    } else {
      data.boardMembers.forEach((member) => {
        if (!window.MasjidAlFalahData.isSafeImageAddress(member.photo)) {
          throw new Error("Alamat foto pengurus tidak valid.");
        }
        boardGrid.append(createMemberCard(member));
      });
      boardGrid.hidden = false;
      boardStatus.hidden = true;
    }
  } catch (error) {
    console.error("Gagal memuat struktur DKM Al-Falah.", error);
    boardStatus.classList.add("error");
    boardStatus.textContent =
      "Informasi pengurus belum dapat dimuat. Periksa koneksi atau pengaturan Supabase.";
  }
}

loadBoardMembers();
