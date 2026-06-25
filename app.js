// API Configuration
const API_URL = 'http://localhost:5000/api/interns';

// State Management
let internsState = [];

// DOM Element Selectors
const registrationForm = document.getElementById('registrationForm');
const searchInput = document.getElementById('searchInput');
const internsList = document.getElementById('internsList');
const emptyState = document.getElementById('emptyState');
const resetSearchBtn = document.getElementById('resetSearchBtn');
const loadingOverlay = document.getElementById('loadingOverlay');
const toastContainer = document.getElementById('toastContainer');

// Stat Elements
const statTotal = document.getElementById('statTotal');
const statActive = document.getElementById('statActive');
const statPending = document.getElementById('statPending');

// Edit Profile Modal Elements (PUT)
const editProfileModal = document.getElementById('editProfileModal');
const editProfileForm = document.getElementById('editProfileForm');
const editModalIdBadge = document.getElementById('editModalIdBadge');
const editInternId = document.getElementById('editInternId');
const editName = document.getElementById('editName');
const editEmail = document.getElementById('editEmail');
const editContact = document.getElementById('editContact');
const editStatus = document.getElementById('editStatus');
const editRole = document.getElementById('editRole');
const editSkills = document.getElementById('editSkills');
const editStartDate = document.getElementById('editStartDate');

// Edit Contact Modal Elements (PATCH)
const editContactModal = document.getElementById('editContactModal');
const editContactForm = document.getElementById('editContactForm');
const editContactIdBadge = document.getElementById('editContactIdBadge');
const editContactInternId = document.getElementById('editContactInternId');
const editContactField = document.getElementById('editContactField');

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
  fetchInterns();
  setupEventListeners();
});

// Event Listeners Setup
function setupEventListeners() {
  // Add registration listener
  registrationForm.addEventListener('submit', handleRegistration);
  
  // Add edit profile listener
  editProfileForm.addEventListener('submit', handleProfileUpdate);

  // Add edit contact listener
  editContactForm.addEventListener('submit', handleContactUpdate);

  // Search filter
  searchInput.addEventListener('input', () => {
    renderInternsList(searchInput.value.trim());
  });

  // Reset Search
  resetSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    renderInternsList('');
  });
}

// Show/Hide Spinner Overlay
function toggleLoading(isLoading) {
  if (isLoading) {
    loadingOverlay.classList.add('active');
  } else {
    loadingOverlay.classList.remove('active');
  }
}

// Centralized Toast Notifications
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const icon = document.createElement('span');
  icon.className = 'toast-icon';
  
  const text = document.createElement('span');
  text.className = 'toast-message';
  text.textContent = message; // Safe injection
  
  toast.appendChild(icon);
  toast.appendChild(text);
  toastContainer.appendChild(toast);
  
  // Auto-remove toast after 4 seconds
  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 4000);
}

// --------------------------------------------------
// API OPERATIONS
// --------------------------------------------------

// 1. FETCH ALL INTERNS (GET)
async function fetchInterns() {
  toggleLoading(true);
  try {
    const response = await fetch(API_URL);
    
    // Check if the response is ok
    if (!response.ok) {
      throw new Error(`HTTP Error! Status: ${response.status}`);
    }
    
    const data = await response.json();
    internsState = data;
    renderInternsList();
    showToast('Registry synchronized successfully.', 'success');
  } catch (error) {
    console.error('Fetch Error:', error);
    showToast('Failed to connect to the database. Rendered local fallback.', 'error');
    renderInternsList(); // Renders state (even if empty)
  } finally {
    toggleLoading(false);
  }
}

// 2. SUBMIT NEW REGISTRATION (POST)
async function handleRegistration(e) {
  e.preventDefault();
  
  // Basic validation checks before fetching
  const nameVal = document.getElementById('regName').value.trim();
  const emailVal = document.getElementById('regEmail').value.trim();
  const contactVal = document.getElementById('regContact').value.trim();
  const statusVal = document.getElementById('regStatus').value;
  const roleVal = document.getElementById('regRole').value.trim();
  const skillsVal = document.getElementById('regSkills').value.trim();
  const startDateVal = document.getElementById('regStartDate').value;

  if (!nameVal || !emailVal || !contactVal || !roleVal) {
    showToast('Please fulfill all mandatory parameters.', 'error');
    return;
  }

  // Parse comma-separated skills
  const skillsArray = skillsVal ? skillsVal.split(',').map(s => s.trim()).filter(Boolean) : [];

  const newInternData = {
    name: nameVal,
    email: emailVal,
    contact: contactVal,
    role: roleVal,
    skills: skillsArray,
    startDate: startDateVal || undefined,
    status: statusVal
  };

  toggleLoading(true);
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newInternData)
    });

    if (!response.ok) {
      // Try to parse server error format
      const errorJson = await response.json().catch(() => ({}));
      const message = errorJson.error || `Registration failed. Status: ${response.status}`;
      throw new Error(message);
    }

    const savedIntern = await response.json();
    internsState.push(savedIntern);
    renderInternsList();
    registrationForm.reset();
    showToast(`Intern ${savedIntern.name} registered successfully.`, 'success');
  } catch (error) {
    console.error('Registration Error:', error);
    showToast(error.message || 'System connectivity failure.', 'error');
  } finally {
    toggleLoading(false);
  }
}

// 3. OVERWRITE PROFILE (PUT)
async function handleProfileUpdate(e) {
  e.preventDefault();

  const id = editInternId.value;
  const nameVal = editName.value.trim();
  const emailVal = editEmail.value.trim();
  const contactVal = editContact.value.trim();
  const statusVal = editStatus.value;
  const roleVal = editRole.value.trim();
  const skillsVal = editSkills.value.trim();
  const startDateVal = editStartDate.value;

  if (!nameVal || !emailVal || !contactVal || !roleVal) {
    showToast('Please fulfill all mandatory parameters.', 'error');
    return;
  }

  const skillsArray = skillsVal ? skillsVal.split(',').map(s => s.trim()).filter(Boolean) : [];

  const updatedData = {
    name: nameVal,
    email: emailVal,
    contact: contactVal,
    role: roleVal,
    skills: skillsArray,
    startDate: startDateVal,
    status: statusVal
  };

  toggleLoading(true);
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedData)
    });

    if (!response.ok) {
      const errorJson = await response.json().catch(() => ({}));
      const message = errorJson.error || `Update failed. Status: ${response.status}`;
      throw new Error(message);
    }

    const updatedIntern = await response.json();
    
    // Update local state
    const index = internsState.findIndex(i => i.id === id);
    if (index !== -1) {
      internsState[index] = updatedIntern;
    }
    
    renderInternsList();
    closeEditModal();
    showToast(`Profile ${updatedIntern.name} updated completely.`, 'success');
  } catch (error) {
    console.error('Profile Update Error:', error);
    showToast(error.message || 'Failed to sync modifications.', 'error');
  } finally {
    toggleLoading(false);
  }
}

// 4. PARTIAL CONTACT REPLACEMENT (PATCH)
async function handleContactUpdate(e) {
  e.preventDefault();

  const id = editContactInternId.value;
  const contactVal = editContactField.value.trim();

  if (!contactVal) {
    showToast('Contact number cannot be empty.', 'error');
    return;
  }

  toggleLoading(true);
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ contact: contactVal })
    });

    if (!response.ok) {
      const errorJson = await response.json().catch(() => ({}));
      const message = errorJson.error || `Contact patch failed. Status: ${response.status}`;
      throw new Error(message);
    }

    const updatedIntern = await response.json();
    
    // Update local state
    const index = internsState.findIndex(i => i.id === id);
    if (index !== -1) {
      internsState[index].contact = updatedIntern.contact;
    }
    
    renderInternsList();
    closeContactModal();
    showToast(`Contact number updated for ${updatedIntern.name}.`, 'success');
  } catch (error) {
    console.error('Contact Update Error:', error);
    showToast(error.message || 'Failed to patch contact info.', 'error');
  } finally {
    toggleLoading(false);
  }
}

// 5. ERASE INTERN RECORD (DELETE)
async function deleteInternRecord(id, name) {
  if (!confirm(`Are you absolutely sure you want to delete ${name} (ID: ${id})?`)) {
    return;
  }

  toggleLoading(true);
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const errorJson = await response.json().catch(() => ({}));
      const message = errorJson.error || `Delete failed. Status: ${response.status}`;
      throw new Error(message);
    }

    // Remove from state
    internsState = internsState.filter(i => i.id !== id);
    renderInternsList();
    showToast(`Record ${name} purged from database.`, 'success');
  } catch (error) {
    console.error('Delete Error:', error);
    showToast(error.message || 'Purging transaction rejected.', 'error');
  } finally {
    toggleLoading(false);
  }
}

// --------------------------------------------------
// UI RENDERING & DOM INJECTIONS
// --------------------------------------------------

function renderInternsList(filterText = '') {
  // Clear card lists
  internsList.innerHTML = '';
  
  // Filter state
  const query = filterText.toLowerCase();
  const filtered = internsState.filter(intern => {
    return (
      intern.name.toLowerCase().includes(query) ||
      intern.email.toLowerCase().includes(query) ||
      intern.role.toLowerCase().includes(query) ||
      (intern.skills && intern.skills.some(s => s.toLowerCase().includes(query))) ||
      intern.id.toLowerCase().includes(query)
    );
  });

  // Render stats
  updateStats();

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    internsList.classList.add('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  internsList.classList.remove('hidden');

  // Loop and map each item. Inject using safe textContent DOM creation to prevent XSS.
  filtered.forEach(intern => {
    const card = createInternCardElement(intern);
    internsList.appendChild(card);
  });
}

function updateStats() {
  statTotal.textContent = internsState.length;
  statActive.textContent = internsState.filter(i => i.status === 'Active').length;
  statPending.textContent = internsState.filter(i => i.status === 'Pending').length;
}

// Create an XSS-safe DOM node for the intern card representation
function createInternCardElement(intern) {
  const card = document.createElement('article');
  card.className = 'intern-card';
  card.dataset.id = intern.id;

  // 1. Top Section
  const cardTop = document.createElement('div');
  cardTop.className = 'card-top';

  const infoBlock = document.createElement('div');
  infoBlock.className = 'card-main-info';
  
  const nameEl = document.createElement('h3');
  nameEl.textContent = intern.name; // Safe
  
  const roleEl = document.createElement('span');
  roleEl.className = 'role-title';
  roleEl.textContent = intern.role; // Safe

  infoBlock.appendChild(nameEl);
  infoBlock.appendChild(roleEl);

  const idBadge = document.createElement('span');
  idBadge.className = 'intern-id';
  idBadge.textContent = intern.id; // Safe

  cardTop.appendChild(infoBlock);
  cardTop.appendChild(idBadge);

  // 2. Status Badge
  const statusBadge = document.createElement('div');
  statusBadge.className = `badge badge-${intern.status.toLowerCase()}`;
  statusBadge.textContent = intern.status; // Safe

  // 3. Details block
  const detailsBlock = document.createElement('div');
  detailsBlock.className = 'card-details';

  // Email item
  const emailItem = document.createElement('div');
  emailItem.className = 'detail-item';
  const emailIcon = document.createElement('span');
  emailIcon.className = 'detail-icon detail-email';
  const emailText = document.createElement('span');
  emailText.textContent = intern.email; // Safe
  emailItem.appendChild(emailIcon);
  emailItem.appendChild(emailText);

  // Phone item
  const phoneItem = document.createElement('div');
  phoneItem.className = 'detail-item';
  const phoneIcon = document.createElement('span');
  phoneIcon.className = 'detail-icon detail-phone';
  const phoneText = document.createElement('span');
  phoneText.textContent = intern.contact; // Safe
  phoneItem.appendChild(phoneIcon);
  phoneItem.appendChild(phoneText);

  // Date item
  const dateItem = document.createElement('div');
  dateItem.className = 'detail-item';
  const dateIcon = document.createElement('span');
  dateIcon.className = 'detail-icon detail-calendar';
  const dateText = document.createElement('span');
  dateText.textContent = `Joined: ${intern.startDate}`; // Safe
  dateItem.appendChild(dateIcon);
  dateItem.appendChild(dateText);

  detailsBlock.appendChild(emailItem);
  detailsBlock.appendChild(phoneItem);
  detailsBlock.appendChild(dateItem);

  // 4. Skills Block
  const skillsBlock = document.createElement('div');
  skillsBlock.className = 'card-skills';
  if (intern.skills && intern.skills.length > 0) {
    intern.skills.forEach(skill => {
      const tag = document.createElement('span');
      tag.className = 'skill-tag';
      tag.textContent = skill; // Safe
      skillsBlock.appendChild(tag);
    });
  }

  // 5. Actions Block
  const actionsBlock = document.createElement('div');
  actionsBlock.className = 'card-actions';

  const editProfileBtn = document.createElement('button');
  editProfileBtn.className = 'btn-icon';
  editProfileBtn.textContent = '✏️ Edit Profile'; // Safe
  editProfileBtn.addEventListener('click', () => openEditModal(intern));

  const editContactBtn = document.createElement('button');
  editContactBtn.className = 'btn-icon';
  editContactBtn.textContent = '📞 Call update'; // Safe
  editContactBtn.addEventListener('click', () => openContactModal(intern));

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn-icon btn-delete';
  deleteBtn.textContent = '🗑️ Purge'; // Safe
  deleteBtn.addEventListener('click', () => deleteInternRecord(intern.id, intern.name));

  actionsBlock.appendChild(editProfileBtn);
  actionsBlock.appendChild(editContactBtn);
  actionsBlock.appendChild(deleteBtn);

  // Assemble Card
  card.appendChild(cardTop);
  card.appendChild(statusBadge);
  card.appendChild(detailsBlock);
  card.appendChild(skillsBlock);
  card.appendChild(actionsBlock);

  return card;
}

// --------------------------------------------------
// MODAL CONTROLS
// --------------------------------------------------

// Open Edit Profile modal and prepopulate values
function openEditModal(intern) {
  editModalIdBadge.textContent = intern.id;
  editInternId.value = intern.id;
  editName.value = intern.name;
  editEmail.value = intern.email;
  editContact.value = intern.contact;
  editStatus.value = intern.status;
  editRole.value = intern.role;
  editSkills.value = intern.skills ? intern.skills.join(', ') : '';
  editStartDate.value = intern.startDate;

  editProfileModal.classList.add('active');
}

function closeEditModal() {
  editProfileModal.classList.remove('active');
}

// Open Edit Contact modal (PATCH)
function openContactModal(intern) {
  editContactIdBadge.textContent = intern.id;
  editContactInternId.value = intern.id;
  editContactField.value = intern.contact;

  editContactModal.classList.add('active');
}

function closeContactModal() {
  editContactModal.classList.remove('active');
}
