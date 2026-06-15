/* ══════════════════════════════════════
   PROFILE SYSTEM
   ══════════════════════════════════════ */

/* ── Load current user from session / localStorage ── */
function getCurrentUser() {
  const uname = sessionStorage.getItem('nr_user') || localStorage.getItem('nr_user') || 'admin';
  const accounts = JSON.parse(localStorage.getItem('nr_accounts') || '{}');
  const base = {
    username: uname,
    firstName: uname === 'admin' ? 'Admin' : '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    bio: '',
    role: uname === 'admin' ? 'Administrator' : (accounts[uname]?.role || 'Operator'),
    avatar: null,
    joinDate: localStorage.getItem('nr_joinDate_' + uname) || new Date().toISOString(),
    loginCount: parseInt(localStorage.getItem('nr_loginCount_' + uname) || '1'),
  };
  const saved = JSON.parse(localStorage.getItem('nr_profile_' + uname) || '{}');
  return Object.assign(base, saved);
}

function getInitials(u) {
  const fn = u.firstName || '';
  const ln = u.lastName || '';
  if (fn && ln) return (fn[0] + ln[0]).toUpperCase();
  if (fn) return fn.substring(0,2).toUpperCase();
  return (u.username || '?').substring(0,2).toUpperCase();
}

function renderAvatar(el, user, size) {
  if (!el) return;
  if (user.avatar) {
    el.innerHTML = '<img src="' + user.avatar + '" alt="avatar">';
    el.style.background = 'none';
    el.style.fontSize = '0';
  } else {
    el.innerHTML = getInitials(user);
    el.style.background = '';
    el.style.fontSize = size === 'lg' ? '32px' : size === 'md' ? '20px' : '13px';
  }
}

/* ── Init nav bar on page load ── */
function initProfileNav() {
  const u = getCurrentUser();

  // Track join date
  if (!localStorage.getItem('nr_joinDate_' + u.username)) {
    localStorage.setItem('nr_joinDate_' + u.username, new Date().toISOString());
  }
  // Increment login count
  const lc = parseInt(localStorage.getItem('nr_loginCount_' + u.username) || '0') + 1;
  localStorage.setItem('nr_loginCount_' + u.username, lc);

  // Nav name
  const displayName = u.firstName ? u.firstName + (u.lastName ? ' ' + u.lastName : '') : u.username;
  document.getElementById('navName').textContent = displayName;

  // Nav avatar
  renderAvatar(document.getElementById('navAvatar'), u, 'sm');
  renderAvatar(document.getElementById('ddAvatar'), u, 'md');

  // Dropdown header
  document.getElementById('ddName').textContent = displayName;
  document.getElementById('ddRole').textContent = u.role;

  // Log activity
  logActivity('Login', 'Masuk ke aplikasi');
}

/* ── Dropdown toggle ── */
function toggleProfileDropdown() {
  const dd = document.getElementById('profileDropdown');
  if (dd) dd.classList.toggle('open');
}

// Close dropdown when clicking outside
document.addEventListener('click', function(e) {
  const dd = document.getElementById('profileDropdown');
  const btn = document.getElementById('profileNavBtn');
  if (dd && !dd.contains(e.target) && btn && !btn.contains(e.target)) {
    dd.classList.remove('open');
  }
});

/* ── Open / close profile modal ── */
function openProfile(tab) {
  const dd = document.getElementById('profileDropdown');
  if (dd) dd.classList.remove('open');
  const u = getCurrentUser();

  // Fill info tab
  document.getElementById('pfFirstName').value = u.firstName || '';
  document.getElementById('pfLastName').value  = u.lastName  || '';
  document.getElementById('pfUsername').value  = u.username  || '';
  document.getElementById('pfEmail').value     = u.email     || '';
  document.getElementById('pfPhone').value     = u.phone     || '';
  document.getElementById('pfLocation').value  = u.location  || '';
  document.getElementById('pfBio').value       = u.bio       || '';

  // Avatar big
  renderAvatar(document.getElementById('pfAvatarBig'), u, 'lg');

  // Stats
  document.getElementById('pfStatFish').textContent   = typeof fishList !== 'undefined' ? fishList.length : 0;
  const join = new Date(u.joinDate);
  const days = Math.max(0, Math.floor((Date.now() - join.getTime()) / 86400000));
  document.getElementById('pfStatDays').textContent   = days;
  document.getElementById('pfStatLogins').textContent = u.loginCount || 1;

  // Session info
  const pfSI = document.getElementById('pfSessionInfo');
  if (pfSI) {
    pfSI.innerHTML =
      '🕐 Login terakhir: <strong style="color:var(--teal3)">' + new Date().toLocaleString('id-ID') + '</strong><br>' +
      '🌐 Browser: <strong style="color:var(--teal3)">' + navigator.userAgent.split(' ').slice(-1)[0] + '</strong><br>' +
      '💾 Storage: localStorage aktif';
  }

  // Activity list
  renderActivityList();

  // Reset alerts
  ['pfAlertOk','pfAlertErr','pfSecAlertOk','pfSecAlertErr'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('show');
  });

  switchPfTab(tab || 'info');
  const overlay = document.getElementById('pfOverlay');
  if (overlay) overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeProfile() {
  const overlay = document.getElementById('pfOverlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('DOMContentLoaded', function() {
  const ov = document.getElementById('pfOverlay');
  if (ov) ov.addEventListener('click', function(e) { if (e.target === this) closeProfile(); });
});

/* ── Tab switching ── */
function switchPfTab(tab) {
  ['info','security','activity'].forEach(t => {
    const tabEl = document.getElementById('pfTab-' + t);
    const panelEl = document.getElementById('pfPanel-' + t);
    if (tabEl) tabEl.classList.toggle('active', t === tab);
    if (panelEl) panelEl.classList.toggle('active', t === tab);
  });
}

/* ── Avatar upload ── */
function handleAvatarUpload(input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast('⚠️ Foto maks. 2 MB'); return; }
  const reader = new FileReader();
  reader.onload = function(e) {
    const dataUrl = e.target.result;
    const u = getCurrentUser();
    const saved = JSON.parse(localStorage.getItem('nr_profile_' + u.username) || '{}');
    saved.avatar = dataUrl;
    localStorage.setItem('nr_profile_' + u.username, JSON.stringify(saved));
    
    // Refresh avatars
    renderAvatar(document.getElementById('pfAvatarBig'), Object.assign(u, {avatar: dataUrl}), 'lg');
    renderAvatar(document.getElementById('navAvatar'),   Object.assign(u, {avatar: dataUrl}), 'sm');
    renderAvatar(document.getElementById('ddAvatar'),    Object.assign(u, {avatar: dataUrl}), 'md');
    showToast('✅ Foto profil diperbarui');
    logActivity('Profil', 'Foto profil diubah');
  };
  reader.readAsDataURL(file);
}

/* ── Save profile info ── */
function saveProfile() {
  const u = getCurrentUser();
  const firstName = document.getElementById('pfFirstName').value.trim();
  const lastName  = document.getElementById('pfLastName').value.trim();
  const email     = document.getElementById('pfEmail').value.trim();
  const phone     = document.getElementById('pfPhone').value.trim();
  const location  = document.getElementById('pfLocation').value.trim();
  const bio       = document.getElementById('pfBio').value.trim();

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const errEl = document.getElementById('pfAlertErr');
    const errMsg = document.getElementById('pfErrMsg');
    const okEl = document.getElementById('pfAlertOk');
    if (errMsg) errMsg.textContent = 'Format email tidak valid.';
    if (errEl) errEl.classList.add('show');
    if (okEl) okEl.classList.remove('show');
    return;
  }

  const saved = JSON.parse(localStorage.getItem('nr_profile_' + u.username) || '{}');
  Object.assign(saved, { firstName, lastName, email, phone, location, bio });
  localStorage.setItem('nr_profile_' + u.username, JSON.stringify(saved));

  // Refresh nav
  const displayName = firstName ? firstName + (lastName ? ' ' + lastName : '') : u.username;
  document.getElementById('navName').textContent = displayName;
  document.getElementById('ddName').textContent = displayName;
  renderAvatar(document.getElementById('navAvatar'), Object.assign(u, saved), 'sm');
  renderAvatar(document.getElementById('ddAvatar'),  Object.assign(u, saved), 'md');

  const errEl = document.getElementById('pfAlertErr');
  const okEl = document.getElementById('pfAlertOk');
  const okMsg = document.getElementById('pfOkMsg');
  if (errEl) errEl.classList.remove('show');
  if (okMsg) okMsg.textContent = 'Profil berhasil disimpan!';
  if (okEl) okEl.classList.add('show');
  showToast('✅ Profil disimpan');
  logActivity('Profil', 'Informasi profil diperbarui');

  setTimeout(() => {
    const el = document.getElementById('pfAlertOk');
    if (el) el.classList.remove('show');
  }, 3000);
}

/* ── Password strength indicator ── */
function pfCheckStrength(pw) {
  const segs = [1,2,3,4].map(i => document.getElementById('pfSeg'+i));
  const lbl = document.getElementById('pfStrLbl');
  if (!lbl) return;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const colors = ['#f43f5e','#f59e0b','#84cc16','#0d9488'];
  const labels = ['Sangat Lemah','Lemah','Cukup Kuat','Kuat'];
  segs.forEach((seg, i) => {
    if (seg) {
      seg.style.background = i < score ? colors[score-1] : 'rgba(148,163,184,0.12)';
    }
  });
  lbl.textContent = score > 0 ? labels[score-1] : '';
  lbl.style.color = score > 0 ? colors[score-1] : 'var(--mist)';
}

/* ── Save new password ── */
function savePassword() {
  const u    = getCurrentUser();
  const cur  = document.getElementById('pfCurPw').value;
  const nw   = document.getElementById('pfNewPw').value;
  const conf = document.getElementById('pfConfPw').value;
  const errEl  = document.getElementById('pfSecAlertErr');
  const okEl   = document.getElementById('pfSecAlertOk');
  const errMsg = document.getElementById('pfSecErrMsg');

  if (errEl) errEl.classList.remove('show');
  if (okEl) okEl.classList.remove('show');

  const showErr = (msg) => { 
    if (errMsg) errMsg.textContent = msg; 
    if (errEl) errEl.classList.add('show'); 
  };

  // Check current password
  const accounts = JSON.parse(localStorage.getItem('nr_accounts') || '{}');
  const expectedPw = accounts[u.username]?.password || (u.username === 'admin' ? 'admin123' : '');
  if (cur !== expectedPw) return showErr('Password saat ini tidak sesuai.');
  if (nw.length < 8)      return showErr('Password baru minimal 8 karakter.');
  if (nw !== conf)        return showErr('Konfirmasi password tidak cocok.');

  // Save
  if (accounts[u.username]) {
    accounts[u.username].password = nw;
    localStorage.setItem('nr_accounts', JSON.stringify(accounts));
  }

  ['pfCurPw','pfNewPw','pfConfPw'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  [1,2,3,4].forEach(i => { const s = document.getElementById('pfSeg'+i); if(s) s.style.background = 'rgba(148,163,184,0.12)'; });
  const strLbl = document.getElementById('pfStrLbl');
  if (strLbl) strLbl.textContent = '';
  
  if (okEl) okEl.classList.add('show');
  showToast('🔑 Password berhasil diubah');
  logActivity('Keamanan', 'Password diubah');
  
  setTimeout(() => {
    const el = document.getElementById('pfSecAlertOk');
    if (el) el.classList.remove('show');
  }, 3000);
}

/* ── Activity log helpers ── */
function logActivity(type, desc) {
  const uname = sessionStorage.getItem('nr_user') || localStorage.getItem('nr_user') || 'admin';
  const key = 'nr_activity_' + uname;
  const logs = JSON.parse(localStorage.getItem(key) || '[]');
  logs.unshift({ type, desc, time: new Date().toISOString() });
  if (logs.length > 50) logs.pop();
  localStorage.setItem(key, JSON.stringify(logs));
}

function renderActivityList() {
  const uname = sessionStorage.getItem('nr_user') || localStorage.getItem('nr_user') || 'admin';
  const logs  = JSON.parse(localStorage.getItem('nr_activity_' + uname) || '[]');
  const el    = document.getElementById('pfActivityList');
  if (!el) return;
  if (!logs.length) {
    el.innerHTML = '<div style="text-align:center;padding:24px;color:var(--mist);font-size:12px;">Belum ada aktivitas tercatat.</div>';
    return;
  }
  const typeColor = { Login:'var(--teal3)', Profil:'var(--amber)', Keamanan:'#f43f5e', Data:'#a5b4fc' };
  el.innerHTML = logs.map(l => {
    const color = typeColor[l.type] || 'var(--mist)';
    const dt = new Date(l.time).toLocaleString('id-ID', {dateStyle:'short', timeStyle:'short'});
    return `<div style="display:flex;align-items:flex-start;gap:10px;padding:10px 12px;background:rgba(13,148,136,0.05);border:1px solid rgba(13,148,136,0.1);border-radius:8px;">
      <span style="font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${color};padding:2px 7px;background:rgba(0,0,0,0.2);border-radius:4px;white-space:nowrap;margin-top:1px;">${escHtml(l.type)}</span>
      <div style="flex:1;font-size:12px;color:#cbd5e1;line-height:1.5;">${escHtml(l.desc)}</div>
      <span style="font-size:10px;color:var(--mist);white-space:nowrap;font-family:\'DM Mono\',monospace;">${dt}</span>
    </div>`;
  }).join('');
}

/* ── Logout handler ── */
function handleLogout() {
  logActivity('Login', 'Keluar dari aplikasi');
  sessionStorage.removeItem('nr_user');
  localStorage.removeItem('nr_user');
  window.location.href = 'login.html';
}

/* ── Auto-init on script load ── */
document.addEventListener('DOMContentLoaded', initProfileNav);
