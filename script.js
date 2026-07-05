const AUTH_KEY = 'leadflow-auth';
const LEADS_KEY = 'leadflow-leads';
const STATUS_OPTIONS = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost', 'Follow Up'];

const sampleLeads = [
  { id: 1, name: 'Ava Patel', company: 'Northstar Labs', email: 'ava@northstar.com', phone: '+1 555 0101', status: 'New', source: 'Website', notes: 'Interested in onboarding package.' },
  { id: 2, name: 'Marcus Lee', company: 'BluePeak AI', email: 'marcus@bluepeak.ai', phone: '+1 555 0102', status: 'Contacted', source: 'Referral', notes: 'Asked for a demo in the next week.' },
  { id: 3, name: 'Riley Chen', company: 'Summit Works', email: 'riley@summitworks.co', phone: '+1 555 0103', status: 'Qualified', source: 'LinkedIn', notes: 'Budget approved.' },
  { id: 4, name: 'Jordan Kim', company: 'Brightlane', email: 'jordan@brightlane.io', phone: '+1 555 0104', status: 'Proposal Sent', source: 'Outbound', notes: 'Needs follow up after Friday.' },
  { id: 5, name: 'Sofia Alvarez', company: 'Lumen Studio', email: 'sofia@lumenstudio.com', phone: '+1 555 0105', status: 'Won', source: 'Website', notes: 'Signed contract last week.' },
  { id: 6, name: 'Noah Brooks', company: 'Crestline Media', email: 'noah@crestline.com', phone: '+1 555 0106', status: 'Lost', source: 'Referral', notes: 'Chose a different vendor.' }
];

function getLeads() {
  const stored = localStorage.getItem(LEADS_KEY);
  if (!stored) {
    localStorage.setItem(LEADS_KEY, JSON.stringify(sampleLeads));
    return sampleLeads;
  }

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : sampleLeads;
  } catch {
    return sampleLeads;
  }
}

function saveLeads(leads) {
  localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
}

function setAuth(email) {
  localStorage.setItem(AUTH_KEY, JSON.stringify({ loggedIn: true, email, timestamp: Date.now() }));
}

function clearAuth() {
  localStorage.removeItem(AUTH_KEY);
}

function isAuthenticated() {
  const stored = localStorage.getItem(AUTH_KEY);
  if (!stored) return false;

  try {
    return JSON.parse(stored).loggedIn === true;
  } catch {
    return false;
  }
}

function showMessage(text, type = 'error') {
  const messageEl = document.getElementById('loginMessage');
  if (!messageEl) return;
  messageEl.textContent = text;
  messageEl.style.color = type === 'success' ? '#5fe3a8' : '#ff9a9a';
}

function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  if (email === 'admin@example.com' && password === 'admin123') {
    setAuth(email);
    showMessage('Login successful. Redirecting...', 'success');
    window.location.href = 'dashboard.html';
  } else {
    showMessage('Invalid credentials. Use admin@example.com / admin123.');
  }
}

function protectDashboard() {
  if (!isAuthenticated()) {
    window.location.href = 'index.html';
  }
}

function renderStats(leads) {
  const counts = {
    total: leads.length,
    new: 0,
    qualified: 0,
    won: 0,
    lost: 0,
    followUp: 0
  };

  leads.forEach((lead) => {
    if (lead.status === 'New') counts.new += 1;
    if (lead.status === 'Qualified') counts.qualified += 1;
    if (lead.status === 'Won') counts.won += 1;
    if (lead.status === 'Lost') counts.lost += 1;
    if (lead.status === 'Follow Up') counts.followUp += 1;
  });

  document.getElementById('totalLeads').textContent = counts.total;
  document.getElementById('newLeads').textContent = counts.new;
  document.getElementById('qualifiedLeads').textContent = counts.qualified;
  document.getElementById('wonLeads').textContent = counts.won;
  document.getElementById('lostLeads').textContent = counts.lost;
  document.getElementById('followUpLeads').textContent = counts.followUp;
}

function getStatusClass(status) {
  const normalized = status.toLowerCase();
  if (normalized.includes('follow')) return 'follow-up';
  if (normalized.includes('proposal')) return 'proposal';
  if (normalized.includes('won')) return 'won';
  if (normalized.includes('lost')) return 'lost';
  if (normalized.includes('qualified')) return 'qualified';
  if (normalized.includes('contacted')) return 'contacted';
  return 'new';
}

function renderTable(leads) {
  const tbody = document.getElementById('leadTableBody');
  if (!tbody) return;

  if (!leads.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No leads match your filters.</td></tr>';
    return;
  }

  tbody.innerHTML = leads
    .map((lead) => {
      return `
        <tr>
          <td>${lead.name}</td>
          <td>${lead.company}</td>
          <td>${lead.email}</td>
          <td>${lead.phone || '—'}</td>
          <td>
            <select class="status-select" data-id="${lead.id}">
              ${STATUS_OPTIONS.map((status) => `<option value="${status}" ${status === lead.status ? 'selected' : ''}>${status}</option>`).join('')}
            </select>
          </td>
          <td>${lead.source || '—'}</td>
          <td>
            <div class="actions">
              <button class="ghost-btn" data-action="edit" data-id="${lead.id}">Edit</button>
              <button class="ghost-btn" data-action="delete" data-id="${lead.id}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function applyFilters() {
  const searchText = document.getElementById('searchInput').value.trim().toLowerCase();
  const statusFilter = document.getElementById('statusFilter').value;
  const leads = getLeads();

  return leads.filter((lead) => {
    const searchMatch = !searchText || [lead.name, lead.company, lead.email, lead.notes].join(' ').toLowerCase().includes(searchText);
    const statusMatch = statusFilter === 'All' || lead.status === statusFilter;
    return searchMatch && statusMatch;
  });
}

function renderDashboard() {
  const filtered = applyFilters();
  renderStats(getLeads());
  renderTable(filtered);
}

function openModal(lead = null) {
  const overlay = document.getElementById('modalOverlay');
  const title = document.getElementById('modalTitle');
  const form = document.getElementById('leadForm');
  const leadId = document.getElementById('leadId');

  if (!overlay || !title || !form) return;

  if (lead) {
    title.textContent = 'Edit Lead';
    leadId.value = lead.id;
    document.getElementById('name').value = lead.name || '';
    document.getElementById('company').value = lead.company || '';
    document.getElementById('emailField').value = lead.email || '';
    document.getElementById('phone').value = lead.phone || '';
    document.getElementById('status').value = lead.status || 'New';
    document.getElementById('source').value = lead.source || '';
    document.getElementById('notes').value = lead.notes || '';
  } else {
    title.textContent = 'Add Lead';
    leadId.value = '';
    form.reset();
    document.getElementById('status').value = 'New';
  }

  overlay.classList.remove('hidden');
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.add('hidden');
}

function handleLeadSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const leadId = document.getElementById('leadId').value;
  const leads = getLeads();
  const formData = {
    name: document.getElementById('name').value.trim(),
    company: document.getElementById('company').value.trim(),
    email: document.getElementById('emailField').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    status: document.getElementById('status').value,
    source: document.getElementById('source').value.trim(),
    notes: document.getElementById('notes').value.trim()
  };

  if (!formData.name || !formData.company || !formData.email) {
    return;
  }

  if (leadId) {
    const index = leads.findIndex((lead) => String(lead.id) === String(leadId));
    if (index !== -1) {
      leads[index] = { ...leads[index], ...formData };
    }
  } else {
    leads.unshift({ id: Date.now(), ...formData });
  }

  saveLeads(leads);
  closeModal();
  form.reset();
  renderDashboard();
}

function handleTableActions(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = button.getAttribute('data-id');
  const action = button.getAttribute('data-action');
  let leads = getLeads();

  if (action === 'delete') {
    const confirmed = window.confirm('Delete this lead?');
    if (!confirmed) return;
    leads = leads.filter((lead) => String(lead.id) !== String(id));
    saveLeads(leads);
    renderDashboard();
    return;
  }

  if (action === 'edit') {
    const lead = leads.find((item) => String(item.id) === String(id));
    if (lead) openModal(lead);
  }
}

function handleStatusChange(event) {
  const select = event.target.closest('select.status-select');
  if (!select) return;
  const id = select.getAttribute('data-id');
  const leads = getLeads();
  const target = leads.find((lead) => String(lead.id) === String(id));
  if (target) {
    target.status = select.value;
    saveLeads(leads);
    renderDashboard();
  }
}

function initializeLoginPage() {
  const form = document.getElementById('loginForm');
  if (form) {
    form.addEventListener('submit', handleLogin);
  }
  if (isAuthenticated()) {
    window.location.href = 'dashboard.html';
  }
}

function initializeDashboardPage() {
  protectDashboard();
  document.getElementById('logoutBtn').addEventListener('click', () => {
    clearAuth();
    window.location.href = 'index.html';
  });

  document.getElementById('addLeadBtn').addEventListener('click', () => openModal());
  document.getElementById('cancelBtn').addEventListener('click', closeModal);
  document.getElementById('closeModal').addEventListener('click', closeModal);
  document.getElementById('modalOverlay').addEventListener('click', (event) => {
    if (event.target.id === 'modalOverlay') closeModal();
  });
  document.getElementById('leadForm').addEventListener('submit', handleLeadSubmit);
  document.getElementById('searchInput').addEventListener('input', renderDashboard);
  document.getElementById('statusFilter').addEventListener('change', renderDashboard);
  document.getElementById('leadTableBody').addEventListener('click', handleTableActions);
  document.getElementById('leadTableBody').addEventListener('change', handleStatusChange);
  renderDashboard();
}

if (document.body.dataset.page === 'login') {
  initializeLoginPage();
}

if (document.body.dataset.page === 'dashboard') {
  initializeDashboardPage();
}
