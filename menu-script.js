// Menu filtering and cart functionality
document.addEventListener('DOMContentLoaded', function() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuCategories = document.querySelectorAll('.menu-category');
    const categoryHeaders = document.querySelectorAll('.category-group-title');
    const cartItemsEl = document.getElementById('cart-items');
    const cartTotalEl = document.getElementById('cart-total');
    const clearCartBtn = document.getElementById('clear-cart');
    const huaracheForm = document.getElementById('huarache-form');
    let cart = [];
    const savedCart = localStorage.getItem('kingHuaracheCart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
        } catch (error) {
            cart = [];
        }
    }

    function formatCurrency(value) {
        return `$${value.toFixed(2)}`;
    }

    function applyCategoryFilter(selectedCategory) {
        menuCategories.forEach(category => {
            if (selectedCategory === 'all') {
                category.classList.remove('hidden');
            } else {
                const categoryId = category.getAttribute('data-category');
                if (categoryId === selectedCategory) {
                    category.classList.remove('hidden');
                } else {
                    category.classList.add('hidden');
                }
            }
        });

        categoryHeaders.forEach(header => {
            if (selectedCategory === 'all') {
                header.classList.remove('hidden');
            } else {
                const headerCategory = header.getAttribute('data-category');
                if (headerCategory === selectedCategory) {
                    header.classList.remove('hidden');
                } else {
                    header.classList.add('hidden');
                }
            }
        });

        filterButtons.forEach(btn => btn.classList.remove('active'));
        const activeBtn = Array.from(filterButtons).find(btn => btn.getAttribute('data-category') === selectedCategory);
        if (activeBtn) activeBtn.classList.add('active');
    }

    function renderCart() {
        cartItemsEl.innerHTML = '';
        let total = 0;

        cart.forEach((cartItem, index) => {
            total += cartItem.price * cartItem.quantity;
            const li = document.createElement('li');
            li.classList.add('cart-item');
            li.innerHTML = `
                <div class="cart-item-name">${cartItem.name}</div>
                <div class="cart-item-meta">
                    <div class="qty-control">
                        <button class="qty-decrease" data-index="${index}">-</button>
                        <span>${cartItem.quantity}</span>
                        <button class="qty-increase" data-index="${index}">+</button>
                    </div>
                    <strong>${formatCurrency(cartItem.price * cartItem.quantity)}</strong>
                    <button class="remove-item" data-index="${index}">✕</button>
                </div>
            `;
            cartItemsEl.appendChild(li);
        });

        cartTotalEl.textContent = formatCurrency(total);
        localStorage.setItem('kingHuaracheCart', JSON.stringify(cart));

        document.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', () => {
                const index = Number(button.getAttribute('data-index'));
                if (!Number.isNaN(index)) {
                    cart.splice(index, 1);
                    renderCart();
                }
            });
        });

        document.querySelectorAll('.qty-increase').forEach(button => {
            button.addEventListener('click', () => {
                const index = Number(button.getAttribute('data-index'));
                if (!Number.isNaN(index)) {
                    cart[index].quantity += 1;
                    renderCart();
                }
            });
        });

        document.querySelectorAll('.qty-decrease').forEach(button => {
            button.addEventListener('click', () => {
                const index = Number(button.getAttribute('data-index'));
                if (!Number.isNaN(index) && cart[index].quantity > 1) {
                    cart[index].quantity -= 1;
                    renderCart();
                }
            });
        });
    }

    function addItemPhotos() {
        document.querySelectorAll('.menu-item').forEach(menuItem => {
            if (menuItem.querySelector('.item-photo')) return;

            const itemName = menuItem.querySelector('h3')?.textContent?.trim() || 'Food Item';
            const safeName = encodeURIComponent(itemName.replace(/\s+/g, '+').slice(0, 30));
            const photoWrapper = document.createElement('div');
            photoWrapper.className = 'item-photo';

            const img = document.createElement('img');
            img.src = `https://via.placeholder.com/360x200/ffffff/e63946?text=${safeName}`;
            img.alt = itemName;

            photoWrapper.appendChild(img);
            menuItem.insertBefore(photoWrapper, menuItem.firstChild);
        });
    }

    function addToCart(item) {
        const existing = cart.find(ci => ci.name === item.name);
        if (existing) {
            existing.quantity += item.quantity;
        } else {
            cart.push(item);
        }
        renderCart();
    }

    clearCartBtn.addEventListener('click', function() {
        cart = [];
        renderCart();
    });

    const checkoutBtn = document.getElementById('checkout-cart');
    const checkoutSummaryEl = document.getElementById('checkout-summary');

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                alert('Your cart is empty. Add items before checkout.');
                return;
            }

            const orderSummary = cart.map(item => `<li>${item.quantity}x ${item.name} - ${formatCurrency(item.price * item.quantity)}</li>`).join('');
            const total = formatCurrency(cart.reduce((sum, item) => sum + item.price * item.quantity, 0));

            if (checkoutSummaryEl) {
                checkoutSummaryEl.innerHTML = `
                    <h3>Order Summary</h3>
                    <ul>${orderSummary}</ul>
                    <p><strong>Total:</strong> ${total}</p>
                    <p>Thank you for your order! Your selections have been saved locally.</p>
                `;
                checkoutSummaryEl.classList.remove('hidden');
                checkoutSummaryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
                alert(`Checkout summary:\n\n${cart.map(item => `${item.quantity}x ${item.name} - ${formatCurrency(item.price * item.quantity)}`).join('\n')}\n\nTotal: ${total}\n\nThank you!`);
            }

            cart = [];
            renderCart();
        });
    }

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const selectedCategory = this.getAttribute('data-category');

            applyCategoryFilter(selectedCategory);

            // Scroll to first visible section after filter
            setTimeout(() => {
                const target = selectedCategory === 'all'
                    ? document.querySelector('.menu-category:not(.hidden)')
                    : document.querySelector(`.menu-category[data-category="${selectedCategory}"]`);

                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 120);
        });
    });

    // If page opened with hash (from home page), scroll and filter accordingly
    if (window.location.hash) {
        const targetId = window.location.hash.slice(1);
        const targetElement = document.getElementById(targetId);

        if (targetElement) {
            const section = targetElement.closest('.menu-category');
            if (section) {
                const category = section.getAttribute('data-category');
                applyCategoryFilter(category || 'all');
            }

            setTimeout(() => {
                targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }

    const menuAddButtons = document.querySelectorAll('.menu-item .add-btn');
    menuAddButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const itemEl = this.closest('.menu-item');
            if (!itemEl) return;

            const itemName = itemEl.querySelector('h3').textContent;
            const priceText = itemEl.querySelector('.price').textContent.replace('$', '').trim();
            const itemPrice = parseFloat(priceText) || 0;

            if (itemName.toLowerCase().includes('huarache')) return; // skip builder button if any

            addToCart({
                name: itemName,
                price: itemPrice,
                quantity: 1
            });

            this.textContent = '✓ Added!';
            setTimeout(() => {
                this.textContent = 'Add to Order';
            }, 1500);
        });
    });

    // Add customize option for each menu item
    document.querySelectorAll('.menu-item').forEach(menuItem => {
        const customizeBtn = document.createElement('button');
        customizeBtn.className = 'customize-btn';
        customizeBtn.textContent = 'Customize & Add';
        menuItem.appendChild(customizeBtn);

        customizeBtn.addEventListener('click', function() {
            const itemName = menuItem.querySelector('h3').textContent;
            const priceText = menuItem.querySelector('.price').textContent.replace('$', '').trim();
            const itemPrice = parseFloat(priceText) || 0;

            const customDetails = prompt('Enter special instructions (e.g., extra cheese, no onions, spicy):', '');
            if (customDetails === null) return; // canceled

            const orderName = customDetails.trim() ? `${itemName} (${customDetails.trim()})` : itemName;
            addToCart({
                name: orderName,
                price: itemPrice,
                quantity: 1
            });

            customizeBtn.textContent = '✓ Added!';
            setTimeout(() => {
                customizeBtn.textContent = 'Customize & Add';
            }, 1500);
        });
    });

    addItemPhotos();

    if (huaracheForm) {
        huaracheForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const beansSelect = document.getElementById('huarache-beans');
            const salsaSelect = document.getElementById('huarache-salsa');
            const meatSelect = document.getElementById('huarache-meat');
            const sideSelect = document.getElementById('huarache-side');
            const extras = Array.from(document.querySelectorAll('.huarache-extras input[type="checkbox"]:checked'));

            const basePrice = 12.99;
            const salsaPrice = parseFloat(salsaSelect.selectedOptions[0].getAttribute('data-price')) || 0;
            const meatPrice = parseFloat(meatSelect.selectedOptions[0].getAttribute('data-price')) || 0;
            let extraPrice = 0;
            const extraNames = [];

            extras.forEach(extra => {
                const extraVal = parseFloat(extra.getAttribute('data-price')) || 0;
                extraPrice += extraVal;
                extraNames.push(extra.value);
            });

            const totalPrice = basePrice + salsaPrice + meatPrice + extraPrice;
            const itemName = `Huarache: ${beansSelect.value}, ${salsaSelect.value}, ${meatSelect.value}, ${sideSelect.value}` + (extraNames.length ? ` (+${extraNames.join(', ')})` : '');

            addToCart({
                name: itemName,
                price: totalPrice,
                quantity: 1
            });

            huaracheForm.querySelector('button[type="submit"]').textContent = '✓ Added!';
            setTimeout(() => {
                huaracheForm.querySelector('button[type="submit"]').textContent = 'Add Huarache to Cart';
            }, 1500);
        });
    }

    renderCart();
});
