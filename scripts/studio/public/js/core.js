let allSkills = [];
let currentCategory = 'all';
let searchQuery = '';
let activeModalSkill = null;
const selectedSkills = new Set();
const studioPort = window.__VIBES_STUDIO_PORT__ || Number(location.port) || 3000;
const STUDIO_TOKEN_STORAGE_KEY = 'vibes_studio_token';
let studioReadOnly = false;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getStudioToken() {
  try {
    return sessionStorage.getItem(STUDIO_TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function updateAuthButtonState() {
  const btn = document.getElementById('auth-token-btn');
  if (!btn) return;
  const hasToken = Boolean(getStudioToken());
  btn.classList.toggle('configured', hasToken);
  btn.textContent = hasToken ? 'Token Active' : 'Auth Token';
}

function openAuthModal(message = '', isError = false) {
  const modal = document.getElementById('auth-modal');
  const input = document.getElementById('auth-token-input');
  const status = document.getElementById('auth-status-msg');
  if (!modal) return;
  if (input) input.value = getStudioToken();
  if (status) {
    status.textContent = message || (getStudioToken() ? 'Token aktif di sesi ini.' : 'Belum ada token tersimpan.');
    status.className = 'auth-status-msg' + (isError ? ' error' : (getStudioToken() ? ' success' : ''));
  }
  modal.classList.add('open');
  if (input) setTimeout(() => input.focus(), 50);
}

function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (modal) modal.classList.remove('open');
}

function saveAuthToken() {
  const input = document.getElementById('auth-token-input');
  const status = document.getElementById('auth-status-msg');
  const value = input ? input.value.trim() : '';
  try {
    if (value) sessionStorage.setItem(STUDIO_TOKEN_STORAGE_KEY, value);
    else sessionStorage.removeItem(STUDIO_TOKEN_STORAGE_KEY);
  } catch {
    if (status) {
      status.textContent = 'sessionStorage tidak tersedia di browser ini.';
      status.className = 'auth-status-msg error';
    }
    return;
  }
  updateAuthButtonState();
  closeAuthModal();
  showToast(value ? 'Studio auth token disimpan di sesi ini.' : 'Studio auth token dihapus.');
}

function clearAuthToken() {
  const input = document.getElementById('auth-token-input');
  try {
    sessionStorage.removeItem(STUDIO_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage
  }
  if (input) input.value = '';
  updateAuthButtonState();
  const status = document.getElementById('auth-status-msg');
  if (status) {
    status.textContent = 'Token dihapus dari sesi ini.';
    status.className = 'auth-status-msg';
  }
  showToast('Studio auth token dihapus.');
}

function setStudioReadOnly(enabled) {
  studioReadOnly = Boolean(enabled);
  const banner = document.getElementById('readonly-banner');
  if (banner) {
    banner.classList.toggle('active', studioReadOnly);
  }
  document.querySelectorAll('[data-mutating="true"]').forEach(el => {
    if (studioReadOnly) {
      if (!el.hasAttribute('data-orig-title')) {
        el.setAttribute('data-orig-title', el.getAttribute('title') || '');
      }
      el.disabled = true;
      el.setAttribute('aria-disabled', 'true');
      el.setAttribute('data-readonly-locked', 'true');
      el.setAttribute('title', 'Dinonaktifkan pada mode read-only');
    } else if (el.getAttribute('data-readonly-locked') === 'true') {
      el.disabled = false;
      el.removeAttribute('aria-disabled');
      el.removeAttribute('data-readonly-locked');
      const origTitle = el.getAttribute('data-orig-title');
      if (origTitle) el.setAttribute('title', origTitle);
      else el.removeAttribute('title');
    }
  });
}

// Automatically attach Bearer token to same-origin API/RPC requests and react to 401/READ_ONLY_MODE/429
const nativeFetch = window.fetch.bind(window);
window.fetch = async function studioAuthenticatedFetch(resource, init = {}) {
  const urlStr = typeof resource === 'string' ? resource : (resource && resource.url) || '';
  const isLocalApi = urlStr.startsWith('/api/') || urlStr.startsWith('/messages');
  let nextInit = init;

  if (isLocalApi) {
    const token = getStudioToken();
    if (token) {
      const headers = new Headers(init.headers || (resource instanceof Request ? resource.headers : undefined));
      if (!headers.has('Authorization')) {
        headers.set('Authorization', 'Bearer ' + token);
      }
      nextInit = Object.assign({}, init, { headers });
    }
  }

  const response = await nativeFetch(resource, nextInit);

  if (isLocalApi) {
    if (response.status === 401) {
      showToast('Token otentikasi Studio diperlukan (401).', 'error');
      openAuthModal('Endpoint ini memerlukan token Studio yang valid.', true);
    } else if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After') || '60';
      showToast(`Rate limit tercapai (429). Coba lagi dalam ${retryAfter} detik.`, 'warning');
    } else if (response.status === 403) {
      try {
        const cloned = await response.clone().json();
        if (cloned && cloned.error && cloned.error.code === 'READ_ONLY_MODE') {
          setStudioReadOnly(true);
          showToast('Aksi diblokir: server berjalan dalam mode read-only.', 'error');
        }
      } catch {
        // Non-JSON 403 response
      }
    }
  }

  return response;
};

updateAuthButtonState();

const authModalEl = document.getElementById('auth-modal');
if (authModalEl) {
  authModalEl.addEventListener('click', (e) => {
    if (e.target === authModalEl) closeAuthModal();
  });
}

let toastTimer = null;

function extractErrorMessage(payload, fallback = 'Request failed') {
  if (!payload) return fallback;
  const err = typeof payload === 'object' && 'error' in payload ? payload.error : payload;
  if (typeof err === 'string' && err.trim()) return err;
  if (err && typeof err === 'object' && typeof err.message === 'string' && err.message.trim()) {
    return err.code ? `[${err.code}] ${err.message}` : err.message;
  }
  return fallback;
}

function inferToastType(message) {
  const lower = String(message || '').toLowerCase();
  if (/(error|failed|gagal|diblokir|required|invalid|tidak valid|diperlukan|\(401\)|\(403\)|\(500\))/.test(lower)) {
    return 'error';
  }
  if (/(warning|peringatan|read-only|rate limit|dihapus|cleared)/.test(lower)) {
    return 'warning';
  }
  if (/(success|berhasil|disimpan|injected|copied|complete|completed|synchronized|synthesized|recompiled|passed|logged|generated|created|dispatched)/.test(lower)) {
    return 'success';
  }
  return 'info';
}

function showToast(message, type) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-message');
  if (!toast || !msgEl) return;
  const resolvedType = type || inferToastType(message);
  toast.className = 'toast toast-' + resolvedType;
  msgEl.textContent = String(message || '');
  toast.style.display = 'flex';
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 3800);
}

function closeAllModals() {
  if (typeof closeModal === 'function') closeModal();
  closeAuthModal();
  document.querySelectorAll('.modal-backdrop.open').forEach(el => {
    el.classList.remove('open');
  });
}

// Tab Navigation
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.view-pane').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const targetId = btn.getAttribute('data-tab');
    document.getElementById(targetId).classList.add('active');
    if (targetId === 'tab-memory' && typeof loadMemoryView === 'function') loadMemoryView();
    if (targetId === 'tab-dag' && typeof loadDagPreset === 'function') loadDagPreset(currentDagPreset);
    if (targetId === 'tab-engines') {
      if (typeof loadCacheStatus === 'function') loadCacheStatus();
      if (typeof loadFinOpsStatus === 'function') loadFinOpsStatus();
    }
    if (targetId === 'tab-bridge' && typeof loadBridgeView === 'function') loadBridgeView();
    if (targetId === 'tab-swarm-bus' && typeof initSwarmBusStream === 'function') initSwarmBusStream();
    if (targetId === 'tab-detector' && typeof runStackDetect === 'function') runStackDetect(false);
  });
});

// Category Filter Pills
document.querySelectorAll('.pill-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.getAttribute('data-category');
    if (typeof renderSkills === 'function') renderSkills();
  });
});

// Search input
const searchInput = document.getElementById('skill-search');
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.toLowerCase().trim();
  if (typeof renderSkills === 'function') renderSkills();
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const arsenalTabBtn = document.querySelector('.tab-btn[data-tab="tab-arsenal"]');
    if (arsenalTabBtn && !arsenalTabBtn.classList.contains('active')) {
      arsenalTabBtn.click();
    }
    searchInput.focus();
    searchInput.select();
    return;
  }
  if (e.key === '/' && document.activeElement !== searchInput && document.activeElement.tagName !== 'TEXTAREA' && document.activeElement.tagName !== 'INPUT') {
    e.preventDefault();
    searchInput.focus();
  }
  if (e.key === 'Escape') {
    closeAllModals();
  }
});
