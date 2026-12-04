/* ============================================
   ADMIN PAGE - Login + Dashboard + Moderation
   ============================================ */

let isLoggedIn = false;

function checkLogin() {
  if (sessionStorage.getItem('petaSampah_admin') === 'authenticated') {
    isLoggedIn = true;
    showDashboard();
  }
}

function handleLogin() {
  const pwd = document.getElementById('adminPassword').value;
  if (pwd === ADMIN_PASSWORD) {
    isLoggedIn = true;
    sessionStorage.setItem('petaSampah_admin', 'authenticated');
    showDashboard();
  } else {
    const error = document.getElementById('loginError');
    error.textContent = 'Password salah. Coba lagi.';
    error.classList.remove('hidden');
    document.getElementById('adminPassword').focus();
  }
}

function logout() {
  isLoggedIn = false;
  sessionStorage.removeItem('petaSampah_admin');
  document.getElementById('loginView').classList.remove('hidden');
  document.getElementById('dashboardView').classList.add('hidden');
  document.getElementById('adminPassword').value = '';
}

function showDashboard() {
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('dashboardView').classList.remove('hidden');
  renderDashboard();
}

function renderDashboard() {
  const stats = getStats();
  const pending = getPendingItems();

  document.getElementById('statTotalBins').textContent = stats.totalBins;
  document.getElementById('statBinsHijau').textContent = stats.binsHijau;
  document.getElementById('statBinsMerah').textContent = stats.binsMerah;
  document.getElementById('statTotalReports').textContent = stats.totalReports;
  document.getElementById('pendingCount').textContent = stats.pendingNewBins + stats.pendingReports;

  const list = document.getElementById('pendingList');
  if (pending.length === 0) {
    list.innerHTML = '<div class="empty-state">'
      + '<svg class="icon" aria-hidden="true"><use href="#i-inbox"></use></svg>'
      + 'Tidak ada submission yang perlu diverifikasi.'
      + '</div>';
    return;
  }

  list.innerHTML = pending.map(item => {
    if (item.kind === 'new_bin') {
      const bin = item.bin;
      const cats = bin.categories.map(c =>
        '<span class="cat-badge cat-' + c + '">' + CATEGORIES[c].label + '</span>'
      ).join('');
      const thumb = bin.photo
        ? '<img src="' + bin.photo + '" alt="Foto lokasi bin">'
        : '<div class="pending-thumb"><svg class="icon" aria-hidden="true"><use href="#i-pin"></use></svg></div>';
      return ''
        + '<div class="pending-item" data-id="' + bin.id + '" data-kind="new_bin">'
        + thumb
        + '  <div class="meta">'
        + '    <span class="type-badge">TAMBAH LOKASI BARU</span>'
        + '    <h4>' + escapeHtml(bin.name) + '</h4>'
        + '    <p>' + cats + '</p>'
        + (bin.floor ? '    <p>' + escapeHtml(bin.floor) + '</p>' : '')
        + (bin.description ? '    <p>' + escapeHtml(bin.description) + '</p>' : '')
        + '    <p class="text-small text-muted">Koordinat: ' + bin.lat.toFixed(5) + ', ' + bin.lng.toFixed(5) + '</p>'
        + '    <p class="text-small text-muted">Status: ' + STATUS[bin.status].label + '</p>'
        + '  </div>'
        + '  <div class="actions">'
        + '    <button class="btn btn-approve" type="button" data-approve="' + bin.id + '" data-kind="new_bin">'
        + '<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg> Setujui</button>'
        + '    <button class="btn btn-reject" type="button" data-reject="' + bin.id + '" data-kind="new_bin">'
        + '<svg class="icon" aria-hidden="true"><use href="#i-x"></use></svg> Tolak</button>'
        + '  </div>'
        + '</div>';
    }

    const r = item.report;
    const bin = getData().bins.find(b => b.id === r.binId);
    const binName = bin ? bin.name : '(bin telah dihapus)';
    const thumb = r.photo
      ? '<img src="' + r.photo + '" alt="Foto kondisi bin">'
      : '<div class="pending-thumb"><svg class="icon" aria-hidden="true"><use href="#i-alert"></use></svg></div>';
    return ''
      + '<div class="pending-item" data-id="' + r.id + '" data-kind="report">'
      + thumb
      + '  <div class="meta">'
      + '    <span class="type-badge">LAPORAN KONDISI</span>'
      + '    <h4>' + escapeHtml(binName) + '</h4>'
      + '    <p><strong>Kondisi:</strong> ' + REPORT_TYPES[r.type] + '</p>'
      + (r.notes ? '    <p>' + escapeHtml(r.notes) + '</p>' : '')
      + '    <p class="text-small text-muted">Dilaporkan: ' + formatDate(r.createdAt) + '</p>'
      + '  </div>'
      + '  <div class="actions">'
      + '    <button class="btn btn-approve" type="button" data-approve="' + r.id + '" data-kind="report">'
      + '<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg> Setujui</button>'
      + '    <button class="btn btn-reject" type="button" data-reject="' + r.id + '" data-kind="report">'
      + '<svg class="icon" aria-hidden="true"><use href="#i-x"></use></svg> Tolak</button>'
      + '  </div>'
      + '</div>';
  }).join('');
}

function handleApprove(id, kind) {
  const data = getData();
  const itemRef = kind === 'new_bin'
    ? { kind: 'new_bin', bin: data.bins.find(b => b.id === id) }
    : { kind: 'report', report: data.reports.find(r => r.id === id) };
  if (approvePending(itemRef)) {
    showToast('Submission disetujui', 'success');
    renderDashboard();
  }
}

function handleReject(id, kind) {
  const data = getData();
  const itemRef = kind === 'new_bin'
    ? { kind: 'new_bin', bin: data.bins.find(b => b.id === id) }
    : { kind: 'report', report: data.reports.find(r => r.id === id) };
  if (rejectPending(itemRef)) {
    showToast('Submission ditolak', 'info');
    renderDashboard();
  }
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/[&<>"']/g, ch => String.fromCharCode(38) + ({
      '&': '#38;',
      '<': '#60;',
      '>': '#62;',
      '"': '#34;',
      "'": '#39;'
    })[ch]);
}

function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    container.setAttribute('role', 'status');
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
