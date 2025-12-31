document.addEventListener('DOMContentLoaded', () => {
    renderUsersTable();
    setupEventListeners();
});

function getData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function renderUsersTable() {
    const users = getData('users');
    const tbody = document.getElementById('tableBody');
    const search = document.getElementById('searchInput').value.toLowerCase();
    const roleFilter = document.getElementById('filterRole').value;
    const statusFilter = document.getElementById('filterStatus').value;

    const filtered = users.filter(user => {
        const matchSearch = (user.name || '').toLowerCase().includes(search) || 
                          (user.email || '').toLowerCase().includes(search);
        const matchRole = !roleFilter || user.role === roleFilter;
        const matchStatus = !statusFilter || user.status === statusFilter;
        return matchSearch && matchRole && matchStatus;
    });

    tbody.innerHTML = filtered.map(user => `
        <tr>
            <td>#${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td><span class="status-badge info">${user.role}</span></td>
            <td><span class="status-badge ${user.status === 'Actif' ? 'success' : 'danger'}">${user.status}</span></td>
            <td>${user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn edit" onclick="editUser(${user.id})"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" onclick="deleteUser(${user.id})"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
    
    document.getElementById('paginationInfo').textContent = `Affichage ${filtered.length} utilisateurs`;
}

function setupEventListeners() {
    document.getElementById('addNewBtn').addEventListener('click', () => openModal());
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('entityForm').addEventListener('submit', handleFormSubmit);
    
    document.getElementById('searchInput').addEventListener('input', renderUsersTable);
    document.getElementById('filterRole').addEventListener('change', renderUsersTable);
    document.getElementById('filterStatus').addEventListener('change', renderUsersTable);
    
    // Close modal on outside click
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('modalOverlay')) closeModal();
    });
}

function openModal(user = null) {
    const modal = document.getElementById('modalOverlay');
    const title = document.getElementById('modalTitle');
    const form = document.getElementById('entityForm');
    
    if (user) {
        title.textContent = 'Modifier Utilisateur';
        document.getElementById('entityId').value = user.id;
        document.getElementById('name').value = user.name;
        document.getElementById('email').value = user.email;
        document.getElementById('role').value = user.role;
        document.getElementById('status').value = user.status;
        document.getElementById('phone').value = user.phone || '';
    } else {
        title.textContent = 'Ajouter Utilisateur';
        form.reset();
        document.getElementById('entityId').value = '';
    }
    
    modal.classList.add('show');
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('show');
}

function handleFormSubmit(e) {
    e.preventDefault();
    const users = getData('users');
    const id = document.getElementById('entityId').value;
    
    const userData = {
        id: id ? parseInt(id) : generateId('users'),
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        role: document.getElementById('role').value,
        status: document.getElementById('status').value,
        phone: document.getElementById('phone').value,
        createdAt: id ? users.find(u => u.id == id).createdAt : new Date().toISOString()
    };

    if (id) {
        const index = users.findIndex(u => u.id == id);
        users[index] = userData;
    } else {
        users.push(userData);
    }

    saveData('users', users);
    closeModal();
    renderUsersTable();
}

// Expose to window for onclick events
window.editUser = function(id) {
    const users = getData('users');
    const user = users.find(u => u.id === id);
    if (user) openModal(user);
};

window.deleteUser = function(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
        const users = getData('users');
        const newUsers = users.filter(u => u.id !== id);
        saveData('users', newUsers);
        renderUsersTable();
    }
};