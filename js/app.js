const STORAGE_KEY = "lms_easy_deploy_db_v1";
const SESSION_KEY = "lms_easy_deploy_session_v1";
const THEME_KEY = "lms_easy_deploy_theme";

function defaultSeedData() {
  const now = new Date().toISOString();
  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString();
  return {
    users: [
      {
        userId: "ADMIN01",
        name: "Library Admin",
        contact: "9876543210",
        password: "admin123",
        role: "admin",
      },
      {
        userId: "STU01",
        name: "Demo Student",
        contact: "9123456780",
        password: "student123",
        role: "student",
      },
    ],
    books: [
      {
        bookId: "BK101",
        category: "Computer Science",
        name: "Introduction to Algorithms (CLRS)",
        author: "Thomas H. Cormen",
        copies: 6,
      },
      {
        bookId: "BK102",
        category: "Databases",
        name: "Database System Concepts",
        author: "Abraham Silberschatz",
        copies: 4,
      },
      {
        bookId: "BK103",
        category: "Software Engineering",
        name: "Clean Code",
        author: "Robert C. Martin",
        copies: 5,
      },
      {
        bookId: "BK104",
        category: "Networks",
        name: "Computer Networking: A Top-Down Approach",
        author: "James F. Kurose",
        copies: 3,
      },
      {
        bookId: "BK105",
        category: "Machine Learning",
        name: "Hands-On Machine Learning",
        author: "Aurelien Geron",
        copies: 4,
      },
    ],
    staff: [
      {
        staffId: "STF101",
        name: "Dr. Meera Sharma",
        contact: "9811223344",
        role: "Head Librarian",
      },
      {
        staffId: "STF102",
        name: "Rajesh Verma",
        contact: "9822334455",
        role: "Assistant Librarian",
      },
      {
        staffId: "STF103",
        name: "Ananya Gupta",
        contact: "9833445566",
        role: "Catalog Specialist",
      },
    ],
    issues: [
      {
        id: "ISS1001",
        bookId: "BK103",
        bookName: "Clean Code",
        borrowerId: "STU01",
        borrowerName: "Demo Student",
        issuedAt: now,
        dueDate: nextWeek,
        status: "issued",
      },
    ],
  };
}

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = defaultSeedData();
      saveDB(seed);
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    const seed = defaultSeedData();
    saveDB(seed);
    return seed;
  }
}

function saveDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function getCurrentUser() {
  const uid = localStorage.getItem(SESSION_KEY);
  if (!uid) return null;
  const db = loadDB();
  return db.users.find((u) => u.userId === uid) || null;
}

function escapeHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(message, isError = false) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.className = isError ? "toast error" : "toast";
  el.hidden = false;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 3000);
}

// Theme Handling
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || "light";
  document.documentElement.setAttribute("data-theme", saved);
  const btn = document.getElementById("theme-toggle");
  const sync = () => {
    const cur = document.documentElement.getAttribute("data-theme");
    btn.textContent = cur === "dark" ? "Light Mode" : "Dark Mode";
  };
  sync();
  btn.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    sync();
  });
}

// Auth
function attemptLogin(userId, password) {
  const db = loadDB();
  const normalized = userId.trim().toLowerCase();
  const user = db.users.find(
    (u) => u.userId.toLowerCase() === normalized && u.password === password
  );
  const errEl = document.getElementById("login-error");
  if (!user) {
    errEl.textContent = "Invalid User ID or password.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;
  localStorage.setItem(SESSION_KEY, user.userId);
  renderApp();
  showToast(`Welcome, ${user.name}`);
}

function quickLogin(userId, password) {
  document.getElementById("login-userid").value = userId;
  document.getElementById("login-password").value = password;
  attemptLogin(userId, password);
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  renderApp();
  showToast("Logged out");
}

// Tabs
function switchTab(tabName) {
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.hidden = panel.id !== `tab-${tabName}`;
  });
}

// Render App Shell
function renderApp() {
  const user = getCurrentUser();
  const loginView = document.getElementById("login-view");
  const appView = document.getElementById("app-view");

  if (!user) {
    loginView.hidden = false;
    appView.hidden = true;
    return;
  }

  loginView.hidden = true;
  appView.hidden = false;

  const isAdmin = user.role === "admin";
  document.getElementById("user-role-pill").textContent = user.role;
  document.getElementById("user-greeting").textContent = `${user.name} (${user.userId})`;
  document.getElementById("btn-edit-admin").hidden = !isAdmin;

  document.querySelectorAll(".admin-only").forEach((el) => {
    el.hidden = !isAdmin;
  });

  const booksGrid = document.querySelector("#tab-books .grid-books");
  booksGrid.classList.toggle("full-width", !isAdmin);

  switchTab("books");
  renderAll();
}

function renderAll() {
  renderStats();
  populateCategoryFilter();
  renderBooks();
  renderIssues();
  renderStaff();
}

function renderStats() {
  const db = loadDB();
  const totalCopies = db.books.reduce((sum, b) => sum + Number(b.copies || 0), 0);
  const activeIssues = db.issues.filter((i) => i.status === "issued").length;
  document.getElementById("stat-titles").textContent = db.books.length;
  document.getElementById("stat-copies").textContent = totalCopies;
  document.getElementById("stat-issues").textContent = activeIssues;
  document.getElementById("stat-staff").textContent = db.staff.length;
}

function populateCategoryFilter() {
  const db = loadDB();
  const select = document.getElementById("book-category-filter");
  const current = select.value || "all";
  const cats = [...new Set(db.books.map((b) => b.category))].sort();
  select.innerHTML =
    '<option value="all">All Categories</option>' +
    cats.map((c) => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  if (cats.includes(current)) select.value = current;
}

// Books CRUD
function renderBooks() {
  const db = loadDB();
  const user = getCurrentUser();
  const isAdmin = user?.role === "admin";
  const q = document.getElementById("book-search").value.trim().toLowerCase();
  const cat = document.getElementById("book-category-filter").value;

  const filtered = db.books.filter((b) => {
    const matchCat = cat === "all" || b.category === cat;
    const matchQ =
      !q ||
      b.bookId.toLowerCase().includes(q) ||
      b.name.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  document.getElementById("books-count").textContent = `${filtered.length} book${filtered.length === 1 ? "" : "s"}`;
  const tbody = document.getElementById("books-tbody");

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">No books match your search.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (b) => `
      <tr>
        <td><code>${escapeHTML(b.bookId)}</code></td>
        <td>
          <div class="cell-title">${escapeHTML(b.name)}</div>
          <div class="muted small">${escapeHTML(b.author)}</div>
        </td>
        <td><span class="badge badge-cat">${escapeHTML(b.category)}</span></td>
        <td><span class="badge ${b.copies > 0 ? "badge-ok" : "badge-out"}">${b.copies}</span></td>
        <td class="action-cell">
          <button class="btn btn-primary btn-sm" ${b.copies <= 0 ? "disabled" : ""} onclick="issueBook('${escapeHTML(b.bookId)}')">Issue</button>
          ${
            isAdmin
              ? `<button class="btn btn-outline btn-sm" onclick="startEditBook('${escapeHTML(b.bookId)}')">Edit</button>
                 <button class="btn btn-danger btn-sm" onclick="deleteBook('${escapeHTML(b.bookId)}')">Delete</button>`
              : ""
          }
        </td>
      </tr>`
    )
    .join("");
}

function startEditBook(bookId) {
  const db = loadDB();
  const book = db.books.find((b) => b.bookId === bookId);
  if (!book) return;
  document.getElementById("book-edit-key").value = book.bookId;
  document.getElementById("book-id").value = book.bookId;
  document.getElementById("book-category").value = book.category;
  document.getElementById("book-name").value = book.name;
  document.getElementById("book-author").value = book.author;
  document.getElementById("book-copies").value = book.copies;
  document.getElementById("book-form-title").textContent = `Edit Book (${book.bookId})`;
  document.getElementById("book-submit-btn").textContent = "Update Book";
  document.getElementById("book-cancel-btn").hidden = false;
}

function resetBookForm() {
  document.getElementById("book-form").reset();
  document.getElementById("book-edit-key").value = "";
  document.getElementById("book-copies").value = 1;
  document.getElementById("book-form-title").textContent = "Add Books";
  document.getElementById("book-submit-btn").textContent = "Add Book";
  document.getElementById("book-cancel-btn").hidden = true;
}

function deleteBook(bookIdOrName) {
  const db = loadDB();
  const needle = bookIdOrName.trim().toLowerCase();
  const idx = db.books.findIndex(
    (b) => b.bookId.toLowerCase() === needle || b.name.toLowerCase() === needle
  );
  if (idx === -1) {
    showToast("No such book found in inventory.", true);
    return false;
  }
  const [removed] = db.books.splice(idx, 1);
  saveDB(db);
  renderAll();
  showToast(`Removed "${removed.name}"`);
  return true;
}

// Issue & Return
function issueBook(bookId) {
  const user = getCurrentUser();
  const db = loadDB();
  const book = db.books.find((b) => b.bookId === bookId);
  if (!book || book.copies <= 0) {
    showToast("No available copies left.", true);
    return;
  }
  if (
    user.role !== "admin" &&
    db.issues.some(
      (i) => i.bookId === bookId && i.borrowerId === user.userId && i.status === "issued"
    )
  ) {
    showToast("You already have an active copy of this book.", true);
    return;
  }

  book.copies -= 1;
  const now = new Date();
  const due = new Date(now.getTime() + 7 * 86400000);
  db.issues.unshift({
    id: `ISS${Date.now().toString().slice(-5)}`,
    bookId: book.bookId,
    bookName: book.name,
    borrowerId: user.userId,
    borrowerName: user.name,
    issuedAt: now.toISOString(),
    dueDate: due.toISOString(),
    status: "issued",
  });
  saveDB(db);
  renderAll();
  showToast(`Issued "${book.name}"`);
}

function returnBook(issueId) {
  const db = loadDB();
  const rec = db.issues.find((i) => i.id === issueId);
  if (!rec || rec.status === "returned") return;
  rec.status = "returned";
  rec.returnedAt = new Date().toISOString();
  const book = db.books.find((b) => b.bookId === rec.bookId);
  if (book) book.copies += 1;
  saveDB(db);
  renderAll();
  showToast(`Returned "${rec.bookName}"`);
}

function renderIssues() {
  const user = getCurrentUser();
  const db = loadDB();
  const rows =
    user?.role === "admin"
      ? db.issues
      : db.issues.filter((i) => i.borrowerId === user?.userId);

  document.getElementById("issues-count").textContent = `${rows.length} record${rows.length === 1 ? "" : "s"}`;
  const tbody = document.getElementById("issues-tbody");
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-cell">No books issued yet. Click "Issue" on any book.</td></tr>';
    return;
  }

  tbody.innerHTML = rows
    .map(
      (i) => `
      <tr>
        <td><code>${escapeHTML(i.bookId)}</code></td>
        <td class="cell-title">${escapeHTML(i.bookName)}</td>
        <td>${escapeHTML(i.borrowerName)} (${escapeHTML(i.borrowerId)})</td>
        <td>${new Date(i.dueDate).toLocaleDateString()}</td>
        <td><span class="badge ${i.status === "returned" ? "badge-ok" : "badge-cat"}">${escapeHTML(i.status)}</span></td>
        <td>
          ${
            i.status === "issued"
              ? `<button class="btn btn-primary btn-sm" onclick="returnBook('${escapeHTML(i.id)}')">Mark Returned</button>`
              : '<span class="muted small">Completed</span>'
          }
        </td>
      </tr>`
    )
    .join("");
}

// Staff CRUD
function renderStaff() {
  const db = loadDB();
  const q = document.getElementById("staff-search").value.trim().toLowerCase();
  const filtered = db.staff.filter(
    (s) =>
      !q ||
      s.staffId.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.contact.toLowerCase().includes(q) ||
      (s.role || "").toLowerCase().includes(q)
  );

  document.getElementById("staff-count").textContent = `${filtered.length} member${filtered.length === 1 ? "" : "s"}`;
  const tbody = document.getElementById("staff-tbody");
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">No staff members found.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (s) => `
      <tr>
        <td><code>${escapeHTML(s.staffId)}</code></td>
        <td class="cell-title">${escapeHTML(s.name)}</td>
        <td>${escapeHTML(s.contact)}</td>
        <td>${escapeHTML(s.role || "Librarian")}</td>
        <td class="action-cell">
          <button class="btn btn-outline btn-sm" onclick="startEditStaff('${escapeHTML(s.staffId)}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteStaff('${escapeHTML(s.staffId)}')">Delete</button>
        </td>
      </tr>`
    )
    .join("");
}

function startEditStaff(staffId) {
  const db = loadDB();
  const s = db.staff.find((m) => m.staffId === staffId);
  if (!s) return;
  document.getElementById("staff-edit-key").value = s.staffId;
  document.getElementById("staff-id").value = s.staffId;
  document.getElementById("staff-name").value = s.name;
  document.getElementById("staff-contact").value = s.contact;
  document.getElementById("staff-role").value = s.role || "Librarian";
  document.getElementById("staff-form-title").textContent = `Edit Staff (${s.staffId})`;
  document.getElementById("staff-submit-btn").textContent = "Update Staff";
  document.getElementById("staff-cancel-btn").hidden = false;
}

function resetStaffForm() {
  document.getElementById("staff-form").reset();
  document.getElementById("staff-edit-key").value = "";
  document.getElementById("staff-role").value = "Librarian";
  document.getElementById("staff-form-title").textContent = "Add Staff";
  document.getElementById("staff-submit-btn").textContent = "Add Staff";
  document.getElementById("staff-cancel-btn").hidden = true;
}

function deleteStaff(staffIdOrName) {
  const db = loadDB();
  const needle = staffIdOrName.trim().toLowerCase();
  const idx = db.staff.findIndex(
    (s) => s.staffId.toLowerCase() === needle || s.name.toLowerCase() === needle
  );
  if (idx === -1) {
    showToast("No such staff member found.", true);
    return false;
  }
  const [removed] = db.staff.splice(idx, 1);
  saveDB(db);
  renderAll();
  showToast(`Removed staff "${removed.name}"`);
  return true;
}

// Edit Admin Modal
function openAdminModal() {
  const user = getCurrentUser();
  if (!user || user.role !== "admin") return;
  document.getElementById("admin-userid").value = user.userId;
  document.getElementById("admin-name").value = user.name;
  document.getElementById("admin-contact").value = user.contact || "";
  document.getElementById("admin-password").value = "";
  document.getElementById("admin-modal").hidden = false;
}

function closeAdminModal(evt) {
  if (!evt || evt.target === document.getElementById("admin-modal")) {
    document.getElementById("admin-modal").hidden = true;
  }
}

// Backup / Import / Reset
function exportBackup() {
  const db = loadDB();
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "library-backup.json";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Backup exported as library-backup.json");
}

function importBackup(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!Array.isArray(parsed.books) || !Array.isArray(parsed.staff)) {
        throw new Error("Invalid backup file format");
      }
      saveDB(parsed);
      renderAll();
      showToast("Backup imported successfully");
    } catch (err) {
      showToast(err.message || "Could not import backup", true);
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

function resetDemoData() {
  if (!confirm("Reset all books, staff, and issues back to default demo data?")) return;
  const seed = defaultSeedData();
  saveDB(seed);
  localStorage.setItem(SESSION_KEY, "ADMIN01");
  renderApp();
  showToast("Library data reset to defaults");
}

// Form Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderApp();

  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    attemptLogin(
      document.getElementById("login-userid").value,
      document.getElementById("login-password").value
    );
  });

  document.getElementById("book-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const db = loadDB();
    const editKey = document.getElementById("book-edit-key").value;
    const bookId = document.getElementById("book-id").value.trim().toUpperCase();
    const category = document.getElementById("book-category").value.trim();
    const name = document.getElementById("book-name").value.trim();
    const author = document.getElementById("book-author").value.trim();
    const copies = Number(document.getElementById("book-copies").value);

    if (editKey) {
      const idx = db.books.findIndex((b) => b.bookId === editKey);
      if (idx === -1) return;
      if (
        bookId !== editKey &&
        db.books.some((b) => b.bookId.toLowerCase() === bookId.toLowerCase())
      ) {
        showToast(`Book ID "${bookId}" already exists.`, true);
        return;
      }
      db.books[idx] = { bookId, category, name, author, copies };
      saveDB(db);
      resetBookForm();
      renderAll();
      showToast(`Updated "${name}"`);
      return;
    }

    // Legacy Add_Books.java behavior: increment copies if same name + category + author exists
    const same = db.books.find(
      (b) =>
        b.name.toLowerCase() === name.toLowerCase() &&
        b.category.toLowerCase() === category.toLowerCase() &&
        b.author.toLowerCase() === author.toLowerCase()
    );
    if (same) {
      same.copies += copies;
      saveDB(db);
      resetBookForm();
      renderAll();
      showToast(`Added ${copies} copies to "${same.name}"`);
      return;
    }

    if (db.books.some((b) => b.bookId.toLowerCase() === bookId.toLowerCase())) {
      showToast(`Book ID "${bookId}" already exists.`, true);
      return;
    }

    db.books.unshift({ bookId, category, name, author, copies });
    saveDB(db);
    resetBookForm();
    renderAll();
    showToast(`Added "${name}"`);
  });

  document.getElementById("staff-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const db = loadDB();
    const editKey = document.getElementById("staff-edit-key").value;
    const staffId = document.getElementById("staff-id").value.trim().toUpperCase();
    const name = document.getElementById("staff-name").value.trim();
    const contact = document.getElementById("staff-contact").value.trim();
    const role = document.getElementById("staff-role").value.trim() || "Librarian";

    if (editKey) {
      const idx = db.staff.findIndex((s) => s.staffId === editKey);
      if (idx === -1) return;
      if (
        staffId !== editKey &&
        db.staff.some((s) => s.staffId.toLowerCase() === staffId.toLowerCase())
      ) {
        showToast(`Staff ID "${staffId}" already exists.`, true);
        return;
      }
      db.staff[idx] = { staffId, name, contact, role };
      saveDB(db);
      resetStaffForm();
      renderAll();
      showToast(`Updated staff "${name}"`);
      return;
    }

    if (db.staff.some((s) => s.staffId.toLowerCase() === staffId.toLowerCase())) {
      showToast(`Staff ID "${staffId}" already exists.`, true);
      return;
    }

    db.staff.unshift({ staffId, name, contact, role });
    saveDB(db);
    resetStaffForm();
    renderAll();
    showToast(`Added staff "${name}"`);
  });

  document.getElementById("quick-remove-book-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("remove-book-input");
    if (deleteBook(input.value)) input.value = "";
  });

  document.getElementById("quick-remove-staff-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("remove-staff-input");
    if (deleteStaff(input.value)) input.value = "";
  });

  document.getElementById("admin-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const current = getCurrentUser();
    if (!current || current.role !== "admin") return;

    const db = loadDB();
    const idx = db.users.findIndex((u) => u.userId === current.userId);
    if (idx === -1) return;

    const newUserId = document.getElementById("admin-userid").value.trim().toUpperCase();
    const newName = document.getElementById("admin-name").value.trim();
    const newContact = document.getElementById("admin-contact").value.trim();
    const newPassword = document.getElementById("admin-password").value;

    if (
      newUserId !== current.userId &&
      db.users.some((u) => u.userId.toLowerCase() === newUserId.toLowerCase())
    ) {
      showToast(`User ID "${newUserId}" is already in use.`, true);
      return;
    }

    db.users[idx].userId = newUserId;
    db.users[idx].name = newName;
    db.users[idx].contact = newContact;
    if (newPassword.trim()) {
      db.users[idx].password = newPassword.trim();
    }

    saveDB(db);
    localStorage.setItem(SESSION_KEY, newUserId);
    closeAdminModal();
    renderApp();
    showToast("Admin details updated");
  });
});
