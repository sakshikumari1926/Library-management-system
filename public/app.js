const state = {
  user: null,
  activeView: 'dashboard',
  books: [],
  externalBooks: [],
  categories: [],
  issues: [],
  students: [],
  fines: [],
  notifications: [],
  analytics: null,
  darkMode: false,
};

const navItems = [
  { key: 'dashboard', label: 'Dashboard', role: 'all' },
  { key: 'books', label: 'Books', role: 'all' },
  { key: 'issues', label: 'Issues', role: 'all' },
  { key: 'students', label: 'Students', role: 'admin' },
  { key: 'reports', label: 'Reports', role: 'admin' },
  { key: 'profile', label: 'Profile', role: 'all' },
];

function getAuthHeaders() {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` };
}

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, { headers: getAuthHeaders(), ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function showToast(message) {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function renderNav() {
  const container = document.getElementById('nav-links');
  container.innerHTML = '';
  navItems.forEach((item) => {
    if (item.role !== 'all' && item.role !== state.user?.role) return;
    const btn = document.createElement('button');
    btn.className = `nav-item ${state.activeView === item.key ? 'active' : ''}`;
    btn.textContent = item.label;
    btn.onclick = () => navigate(item.key);
    container.appendChild(btn);
  });
}

function setTitle(title, subtitle) {
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-subtitle').textContent = subtitle;
}

async function bootstrap() {
  const token = localStorage.getItem('token');
  if (!token) {
    renderAuth();
    return;
  }
  try {
    const user = await api('/auth/me');
    state.user = user;
    renderNav();
    await Promise.all([loadBooks(), loadCategories(), loadIssues(), loadStudents(), loadNotifications(), loadAnalytics()]);
    navigate('dashboard');
  } catch (error) {
    localStorage.removeItem('token');
    renderAuth();
  }
}

function renderAuth() {
  document.getElementById('content').innerHTML = `
    <div class="card" style="max-width: 640px; margin: 40px auto;">
      <h2>Welcome to Library Hub</h2>
      <p style="color: var(--muted)">Secure, modern, and responsive library management for admins and students.</p>
      <div class="form-grid">
        <label>Full Name <input id="reg-name" /></label>
        <label>Email <input id="reg-email" type="email" /></label>
        <label>Password <input id="reg-password" type="password" /></label>
        <label>Role <select id="reg-role"><option value="student">Student</option><option value="admin">Admin</option></select></label>
        <label>Student ID <input id="reg-student-id" /></label>
        <label>Department <input id="reg-department" /></label>
      </div>
      <div class="actions" style="margin-top: 12px;">
        <button class="primary-btn" onclick="register()">Register</button>
        <button class="secondary-btn" onclick="login()">Login</button>
      </div>
    </div>
  `;
  setTitle('Library Management System', 'Create an account or sign in to continue');
}

async function register() {
  const payload = {
    name: document.getElementById('reg-name').value,
    email: document.getElementById('reg-email').value,
    password: document.getElementById('reg-password').value,
    role: document.getElementById('reg-role').value,
    studentId: document.getElementById('reg-student-id').value,
    department: document.getElementById('reg-department').value,
  };
  try {
    const res = await fetch('/api/auth/register', { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Registration failed');
    localStorage.setItem('token', data.token);
    state.user = data.user;
    renderNav();
    await Promise.all([loadBooks(), loadCategories(), loadIssues(), loadStudents(), loadNotifications(), loadAnalytics()]);
    navigate('dashboard');
    showToast('Registration successful');
  } catch (error) {
    showToast(error.message);
  }
}

async function login() {
  const payload = {
    email: document.getElementById('reg-email').value,
    password: document.getElementById('reg-password').value,
  };
  try {
    const res = await fetch('/api/auth/login', { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    localStorage.setItem('token', data.token);
    state.user = data.user;
    renderNav();
    await Promise.all([loadBooks(), loadCategories(), loadIssues(), loadStudents(), loadNotifications(), loadAnalytics()]);
    navigate('dashboard');
    showToast('Login successful');
  } catch (error) {
    showToast(error.message);
  }
}

async function loadBooks() {
  state.books = await api('/books');
}

async function loadCategories() {
  state.categories = await api('/categories');
}

async function loadIssues() {
  state.issues = await api('/issues');
}

async function loadStudents() {
  if (state.user?.role === 'admin') state.students = await api('/students');
}

async function loadNotifications() {
  state.notifications = await api('/notifications');
}

async function loadAnalytics() {
  state.analytics = await api('/reports/analytics');
}

async function navigate(view) {
  state.activeView = view;
  renderNav();
  if (!state.user) return;
  switch (view) {
    case 'dashboard':
      renderDashboard();
      break;
    case 'books':
      renderBooks();
      break;
    case 'issues':
      renderIssues();
      break;
    case 'students':
      renderStudents();
      break;
    case 'reports':
      renderReports();
      break;
    case 'profile':
      renderProfile();
      break;
    default:
      renderDashboard();
  }
}

function renderDashboard() {
  setTitle('Dashboard', 'Library overview and recent activity');
  const analytics = state.analytics || { totalBooks: 0, availableBooks: 0, issuedBooks: 0, registeredStudents: 0, pendingRequests: 0, returnedBooks: 0, totalRequests: 0 };
  const featuredBooks = state.books
    .slice()
    .sort((a, b) => (b.ratings || 0) - (a.ratings || 0))
    .slice(0, 3);

  const studentStats = state.user?.role !== 'admin';
  document.getElementById('content').innerHTML = `
    <div class="stats-grid">
      <div class="card stat-card"><p>Total Books</p><h3>${analytics.totalBooks}</h3></div>
      <div class="card stat-card"><p>Available Books</p><h3>${analytics.availableBooks}</h3></div>
      <div class="card stat-card"><p>Issued Books</p><h3>${analytics.issuedBooks}</h3></div>
      ${studentStats ? `<div class="card stat-card"><p>Pending Requests</p><h3>${analytics.pendingRequests || 0}</h3></div>` : `<div class="card stat-card"><p>Registered Students</p><h3>${analytics.registeredStudents}</h3></div>`}
      ${studentStats ? `<div class="card stat-card"><p>Returned Books</p><h3>${analytics.returnedBooks || 0}</h3></div>` : ''}
    </div>
    <div class="grid" style="margin-top: 16px;">
      <div class="card">
        <h3>Featured Books</h3>
        <div class="book-grid featured-books">
          ${featuredBooks.map((book) => `
            <div class="book-card mini-card">
              <div class="book-card-header">
                <span class="badge">${book.category}</span>
                <span class="status-pill ${((book.status || 'Available').toLowerCase())}">${book.status || 'Available'}</span>
              </div>
              <h4>${book.title}</h4>
              <p class="meta">${book.author}</p>
              <p class="meta">⭐ ${book.ratings?.toFixed(1) || '0.0'} · ${book.reviews || 0} reviews</p>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="card">
        <h3>Recent Activity</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Book</th><th>Status</th></tr></thead>
            <tbody>
              ${(analytics.recentIssues || []).map((item) => `<tr><td>${item.student?.name || 'Student'}</td><td>${item.book?.title || 'Book'}</td><td>${item.status}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h3>Quick Actions</h3>
        <div class="actions">
          <button class="primary-btn" onclick="navigate('books')">Browse Books</button>
          ${state.user?.role === 'admin' ? '<button class="secondary-btn" onclick="openBookModal()">Add Book</button>' : ''}
          <button class="secondary-btn" onclick="navigate('issues')">View Issues</button>
        </div>
      </div>
    </div>
  `;
}

function renderBooks() {
  setTitle('Books', 'Browse and manage the library catalog');
  const books = state.books;
  document.getElementById('content').innerHTML = `
    <div class="card">
      <div class="actions" style="margin-bottom: 12px; align-items: center; gap: 10px; flex-wrap: wrap;">
        <input id="book-search" placeholder="Search by title, author, ISBN, category" style="min-width: 220px;" />
        <select id="book-category-filter">
          <option value="">All Categories</option>
          ${state.categories.map((cat) => `<option value="${cat.name}">${cat.name}</option>`).join('')}
        </select>
        <select id="book-sort-filter">
          <option value="newest">Newest</option>
          <option value="available">Most Available</option>
          <option value="rating">Top Rated</option>
          <option value="title">Title A–Z</option>
        </select>
        <button class="primary-btn" onclick="filterBooks()">Search</button>
        <button class="secondary-btn" onclick="searchExternalBooks()">Search Online</button>
        ${state.user?.role === 'admin' ? '<button class="secondary-btn" onclick="openBookModal()">Add Book</button>' : ''}
      </div>
      <div id="book-grid" class="book-grid">
        ${renderBookCards(books)}
      </div>
      ${state.externalBooks.length ? `
      <div class="external-section" style="margin-top: 18px;">
        <h3>Online Book Results</h3>
        <div id="external-book-grid" class="book-grid">
          ${renderExternalBookCards(state.externalBooks)}
        </div>
      </div>
      ` : ''}
    </div>
  `;
}

function renderBookCards(books) {
  if (!books.length) {
    return '<div class="empty-state">No books matched your search.</div>';
  }

  return books.map((book) => `
    <div class="book-card">
      ${book.coverImage ? `<img src="${book.coverImage}" alt="${book.title}" class="book-cover" />` : ''}
      <div class="book-card-header">
        <span class="badge">${book.category}</span>
        <span class="status-pill ${((book.status || 'Available').toLowerCase())}">${book.status || 'Available'}</span>
      </div>
      <h3>${book.title}</h3>
      <p class="meta">${book.author} • ${book.isbn}</p>
      <p>${book.description || 'No description available.'}</p>
      <div class="book-meta-grid">
        <span>${book.language || 'English'}</span>
        <span>${book.edition || 'Edition N/A'}</span>
        <span>${book.publicationYear || 'Year N/A'}</span>
        <span>${book.pages || 0} pages</span>
      </div>
      <p class="meta">Available: ${book.availableCopies}/${book.totalCopies}</p>
      <div class="rating-row">
        <span>⭐ ${book.ratings?.toFixed(1) || '0.0'}</span>
        <span>${book.reviews || 0} reviews</span>
      </div>
      <div class="actions" style="margin-top: 10px;">
        <button class="primary-btn" onclick="requestBook('${book._id}')" ${book.availableCopies === 0 ? 'disabled' : ''}>${book.availableCopies === 0 ? 'Unavailable' : 'Request'}</button>
        ${book.previewLink ? `<button class="secondary-btn" onclick="openPreview(${JSON.stringify(book.previewLink)})">Preview</button>` : ''}
        ${state.user?.role === 'admin' ? `<button class="secondary-btn" onclick="openBookModal('${book._id}')">Edit</button><button class="danger-btn" onclick="deleteBook('${book._id}')">Delete</button>` : ''}
      </div>
    </div>
  `).join('');
}

function filterBooks() {
  const term = document.getElementById('book-search').value.trim().toLowerCase();
  const category = document.getElementById('book-category-filter').value;
  const sort = document.getElementById('book-sort-filter').value;

  let filtered = state.books.filter((book) => {
    const searchable = [book.title, book.author, book.isbn, book.category, book.publisher].join(' ').toLowerCase();
    return searchable.includes(term);
  });

  if (category) {
    filtered = filtered.filter((book) => book.category === category);
  }

  if (sort === 'available') {
    filtered = filtered.sort((a, b) => (b.availableCopies || 0) - (a.availableCopies || 0));
  } else if (sort === 'rating') {
    filtered = filtered.sort((a, b) => (b.ratings || 0) - (a.ratings || 0));
  } else if (sort === 'title') {
    filtered = filtered.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    filtered = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  state.externalBooks = [];
  document.getElementById('book-grid').innerHTML = renderBookCards(filtered);
}

async function searchExternalBooks() {
  const term = document.getElementById('book-search').value.trim();
  if (!term) {
    showToast('Enter a search term to search online.');
    return;
  }

  try {
    state.externalBooks = await api(`/books/external?query=${encodeURIComponent(term)}`);
    renderBooks();
    if (!state.externalBooks.length) showToast('No online books found.');
  } catch (error) {
    showToast(error.message);
  }
}

function renderExternalBookCards(books) {
  if (!books.length) {
    return '<div class="empty-state">No online results found.</div>';
  }

  return books.map((book) => `
    <div class="book-card">
      ${book.coverImage ? `<img src="${book.coverImage}" alt="${book.title}" class="book-cover" />` : ''}
      <div class="book-card-header">
        <span class="badge">${book.category || 'Online'}</span>
      </div>
      <h3>${book.title}</h3>
      <p class="meta">${book.author}</p>
      <p>${book.description || 'No description available.'}</p>
      <div class="book-meta-grid">
        <span>${book.language || 'English'}</span>
        <span>${book.publicationYear || 'Year N/A'}</span>
        <span>${book.pages || 0} pages</span>
        <span>${book.publisher || ''}</span>
      </div>
      <div class="actions" style="margin-top: 10px;">
        ${state.user ? `<button class="secondary-btn" onclick="importAndRequestExternalBook('${book.externalId}')">Import & Request</button>` : ''}
        ${state.user?.role === 'admin' ? `<button class="secondary-btn" onclick="importExternalBook('${book.externalId}')">Import</button>` : ''}
        ${book.previewLink ? `<button class="secondary-btn" onclick="openPreview(${JSON.stringify(book.previewLink)})">Preview</button>` : ''}
      </div>
    </div>
  `).join('');
}

async function importExternalBook(externalId) {
  try {
    const book = state.externalBooks.find((item) => item.externalId === externalId);
    if (!book) throw new Error('Book not found');

    const payload = {
      externalId: book.externalId,
      bookId: `EXT-${book.externalId}`,
      isbn: book.isbn || `EXT-${book.externalId}`,
      title: book.title,
      author: book.author || 'Unknown',
      publisher: book.publisher,
      category: book.category || 'General',
      language: book.language || 'English',
      edition: book.edition || 'N/A',
      publicationYear: Number(book.publicationYear) || new Date().getFullYear(),
      pages: Number(book.pages) || 0,
      coverImage: book.coverImage || '',
      previewLink: book.previewLink || '',
      description: book.description || '',
      totalCopies: 1,
      availableCopies: 1,
      status: 'Available',
    };

    await api('/books', { method: 'POST', body: JSON.stringify(payload) });
    showToast('Book imported into your library');
    await loadBooks();
    renderBooks();
  } catch (error) {
    showToast(error.message);
  }
}

async function importAndRequestExternalBook(externalId) {
  try {
    const book = state.externalBooks.find((item) => item.externalId === externalId);
    if (!book) throw new Error('Book not found');

    await api('/books/import-and-request', { method: 'POST', body: JSON.stringify(book) });
    showToast('Book imported and request submitted');
    await Promise.all([loadBooks(), loadIssues()]);
    navigate('issues');
  } catch (error) {
    showToast(error.message);
  }
}

function openPreview(url) {
  if (!url) return;
  window.open(url, '_blank');
}

async function requestBook(bookId) {
  try {
    await api('/issues/request', { method: 'POST', body: JSON.stringify({ bookId }) });
    showToast('Issue request submitted');
    await loadBooks();
    navigate('books');
  } catch (error) {
    showToast(error.message);
  }
}

function renderIssues() {
  setTitle('Issues', 'Track issue requests and returns');
  document.getElementById('content').innerHTML = `
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Book</th><th>Student</th><th>Due Date</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${state.issues.map((issue) => `
              <tr>
                <td>${issue.book?.title || 'Book'}</td>
                <td>${issue.student?.name || 'Student'}</td>
                <td>${new Date(issue.dueDate).toLocaleDateString()}</td>
                <td>${issue.status}</td>
                <td class="actions">
                  ${state.user?.role === 'admin' ? `<button class="primary-btn" onclick="approveIssue('${issue._id}')">Approve</button><button class="secondary-btn" onclick="rejectIssue('${issue._id}')">Reject</button>` : ''}
                  <button class="secondary-btn" onclick="returnIssue('${issue._id}')">Return</button>
                  <button class="secondary-btn" onclick="renewIssue('${issue._id}')">Renew</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function approveIssue(id) { try { await api(`/issues/${id}/approve`, { method: 'PUT' }); showToast('Issue approved'); await loadIssues(); navigate('issues'); } catch (error) { showToast(error.message); } }
async function rejectIssue(id) { try { await api(`/issues/${id}/reject`, { method: 'PUT' }); showToast('Issue rejected'); await loadIssues(); navigate('issues'); } catch (error) { showToast(error.message); } }
async function returnIssue(id) { try { await api(`/issues/${id}/return`, { method: 'PUT' }); showToast('Book marked as returned'); await loadIssues(); navigate('issues'); } catch (error) { showToast(error.message); } }
async function renewIssue(id) { try { await api(`/issues/${id}/renew`, { method: 'PUT' }); showToast('Book renewed'); await loadIssues(); navigate('issues'); } catch (error) { showToast(error.message); } }

function renderStudents() {
  setTitle('Students', 'Manage registered learners');
  document.getElementById('content').innerHTML = `
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Student ID</th><th>Department</th></tr></thead>
          <tbody>
            ${state.students.map((student) => `<tr><td>${student.name}</td><td>${student.email}</td><td>${student.studentId}</td><td>${student.department}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function renderReports() {
  setTitle('Reports', 'Export analytics and operational summaries');
  document.getElementById('content').innerHTML = `
    <div class="card">
      <h3>Reports & Analytics</h3>
      <div class="actions" style="margin-top: 10px;">
        <button class="primary-btn" onclick="window.open('/api/reports/export/pdf')">Export PDF</button>
        <button class="secondary-btn" onclick="window.open('/api/reports/export/xlsx')">Export Excel</button>
      </div>
      <div class="table-wrap" style="margin-top: 12px;">
        <table>
          <thead><tr><th>Metric</th><th>Value</th></tr></thead>
          <tbody>
            <tr><td>Total Books</td><td>${state.analytics?.totalBooks || 0}</td></tr>
            <tr><td>Available Books</td><td>${state.analytics?.availableBooks || 0}</td></tr>
            <tr><td>Issued Books</td><td>${state.analytics?.issuedBooks || 0}</td></tr>
            ${state.user?.role === 'admin'
              ? `<tr><td>Registered Students</td><td>${state.analytics?.registeredStudents || 0}</td></tr>`
              : `<tr><td>Pending Requests</td><td>${state.analytics?.pendingRequests || 0}</td></tr>
                 <tr><td>Returned Books</td><td>${state.analytics?.returnedBooks || 0}</td></tr>
                 <tr><td>Total Requests</td><td>${state.analytics?.totalRequests || 0}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderProfile() {
  setTitle('Profile', 'Update your account settings');
  document.getElementById('content').innerHTML = `
    <div class="card">
      <h3>${state.user?.name}</h3>
      <p style="color: var(--muted)">${state.user?.email}</p>
      <div class="form-grid" style="margin-top: 12px;">
        <label>Name <input id="profile-name" value="${state.user?.name || ''}" /></label>
        <label>Department <input id="profile-department" value="${state.user?.department || ''}" /></label>
        <label>Phone <input id="profile-phone" value="${state.user?.phone || ''}" /></label>
        <label>Student ID <input id="profile-student-id" value="${state.user?.studentId || ''}" /></label>
      </div>
      <div class="actions" style="margin-top: 12px;">
        <button class="primary-btn" onclick="saveProfile()">Save Profile</button>
      </div>
    </div>
  `;
}

async function saveProfile() {
  try {
    const payload = {
      name: document.getElementById('profile-name').value,
      department: document.getElementById('profile-department').value,
      phone: document.getElementById('profile-phone').value,
      studentId: document.getElementById('profile-student-id').value,
    };
    const updated = await api(`/students/${state.user._id}`, { method: 'PUT', body: JSON.stringify(payload) });
    state.user = updated;
    showToast('Profile updated');
    renderProfile();
  } catch (error) {
    showToast(error.message);
  }
}

function openBookModal(bookId) {
  const book = state.books.find((entry) => entry._id === bookId);
  document.getElementById('modal-root').innerHTML = `
    <div class="modal">
      <div class="modal-card">
        <h3>${book ? 'Edit Book' : 'Add Book'}</h3>
        <div class="form-grid">
          <label>Book ID <input id="book-bookId" value="${book?.bookId || ''}" /></label>
          <label>ISBN <input id="book-isbn" value="${book?.isbn || ''}" /></label>
          <label>Title <input id="book-title" value="${book?.title || ''}" /></label>
          <label>Author <input id="book-author" value="${book?.author || ''}" /></label>
          <label>Category <input id="book-category" value="${book?.category || ''}" /></label>
          <label>Publisher <input id="book-publisher" value="${book?.publisher || ''}" /></label>
          <label>Language <input id="book-language" value="${book?.language || 'English'}" /></label>
          <label>Edition <input id="book-edition" value="${book?.edition || ''}" /></label>
          <label>Publication Year <input id="book-publicationYear" type="number" value="${book?.publicationYear || ''}" /></label>
          <label>Pages <input id="book-pages" type="number" value="${book?.pages || ''}" /></label>
          <label>Cover Image URL <input id="book-coverImage" value="${book?.coverImage || ''}" /></label>
          <label>Preview Link <input id="book-previewLink" value="${book?.previewLink || ''}" /></label>
          <label>Total Copies <input id="book-totalCopies" type="number" value="${book?.totalCopies || 1}" /></label>
          <label>Available Copies <input id="book-availableCopies" type="number" value="${book?.availableCopies || 1}" /></label>
          <label>Status <select id="book-status">
              <option value="Available" ${book?.status === 'Available' ? 'selected' : ''}>Available</option>
              <option value="Issued" ${book?.status === 'Issued' ? 'selected' : ''}>Issued</option>
              <option value="Reserved" ${book?.status === 'Reserved' ? 'selected' : ''}>Reserved</option>
            </select>
          </label>
          <label style="grid-column: 1 / -1;">Description <textarea id="book-description">${book?.description || ''}</textarea></label>
        </div>
        <div class="actions" style="margin-top: 12px; justify-content: flex-end;">
          <button class="primary-btn" onclick="saveBook('${book?._id || ''}')">Save</button>
          <button class="secondary-btn" onclick="closeModal()">Cancel</button>
        </div>
      </div>
    </div>
  `;
}

function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

async function saveBook(id) {
  const payload = {
    bookId: document.getElementById('book-bookId').value,
    isbn: document.getElementById('book-isbn').value,
    title: document.getElementById('book-title').value,
    author: document.getElementById('book-author').value,
    category: document.getElementById('book-category').value,
    publisher: document.getElementById('book-publisher').value,
    language: document.getElementById('book-language').value,
    edition: document.getElementById('book-edition').value,
    publicationYear: Number(document.getElementById('book-publicationYear').value) || undefined,
    pages: Number(document.getElementById('book-pages').value) || undefined,
    coverImage: document.getElementById('book-coverImage').value,
    previewLink: document.getElementById('book-previewLink').value,
    totalCopies: Number(document.getElementById('book-totalCopies').value),
    availableCopies: Number(document.getElementById('book-availableCopies').value),
    status: document.getElementById('book-status').value,
    description: document.getElementById('book-description').value,
  };
  try {
    if (id) await api(`/books/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    else await api('/books', { method: 'POST', body: JSON.stringify(payload) });
    closeModal();
    showToast('Book saved');
    await loadBooks();
    navigate('books');
  } catch (error) {
    showToast(error.message);
  }
}

async function deleteBook(id) {
  try {
    await api(`/books/${id}`, { method: 'DELETE' });
    showToast('Book deleted');
    await loadBooks();
    navigate('books');
  } catch (error) {
    showToast(error.message);
  }
}

function toggleTheme() {
  state.darkMode = !state.darkMode;
  document.body.classList.toggle('dark', state.darkMode);
  document.getElementById('theme-toggle').textContent = state.darkMode ? '☀️ Light Mode' : '🌙 Dark Mode';
}

function bindEvents() {
  document.getElementById('theme-toggle').onclick = toggleTheme;
  document.getElementById('logout-btn').onclick = () => {
    localStorage.removeItem('token');
    state.user = null;
    renderAuth();
  };
}

document.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  bootstrap();
});
