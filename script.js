/**
 * script.js - Topformula LIA-projekt
 * Hanterar varukorg (localStorage), sidopanel, bildgalleri, antal och sökfunktion.
 */

// 1. Initiera varukorgen från webbläsarens minne eller skapa en tom lista
let cart = JSON.parse(localStorage.getItem('topformula_cart')) || [];

// =========================================
// KUNDVAGN: KÄRNLOGIK (LÄGG TILL, ÄNDRA, TA BORT)
// =========================================

window.addToCart = function(name, price, img, size) {
    const qtyInput = document.querySelector('main .qty-input');
    const quantityToAdd = qtyInput ? parseInt(qtyInput.value) : 1;

    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity += quantityToAdd;
    } else {
        cart.push({
            name: name,
            price: price,
            img: img,
            size: size,
            quantity: quantityToAdd
        });
    }

    saveAndRefresh();
    openCart(); 
};

window.changeCartQty = function(index, delta) {
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    saveAndRefresh();
};

window.removeFromCart = function(index) {
    cart.splice(index, 1);
    saveAndRefresh();
};

function saveAndRefresh() {
    localStorage.setItem('topformula_cart', JSON.stringify(cart));
    renderCart();
}

// =========================================
// UI: RITA UPP VARUKORGEN (HTML-GENERERING)
// =========================================

function renderCart() {
    const listElement = document.getElementById('cart-items-list');
    const badgeElement = document.getElementById('cart-badge');
    const subtotalElement = document.getElementById('cart-subtotal');
    const totalElement = document.getElementById('cart-total-price');
    const titleElement = document.getElementById('cart-title');

    if (!listElement) return;

    listElement.innerHTML = ''; 
    let totalPrice = 0;
    let totalItemsCount = 0;

    cart.forEach((item, index) => {
        totalPrice += item.price * item.quantity;
        totalItemsCount += item.quantity;

        listElement.innerHTML += `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}" onerror="this.src='pro1.jpg'">
                <div class="cart-item-info">
                    <span class="cart-item-remove" onclick="removeFromCart(${index})">✕</span>
                    <h4>${item.name}</h4>
                    <p style="font-size:12px; color:#888;">${item.size}</p>
                    <p class="cart-item-price">${item.price} kr</p>
                    
                    <div class="quantity-selector" style="height:32px; width:90px; margin-top:10px;">
                        <button class="qty-btn" onclick="changeCartQty(${index}, -1)">−</button>
                        <input type="text" value="${item.quantity}" readonly class="qty-input" style="font-size:13px; text-align: center;">
                        <button class="qty-btn" onclick="changeCartQty(${index}, 1)">+</button>
                    </div>
                </div>
            </div>
        `;
    });

    if (badgeElement) {
        badgeElement.innerText = totalItemsCount;
        badgeElement.style.display = totalItemsCount > 0 ? 'block' : 'none';
    }

    if (subtotalElement) subtotalElement.innerText = Math.round(totalPrice) + ' kr';
    if (totalElement) totalElement.innerText = Math.round(totalPrice) + ' kr';
    if (titleElement) titleElement.innerText = `Varukorg (${totalItemsCount})`;
}

// =========================================
// UI: ÖPPNA OCH STÄNG PANELEN
// =========================================

window.openCart = function() {
    const overlay = document.getElementById('cart-overlay');
    const panel = document.getElementById('cart-panel');
    if (overlay && panel) {
        overlay.style.display = 'block';
        setTimeout(() => panel.classList.add('open'), 10);
    }
};

window.closeCart = function() {
    const overlay = document.getElementById('cart-overlay');
    const panel = document.getElementById('cart-panel');
    if (overlay && panel) {
        panel.classList.remove('open');
        setTimeout(() => overlay.style.display = 'none', 300);
    }
};

// =========================================
// PRODUKTSIDA: BILDER OCH MANUELLT ANTAL
// =========================================

window.changeImage = function(element) {
    const mainImage = document.getElementById('main-product-image');
    if (mainImage && element) {
        mainImage.src = element.src; 
    }
    const thumbs = document.querySelectorAll('.product-thumbnails .thumb');
    thumbs.forEach(t => t.classList.remove('active-thumb'));
    element.classList.add('active-thumb');
};

// =========================================
// SÖKFUNKTION (Live-sökning)
// =========================================

const productsData = [
    { name: "Omega-3 Forte 70%", url: "product.html", img: "pro1.jpg" },
    { name: "Magnesium 300 mg", url: "product2.html", img: "pro2.png" },
    { name: "Solbrun Plus", url: "product3.html", img: "pro3.png" },
    { name: "Magnesiumbisglycinat + B6", url: "product4.html", img: "pro4.png" },
    { name: "Multivitamin Man", url: "product5.html", img: "pro5.png" },
    { name: "Multivitamin Kvinna", url: "product6.html", img: "pro6.png" },
    { name: "D-vitamin 2000 IE", url: "product7.html", img: "pro7.png" },
    { name: "Skin Collagen", url: "product8.html", img: "pro8.png" }
];

document.addEventListener('DOMContentLoaded', () => {
    renderCart();
    
    const headerCartBtn = document.querySelector('.header-cart');
    if (headerCartBtn) {
        headerCartBtn.style.cursor = 'pointer';
        headerCartBtn.onclick = openCart;
    }

    const mainQtyInput = document.querySelector('main .qty-input');
    const mainQtyBtns = document.querySelectorAll('main .qty-btn');
    if (mainQtyInput && mainQtyBtns.length >= 2) {
        mainQtyBtns[0].onclick = () => { 
            let val = parseInt(mainQtyInput.value);
            if (val > 1) mainQtyInput.value = val - 1;
        };
        mainQtyBtns[1].onclick = () => { 
            let val = parseInt(mainQtyInput.value);
            mainQtyInput.value = val + 1;
        };
    }

    // --- LOGIK FÖR SÖKFÄLTET ---
    const searchInput = document.querySelector('.header-search input[type="search"]');
    const searchContainer = document.querySelector('.header-search');
    
    if (searchInput && searchContainer) {
        const resultsBox = document.createElement('div');
        resultsBox.id = 'search-results-box';
        resultsBox.style.display = 'none'; 
        searchContainer.appendChild(resultsBox);

        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            resultsBox.innerHTML = ''; 

            if (searchTerm.length > 0) {
                // HÄR ÄR FIXEN:
                // matchar om hela namnet BÖRJAR på sökordet, 
                // ELLER om sökordet kommer direkt efter ett mellanslag (nytt ord i titeln)
                const matchingProducts = productsData.filter(product => {
                    const nameLower = product.name.toLowerCase();
                    return nameLower.startsWith(searchTerm) || nameLower.includes(' ' + searchTerm);
                });

                if (matchingProducts.length > 0) {
                    resultsBox.style.display = 'block'; 
                    
                    matchingProducts.forEach(product => {
                        resultsBox.innerHTML += `
                            <a href="${product.url}" class="search-result-item" style="display: flex; align-items: center; padding: 10px 15px; border-bottom: 1px solid #eee; text-decoration: none; color: #333;">
                                <img src="${product.img}" alt="${product.name}" style="width: 40px; height: 40px; min-width: 40px; object-fit: contain; margin-right: 15px; border-radius: 4px;" onerror="this.src='pro1.jpg'">
                                <span style="font-size: 14px; font-weight: 500;">${product.name}</span>
                            </a>
                        `;
                    });
                } else {
                    resultsBox.style.display = 'block';
                    resultsBox.innerHTML = `<div style="padding: 15px; color: #888; font-size: 14px;">Inga produkter hittades för "${searchTerm}"</div>`;
                }
            } else {
                resultsBox.style.display = 'none';
            }
        });

        document.addEventListener('click', function(e) {
            if (!searchContainer.contains(e.target)) {
                resultsBox.style.display = 'none';
            }
        });
    }
});