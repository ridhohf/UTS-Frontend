// Data
let mahasiswa = [];
let aktivitas = [];
let editId = null;
let editType = null;

// Init
window.onload = function () {
  loadData();
  renderMahasiswa();
  renderAktivitas();
  updateStats();

  // Search listeners
  document.getElementById("searchMhs").oninput = (e) =>
    searchMahasiswa(e.target.value);
  document.getElementById("searchAkt").oninput = (e) =>
    searchAktivitas(e.target.value);

  // Form submissions
  document.getElementById("formMhs").onsubmit = saveMahasiswa;
  document.getElementById("formAkt").onsubmit = saveAktivitas;
};

// Load from localStorage
function loadData() {
  const mhs = localStorage.getItem("mahasiswa");
  const akt = localStorage.getItem("aktivitas");
  if (mhs) mahasiswa = JSON.parse(mhs);
  if (akt) aktivitas = JSON.parse(akt);
}

// Save to localStorage
function saveData() {
  localStorage.setItem("mahasiswa", JSON.stringify(mahasiswa));
  localStorage.setItem("aktivitas", JSON.stringify(aktivitas));
}

// Show notification
function showNotif(msg, type = "success") {
  const notif = document.getElementById("notif");
  notif.textContent = msg;
  notif.className = "notif show " + type;
  setTimeout(() => (notif.className = "notif"), 3000);
}

// Switch tab
function showTab(tab) {
  document
    .querySelectorAll(".tab")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelectorAll(".nav-btn")
    .forEach((b) => b.classList.remove("active"));
  document.getElementById(tab).classList.add("active");
  event.target.classList.add("active");
  if (tab === "statistik") updateStats();
}

// Open Modal
function openModal(type, id = null) {
  editId = id;
  editType = type;

  if (type === "mahasiswa") {
    const modal = document.getElementById("modalMhs");
    const title = document.getElementById("titleMhs");

    if (id) {
      title.textContent = "Edit Mahasiswa";
      const m = mahasiswa.find((x) => x.id === id);
      document.getElementById("nama").value = m.nama;
      document.getElementById("nim").value = m.nim;
      document.getElementById("prodi").value = m.prodi;
      document.getElementById("angkatan").value = m.angkatan;
      document.querySelector(`input[value="${m.gender}"]`).checked = true;
      document.getElementById("status").value = m.status;
    } else {
      title.textContent = "Tambah Mahasiswa";
      document.getElementById("formMhs").reset();
    }
    modal.classList.add("show");
  } else {
    const modal = document.getElementById("modalAkt");
    const title = document.getElementById("titleAkt");

    if (id) {
      title.textContent = "Edit Aktivitas";
      const a = aktivitas.find((x) => x.id === id);
      document.getElementById("nimAkt").value = a.nim;
      document.getElementById("matkul").value = a.matkul;
      document.getElementById("nilai").value = a.nilai;
      document.getElementById("statusAkt").value = a.status;
    } else {
      title.textContent = "Tambah Aktivitas";
      document.getElementById("formAkt").reset();
    }
    modal.classList.add("show");
  }
}

// Close Modal
function closeModal(id) {
  document.getElementById(id).classList.remove("show");
  editId = null;
  editType = null;
}

// Save Mahasiswa
function saveMahasiswa(e) {
  e.preventDefault();

  const nama = document.getElementById("nama").value;
  const nim = document.getElementById("nim").value;
  const prodi = document.getElementById("prodi").value;
  const angkatan = parseInt(document.getElementById("angkatan").value);
  const gender = document.querySelector('input[name="gender"]:checked').value;
  const status = document.getElementById("status").value;

  // Validasi
  if (angkatan < 2000 || angkatan > 2030) {
    showNotif("Angkatan harus 2000-2030!", "error");
    return;
  }

  const duplicate = mahasiswa.find((m) => m.nim === nim && m.id !== editId);
  if (duplicate) {
    showNotif("NIM sudah ada!", "error");
    return;
  }

  if (editId) {
    const idx = mahasiswa.findIndex((m) => m.id === editId);
    mahasiswa[idx] = { id: editId, nama, nim, prodi, angkatan, gender, status };
    showNotif("Data berhasil diubah!");
  } else {
    mahasiswa.push({
      id: Date.now(),
      nama,
      nim,
      prodi,
      angkatan,
      gender,
      status,
    });
    showNotif("Data berhasil ditambahkan!");
  }

  saveData();
  renderMahasiswa();
  updateStats();
  closeModal("modalMhs");
}

// Save Aktivitas
function saveAktivitas(e) {
  e.preventDefault();

  const nim = document.getElementById("nimAkt").value;
  const matkul = document.getElementById("matkul").value;
  const nilai = parseFloat(document.getElementById("nilai").value);
  const status = document.getElementById("statusAkt").value;

  // Validasi
  if (nilai < 0 || nilai > 100) {
    showNotif("Nilai harus 0-100!", "error");
    return;
  }

  const mhs = mahasiswa.find((m) => m.nim === nim);
  if (!mhs) {
    showNotif("NIM tidak ditemukan!", "error");
    return;
  }

  if (editId) {
    const idx = aktivitas.findIndex((a) => a.id === editId);
    aktivitas[idx] = { id: editId, nim, matkul, nilai, status };
    showNotif("Data berhasil diubah!");
  } else {
    aktivitas.push({ id: Date.now(), nim, matkul, nilai, status });
    showNotif("Data berhasil ditambahkan!");
  }

  saveData();
  renderAktivitas();
  updateStats();
  closeModal("modalAkt");
}

// Render Mahasiswa
function renderMahasiswa(data = null) {
  const tbody = document.querySelector("#tableMhs tbody");
  const list = data || mahasiswa;

  if (list.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="6" style="text-align:center">Belum ada data</td></tr>';
    return;
  }

  let html = "";
  list.forEach((m) => {
    html += `
            <tr>
                <td>${m.nama}</td>
                <td>${m.nim}</td>
                <td>${m.prodi}</td>
                <td>${m.angkatan}</td>
                <td><span class="badge badge-${m.status.toLowerCase()}">${
      m.status
    }</span></td>
                <td>
                    <button class="btn-edit" onclick="openModal('mahasiswa', ${
                      m.id
                    })">Edit</button>
                    <button class="btn-delete" onclick="deleteMahasiswa(${
                      m.id
                    })">Hapus</button>
                </td>
            </tr>
        `;
  });
  tbody.innerHTML = html;
}

// Render Aktivitas
function renderAktivitas(data = null) {
  const tbody = document.querySelector("#tableAkt tbody");
  const list = data || aktivitas;

  if (list.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="6" style="text-align:center">Belum ada data</td></tr>';
    return;
  }

  let html = "";
  list.forEach((a) => {
    const mhs = mahasiswa.find((m) => m.nim === a.nim);
    const badgeClass = a.status === "Lulus" ? "lulus" : "tidak";
    html += `
            <tr>
                <td>${a.nim}</td>
                <td>${mhs ? mhs.nama : "-"}</td>
                <td>${a.matkul}</td>
                <td>${a.nilai}</td>
                <td><span class="badge badge-${badgeClass}">${
      a.status
    }</span></td>
                <td>
                    <button class="btn-edit" onclick="openModal('aktivitas', ${
                      a.id
                    })">Edit</button>
                    <button class="btn-delete" onclick="deleteAktivitas(${
                      a.id
                    })">Hapus</button>
                </td>
            </tr>
        `;
  });
  tbody.innerHTML = html;
}

// Delete Mahasiswa
function deleteMahasiswa(id) {
  if (!confirm("Yakin hapus data ini?")) return;

  const mhs = mahasiswa.find((m) => m.id === id);
  mahasiswa = mahasiswa.filter((m) => m.id !== id);
  aktivitas = aktivitas.filter((a) => a.nim !== mhs.nim);

  saveData();
  renderMahasiswa();
  renderAktivitas();
  updateStats();
  showNotif("Data berhasil dihapus!");
}

// Delete Aktivitas
function deleteAktivitas(id) {
  if (!confirm("Yakin hapus data ini?")) return;

  aktivitas = aktivitas.filter((a) => a.id !== id);

  saveData();
  renderAktivitas();
  updateStats();
  showNotif("Data berhasil dihapus!");
}

// Search Mahasiswa
function searchMahasiswa(term) {
  const filtered = mahasiswa.filter(
    (m) =>
      m.nama.toLowerCase().includes(term.toLowerCase()) ||
      m.nim.includes(term) ||
      m.prodi.toLowerCase().includes(term.toLowerCase())
  );
  renderMahasiswa(filtered);
}

// Search Aktivitas
function searchAktivitas(term) {
  const filtered = aktivitas.filter(
    (a) =>
      a.nim.includes(term) ||
      a.matkul.toLowerCase().includes(term.toLowerCase())
  );
  renderAktivitas(filtered);
}

// Update Statistics
function updateStats() {
  document.getElementById("statTotal").textContent = mahasiswa.length;
  document.getElementById("statAktif").textContent = mahasiswa.filter(
    (m) => m.status === "Aktif"
  ).length;
  document.getElementById("statAktivitas").textContent = aktivitas.length;

  let avg = 0;
  if (aktivitas.length > 0) {
    const total = aktivitas.reduce((sum, a) => sum + a.nilai, 0);
    avg = (total / aktivitas.length).toFixed(2);
  }
  document.getElementById("statNilai").textContent = avg;
}
