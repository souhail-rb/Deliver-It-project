document.addEventListener('DOMContentLoaded', () => {
    renderClientsTable();
    setupEventListeners();
});

function getData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function renderClientsTable() {
    const clients = getData('clients');
    const tbody = document.getElementById('tableBody');
    const search = document.getElementById('searchInput').value.toLowerCase();
    const cityFilter = document.getElementById('filterCity').value;
    const typeFilter = document.getElementById('filterType').value;

    const filtered = clients.filter(client => {
        const matchSearch = (client.name || '').toLowerCase().includes(search) || 
                          (client.email || '').toLowerCase().includes(search);
        const matchCity = !cityFilter || client.city === cityFilter;
        const matchType = !typeFilter || client.type === typeFilter;
        return matchSearch && matchCity && matchType;
    });

    tbody.innerHTML = filtered.map(client => `
        <tr>
            <td>#${client.id}</td>
            <td>${client.name}</td>
            <td>${client.email}</td>
            <td>${client.phone || '-'}</td>
            <td>${client.city || '-'}</td>
            <td><span class="status-badge info">${client.type}</span></td>
            <td>${client.orders || 0}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn edit" onclick="editClient(${client.id})"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" onclick="deleteClient(${client.id})"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
    
    document.getElementById('paginationInfo').textContent = `Affichage ${filtered.length} clients`;
}

function setupEventListeners() {
    document.getElementById('addNewBtn').addEventListener('click', () => openModal());
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('entityForm').addEventListener('submit', handleFormSubmit);
    
    document.getElementById('searchInput').addEventListener('input', renderClientsTable);
    document.getElementById('filterCity').addEventListener('change', renderClientsTable);
    document.getElementById('filterType').addEventListener('change', renderClientsTable);
    
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('modalOverlay')) closeModal();
    });
}

function openModal(client = null) {
    const modal = document.getElementById('modalOverlay');
    const title = document.getElementById('modalTitle');
    const form = document.getElementById('entityForm');
    
    if (client) {
        title.textContent = 'Modifier Client';
        document.getElementById('entityId').value = client.id;
        document.getElementById('name').value = client.name;
        document.getElementById('email').value = client.email;
        document.getElementById('phone').value = client.phone;
        document.getElementById('type').value = client.type;
        document.getElementById('city').value = client.city;
        document.getElementById('orders').value = client.orders || 0;
        document.getElementById('address').value = client.address || '';
    } else {
        title.textContent = 'Ajouter Client';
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
    const clients = getData('clients');
    const id = document.getElementById('entityId').value;
    
    const clientData = {
        id: id ? parseInt(id) : generateId('clients'),
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        type: document.getElementById('type').value,
        city: document.getElementById('city').value,
        orders: parseInt(document.getElementById('orders').value) || 0,
        address: document.getElementById('address').value
    };

    if (id) {
        const index = clients.findIndex(c => c.id == id);
        clients[index] = clientData;
    } else {
        clients.push(clientData);
    }

    saveData('clients', clients);
    closeModal();
    renderClientsTable();
}

window.editClient = function(id) {
    const clients = getData('clients');
    const client = clients.find(c => c.id === id);
    if (client) openModal(client);
};

window.deleteClient = function(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
        const clients = getData('clients');
        const newClients = clients.filter(c => c.id !== id);
        saveData('clients', newClients);
        renderClientsTable();
    }
};