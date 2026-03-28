// ═══════════════════════════════════════
//  FITNESS GYM – script.js
//  WhatsApp: 919043487781
//  Admin Password: gym123
// ═══════════════════════════════════════

const WA_NUMBER = '919043487781';
const ADMIN_PASS = 'gym123';

// ── Storage helpers ──────────────────────────────────────────────
function loadMembers() {
  try { return JSON.parse(localStorage.getItem('gymMembers')) || []; }
  catch { return []; }
}
function saveMembers(arr) {
  localStorage.setItem('gymMembers', JSON.stringify(arr));
}
function loadTrials() {
  try { return JSON.parse(localStorage.getItem('gymTrials')) || []; }
  catch { return []; }
}
function saveTrials(arr) {
  localStorage.setItem('gymTrials', JSON.stringify(arr));
}

// ── Date helpers ─────────────────────────────────────────────────
function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}
function planDays(plan) {
  if (plan === 'Monthly')   return 30;
  if (plan === 'Quarterly') return 90;
  if (plan === 'Yearly')    return 365;
  return 30;
}
function planPrice(plan) {
  if (plan === 'Monthly')   return 999;
  if (plan === 'Quarterly') return 2499;
  if (plan === 'Yearly')    return 8999;
  return 0;
}
function isActive(expiry) {
  return new Date(expiry) >= new Date();
}
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}
function today() {
  return new Date().toISOString().split('T')[0];
}

// ── WhatsApp ─────────────────────────────────────────────────────
function openWhatsApp(msg) {
  const url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
  window.open(url, '_blank');
}

// ── JOIN MODAL (membership.html) ─────────────────────────────────
window.openJoinForm = function(plan) {
  const overlay = document.getElementById('joinModal');
  if (!overlay) return;
  overlay.classList.add('active');
  if (plan) {
    const sel = document.getElementById('joinPlan');
    if (sel) sel.value = plan;
  }
  document.body.style.overflow = 'hidden';
};

window.closeModal = function() {
  const overlay = document.getElementById('joinModal');
  if (!overlay) return;
  overlay.classList.remove('active');
  document.body.style.overflow = '';
};

window.sendJoinRequest = function() {
  const name  = document.getElementById('joinName').value.trim();
  const phone = document.getElementById('joinPhone').value.trim();
  const email = document.getElementById('joinEmail').value.trim();
  const plan  = document.getElementById('joinPlan').value;
  const goal  = document.getElementById('joinGoal').value.trim();

  if (!name || !phone || !plan) {
    alert('Please fill in Name, Phone and Plan.');
    return;
  }

  const price = planPrice(plan);
  const msg =
    '🏋️ *NEW MEMBERSHIP REQUEST*\n\n' +
    '👤 *Name:* ' + name + '\n' +
    '📱 *Phone:* ' + phone + '\n' +
    '📧 *Email:* ' + (email || 'Not provided') + '\n' +
    '📋 *Plan:* ' + plan + '\n' +
    '💰 *Price:* ₹' + price + '\n' +
    '🎯 *Goal:* ' + (goal || 'Not specified') + '\n\n' +
    '📅 *Date:* ' + new Date().toLocaleDateString('en-IN');

  openWhatsApp(msg);

  closeModal();
  document.getElementById('joinName').value  = '';
  document.getElementById('joinPhone').value = '';
  document.getElementById('joinEmail').value = '';
  document.getElementById('joinPlan').value  = '';
  document.getElementById('joinGoal').value  = '';

  const s = document.getElementById('joinSuccess');
  if (s) { s.style.display = 'block'; setTimeout(() => s.style.display = 'none', 4000); }
};

// Close modal clicking outside
document.addEventListener('click', function(e) {
  const overlay = document.getElementById('joinModal');
  if (overlay && e.target === overlay) window.closeModal();
});

// ── TRIAL FORM (trial.html) ───────────────────────────────────────
window.sendTrialRequest = function() {
  const name   = document.getElementById('trialName').value.trim();
  const phone  = document.getElementById('trialPhone').value.trim();
  const date   = document.getElementById('trialDate').value;
  const time   = document.getElementById('trialTime').value;
  const source = document.getElementById('trialSource').value;

  if (!name || !phone || !date || !time) {
    alert('Please fill in all required fields.');
    return;
  }

  const msg =
    '💪 *FREE TRIAL REQUEST*\n\n' +
    '👤 *Name:* ' + name + '\n' +
    '📱 *Phone:* ' + phone + '\n' +
    '📅 *Preferred Date:* ' + formatDate(date) + '\n' +
    '⏰ *Preferred Time:* ' + time + '\n' +
    '📣 *Heard via:* ' + (source || 'Not specified') + '\n\n' +
    '✅ Please confirm my trial session!';

  // Save to localStorage for admin
  const trials = loadTrials();
  trials.push({
    id: Date.now(),
    name, phone,
    date, time,
    source: source || 'Not specified',
    createdAt: today()
  });
  saveTrials(trials);

  openWhatsApp(msg);

  document.getElementById('trialName').value   = '';
  document.getElementById('trialPhone').value  = '';
  document.getElementById('trialDate').value   = '';
  document.getElementById('trialTime').value   = '';
  document.getElementById('trialSource').value = '';

  const s = document.getElementById('trialSuccess');
  if (s) { s.style.display = 'block'; setTimeout(() => s.style.display = 'none', 5000); }
};

// ── ADMIN (admin.html) ────────────────────────────────────────────
window.checkAdminLogin = function() {
  const pass = document.getElementById('adminPass').value;
  if (pass === ADMIN_PASS) {
    document.getElementById('adminLogin').style.display    = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    renderDashboard();
  } else {
    const err = document.getElementById('loginError');
    if (err) { err.textContent = '❌ Wrong password. Try again.'; err.style.display = 'block'; }
  }
};

window.adminLogout = function() {
  document.getElementById('adminLogin').style.display    = 'flex';
  document.getElementById('adminDashboard').style.display = 'none';
  document.getElementById('adminPass').value = '';
};

// Allow Enter key on admin password
document.addEventListener('keydown', function(e) {
  const adminPass = document.getElementById('adminPass');
  if (adminPass && document.activeElement === adminPass && e.key === 'Enter') {
    window.checkAdminLogin();
  }
});

function renderDashboard() {
  updateStats();
  renderMemberTable();
  renderTrialTable();
}

function updateStats() {
  const members = loadMembers();
  const trials  = loadTrials();
  const active  = members.filter(m => isActive(m.expiry)).length;
  const revenue = members
    .filter(m => isActive(m.expiry))
    .reduce((s, m) => s + planPrice(m.plan), 0);

  const el = id => document.getElementById(id);
  if (el('statTotal'))   el('statTotal').textContent   = members.length;
  if (el('statActive'))  el('statActive').textContent  = active;
  if (el('statRevenue')) el('statRevenue').textContent = '₹' + revenue.toLocaleString('en-IN');
  if (el('statTrials'))  el('statTrials').textContent  = trials.length;
}

window.addMember = function() {
  const name  = document.getElementById('mName').value.trim();
  const phone = document.getElementById('mPhone').value.trim();
  const plan  = document.getElementById('mPlan').value;

  if (!name || !phone || !plan) { alert('Please fill Name, Phone and Plan.'); return; }

  const members = loadMembers();
  const start   = today();
  const expiry  = addDays(start, planDays(plan));

  members.push({
    id: Date.now(),
    name, phone, plan,
    start, expiry,
    paid: true
  });
  saveMembers(members);

  document.getElementById('mName').value  = '';
  document.getElementById('mPhone').value = '';
  document.getElementById('mPlan').value  = '';

  renderDashboard();
};

window.deleteMember = function(id) {
  if (!confirm('Delete this member? This cannot be undone.')) return;
  const members = loadMembers().filter(m => m.id !== id);
  saveMembers(members);
  renderDashboard();
};

window.markPaid = function(id) {
  const members = loadMembers();
  const m = members.find(m => m.id === id);
  if (!m) return;
  m.start  = today();
  m.expiry = addDays(today(), planDays(m.plan));
  m.paid   = true;
  saveMembers(members);
  renderDashboard();
};

window.sendReminder = function(id) {
  const members = loadMembers();
  const m = members.find(m => m.id === id);
  if (!m) return;
  const msg =
    '⚠️ *MEMBERSHIP REMINDER*\n\n' +
    'Dear *' + m.name + '*,\n\n' +
    'Your *' + m.plan + '* membership at FITNESS GYM\n' +
    'expires on *' + formatDate(m.expiry) + '*.\n\n' +
    'Please renew to continue your fitness journey! 💪\n\n' +
    '📞 Contact us: 90434 87781\n' +
    '📍 Bypass Road, Vaniyambadi';
  openWhatsApp(msg);
};

function renderMemberTable() {
  const tbody = document.getElementById('memberTableBody');
  if (!tbody) return;
  const members = loadMembers();
  if (members.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:32px;color:var(--text2)">No members yet. Add your first member above.</td></tr>';
    return;
  }
  tbody.innerHTML = members.map(m => {
    const active = isActive(m.expiry);
    return `
      <tr>
        <td>${m.name}</td>
        <td>${m.phone}</td>
        <td>${m.plan}</td>
        <td>${formatDate(m.start)}</td>
        <td>${formatDate(m.expiry)}</td>
        <td><span class="badge ${active ? 'badge-active' : 'badge-expired'}">${active ? 'Active' : 'Expired'}</span></td>
        <td>₹${planPrice(m.plan).toLocaleString('en-IN')}</td>
        <td>
          <div class="action-btns">
            <button class="btn btn-green btn-sm" onclick="markPaid(${m.id})">Renew</button>
            <button class="btn btn-gray btn-sm" onclick="sendReminder(${m.id})">Remind</button>
            <button class="btn btn-red btn-sm" onclick="deleteMember(${m.id})">Delete</button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

window.deleteTrial = function(id) {
  if (!confirm('Delete this trial request?')) return;
  const trials = loadTrials().filter(t => t.id !== id);
  saveTrials(trials);
  renderDashboard();
};

window.copyTrialMsg = function(id) {
  const trials = loadTrials();
  const t = trials.find(t => t.id === id);
  if (!t) return;
  const msg =
    '💪 FREE TRIAL REQUEST\n' +
    'Name: ' + t.name + '\n' +
    'Phone: ' + t.phone + '\n' +
    'Date: ' + formatDate(t.date) + '\n' +
    'Time: ' + t.time + '\n' +
    'Source: ' + t.source;
  navigator.clipboard.writeText(msg).then(() => alert('Message copied!')).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = msg;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    alert('Message copied!');
  });
};

function renderTrialTable() {
  const tbody = document.getElementById('trialTableBody');
  if (!tbody) return;
  const trials = loadTrials();
  if (trials.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--text2)">No trial requests yet.</td></tr>';
    return;
  }
  tbody.innerHTML = trials.map(t => `
    <tr>
      <td>${t.name}</td>
      <td>${t.phone}</td>
      <td>${formatDate(t.date)}</td>
      <td>${t.time}</td>
      <td>${t.source}</td>
      <td>
        <div class="action-btns">
          <button class="btn btn-gray btn-sm" onclick="copyTrialMsg(${t.id})">Copy</button>
          <button class="btn btn-red btn-sm" onclick="deleteTrial(${t.id})">Delete</button>
        </div>
      </td>
    </tr>`).join('');
}

// ── CONTACT FORM (contact.html) ───────────────────────────────────
window.sendContactMessage = function() {
  const name    = document.getElementById('cName').value.trim();
  const email   = document.getElementById('cEmail').value.trim();
  const message = document.getElementById('cMessage').value.trim();

  if (!name || !message) { alert('Please enter your Name and Message.'); return; }

  const msg =
    '📩 *CONTACT FORM MESSAGE*\n\n' +
    '👤 *Name:* ' + name + '\n' +
    '📧 *Email:* ' + (email || 'Not provided') + '\n\n' +
    '💬 *Message:*\n' + message;

  openWhatsApp(msg);

  document.getElementById('cName').value    = '';
  document.getElementById('cEmail').value   = '';
  document.getElementById('cMessage').value = '';

  const s = document.getElementById('contactSuccess');
  if (s) { s.style.display = 'block'; setTimeout(() => s.style.display = 'none', 4000); }
};

// ── COPY ADDRESS (contact.html) ───────────────────────────────────
window.copyAddress = function() {
  const addr = 'Bypass Road, Vaniyambadi, Tirupattur District, Tamil Nadu - 635751';
  navigator.clipboard.writeText(addr).then(() => alert('Address copied!')).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = addr;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    alert('Address copied!');
  });
};

window.openMaps = function() {
  window.open('https://maps.google.com/?q=Vaniyambadi,Tirupattur+District,Tamil+Nadu+635751', '_blank');
};

// ── HAMBURGER MENU ────────────────────────────────────────────────
window.toggleMenu = function() {
  const menu = document.getElementById('mobileMenu');
  if (menu) menu.classList.toggle('open');
};

// Close mobile menu on link click
document.addEventListener('click', function(e) {
  const menu = document.getElementById('mobileMenu');
  if (!menu) return;
  if (e.target.tagName === 'A') menu.classList.remove('open');
});