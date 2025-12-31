document.addEventListener('DOMContentLoaded', () => {
    renderCartPage();
});

function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCartPage();
}

function renderCartPage() {
    const cart = getCart();
    const container = document.getElementById('cartItems');
    const summary = document.getElementById('cartSummary');
    const totalEl = document.getElementById('cartTotal');
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket fa-4x mb-3 text-light"></i>
                <p>Votre panier est vide.</p>
                <a href="index.html" class="btn btn-primary mt-3">Découvrir nos produits</a>
            </div>
        `;
        summary.style.display = 'none';
        return;
    }

    summary.style.display = 'block';
    let total = 0;

    container.innerHTML = cart.map((item, index) => {
        const itemPrice = parseFloat(item.price) || 0;
        const itemQty = item.quantity || 1;
        const itemTotal = itemPrice * itemQty;
        total += itemTotal;

        return `
            <div class="cart-item">
                <div class="cart-item-icon">
                    <i class="fas fa-box fa-2x"></i>
                </div>
                <div class="cart-item-info">
                    <h3 class="cart-item-title">${escapeHtml(item.name)}</h3>
                    <p class="text-muted mb-0">${itemPrice.toFixed(2)} € / unité</p>
                </div>
                <div class="cart-actions">
                    <button class="qty-btn" onclick="updateQuantity(${index}, -1)" title="Diminuer">-</button>
                    <span class="qty-display">${itemQty}</span>
                    <button class="qty-btn" onclick="updateQuantity(${index}, 1)" title="Dupliquer / Ajouter">+</button>
                    
                    <span class="price-display">${itemTotal.toFixed(2)} €</span>
                    
                    <button class="remove-btn" onclick="removeItem(${index})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    totalEl.textContent = `Total: ${total.toFixed(2)} €`;
}

function updateQuantity(index, change) {
    const cart = getCart();
    if (cart[index]) {
        cart[index].quantity = (cart[index].quantity || 1) + change;
        if (cart[index].quantity < 1) {
            // If quantity goes below 1, ask to remove
            if(confirm('Voulez-vous retirer cet article du panier ?')) {
                cart.splice(index, 1);
            } else {
                cart[index].quantity = 1; // Revert to 1 if cancelled
            }
        }
        saveCart(cart);
    }
}

function removeItem(index) {
    if(confirm('Voulez-vous supprimer cet article ?')) {
        const cart = getCart();
        cart.splice(index, 1);
        saveCart(cart);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}