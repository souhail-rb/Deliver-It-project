document.addEventListener('DOMContentLoaded', () => {
    renderDeliveriesTable();
    setupEventListeners();
});

function getData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function renderDeliveriesTable() {
    const deliveries = getData('deliveries');
    const tbody = document.getElementById('tableBody');
    const search = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('filterStatus').value;
    const driverFilter = document.getElementById('filterDriver').value;

    // Populate driver filter if empty
    const driverSelect = document.getElementById('filterDriver');
    if (driverSelect.options.length <= 1) {
        const users = getData('users');
        const drivers = users.filter(u => u.role === 'Livreur');
        drivers.forEach(d => {
            const opt = document.createElement('option');
            opt.value = d.name;
            opt.textContent = d.name;
            driverSelect.appendChild(opt);
        });
    }

    const filtered = deliveries.filter(delivery => {
        const matchSearch = (delivery.address || '').toLowerCase().includes(search) || 
                          (delivery.orderId || '').toString().includes(search);
        const matchStatus = !statusFilter || delivery.status === statusFilter;
        const matchDriver = !driverFilter || delivery.driver === driverFilter;
        return matchSearch && matchStatus && matchDriver;
    });

    tbody.innerHTML = filtered.map(delivery => `
        <tr>
            <td>#${delivery.id}</td>
            <td>#${delivery.orderId}</td>
            <td>${delivery.driver}</td>
            <td>${delivery.address}</td>
            <td><span class="status-badge ${getStatusBadgeClass(delivery.status)}">${delivery.status}</span></td>
            <td>${new Date(delivery.date).toLocaleDateString()}</td>
            <td>${delivery.duration} min</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn edit" onclick="editDelivery(${delivery.id})"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" onclick="deleteDelivery(${delivery.id})"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
    
    document.getElementById('paginationInfo').textContent = `Affichage ${filtered.length} livraisons`;
}

function getStatusBadgeClass(status) {
    switch(status) {
        case 'Livrée': return 'success';
        case 'En cours': return 'info';
        case 'En attente': return 'warning';
        case 'Échec': return 'danger';
        default: return 'secondary';
    }
}

function setupEventListeners() {
    document.getElementById('addNewBtn').addEventListener('click', () => openModal());
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('entityForm').addEventListener('submit', handleFormSubmit);
    
    document.getElementById('searchInput').addEventListener('input', renderDeliveriesTable);
    document.getElementById('filterStatus').addEventListener('change', renderDeliveriesTable);
    document.getElementById('filterDriver').addEventListener('change', renderDeliveriesTable);
    
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('modalOverlay')) closeModal();
    });
}

function openModal(delivery = null) {
    const modal = document.getElementById('modalOverlay');
    const title = document.getElementById('modalTitle');
    const form = document.getElementById('entityForm');
    
    // Populate Dropdowns
    const orders = getData('orders');
    const users = getData('users');
    const drivers = users.filter(u => u.role === 'Livreur');
    
    const orderSelect = document.getElementById('orderId');
    const driverSelect = document.getElementById('driver');
    
    // Populate Orders (Including Client Name)
    orderSelect.innerHTML = '<option value="">Sélectionner une commande</option>';
    
    // Sort orders by client name to help find clients
    orders.sort((a, b) => (a.clientName || '').localeCompare(b.clientName || ''));

    orders.forEach(order => {
        const option = document.createElement('option');
        option.value = order.id;
        // Display Client Name first, remove "Cmd" prefix
        option.textContent = `${order.clientName || 'Client Inconnu'} - Commande #${order.id} (${order.amount}€)`;
        if (delivery && delivery.orderId == order.id) option.selected = true;
        orderSelect.appendChild(option);
    });

    // Populate Drivers
    driverSelect.innerHTML = '<option value="">Sélectionner un livreur</option>';
    drivers.forEach(driver => {
        const option = document.createElement('option');
        option.value = driver.name;
        option.textContent = driver.name;
        if (delivery && delivery.driver === driver.name) option.selected = true;
        driverSelect.appendChild(option);
    });
    
    if (delivery) {
        title.textContent = 'Modifier Livraison';
        document.getElementById('entityId').value = delivery.id;
        document.getElementById('status').value = delivery.status;
        document.getElementById('duration').value = delivery.duration;
        document.getElementById('address').value = delivery.address;
        document.getElementById('notes').value = delivery.notes || '';
    } else {
        title.textContent = 'Nouvelle Livraison';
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
    const deliveries = getData('deliveries');
    const id = document.getElementById('entityId').value;
    
    const deliveryData = {
        id: id ? parseInt(id) : generateId('deliveries'),
        orderId: document.getElementById('orderId').value,
        driver: document.getElementById('driver').value,
        status: document.getElementById('status').value,
        duration: document.getElementById('duration').value,
        address: document.getElementById('address').value,
        notes: document.getElementById('notes').value,
        date: id ? deliveries.find(d => d.id == id).date : new Date().toISOString()
    };

    if (id) {
        const index = deliveries.findIndex(d => d.id == id);
        deliveries[index] = deliveryData;
    } else {
        deliveries.push(deliveryData);
    }

    saveData('deliveries', deliveries);
    closeModal();
    renderDeliveriesTable();
}

window.editDelivery = function(id) {
    const deliveries = getData('deliveries');
    const delivery = deliveries.find(d => d.id === id);
    if (delivery) openModal(delivery);
};

window.deleteDelivery = function(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette livraison ?')) {
        const deliveries = getData('deliveries');
        const newDeliveries = deliveries.filter(d => d.id !== id);
        saveData('deliveries', newDeliveries);
        renderDeliveriesTable();
    }
};