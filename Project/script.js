$(document).ready(function() {
    // 1. Initialize Toast
    const toastEl = document.querySelector('.toast');
    const toast = toastEl ? new bootstrap.Toast(toastEl) : null;

    function showToast(message) {
        if(toast) {
            $('#toast-message').text(message);
            toast.show();
        }
    }

    // 2. Data Source
    const products = [
        { id: 1, name: "Organic Bananas", price: 2.99, category: "fruits-vegetables", image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80", discount: 10 },
        { id: 2, name: "Fresh Strawberries", price: 4.99, category: "fruits-vegetables", image: "https://images.unsplash.com/photo-1543528176-61b239494933?w=400&q=80", discount: 0 },
        { id: 3, name: "Farm Eggs (Dozen)", price: 3.49, category: "dairy-eggs", image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&q=80", discount: 5 },
        { id: 4, name: "Whole Wheat Bread", price: 2.49, category: "bakery", image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&q=80", discount: 0 },
        { id: 5, name: "Organic Milk", price: 4.29, category: "dairy-eggs", image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&q=80", discount: 15 },
        { id: 6, name: "Atlantic Salmon", price: 9.99, category: "meat-seafood", image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&q=80", discount: 10 },
        { id: 7, name: "Fresh Broccoli", price: 1.99, category: "fruits-vegetables", image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&q=80", discount: 0 },
        { id: 8, name: "Greek Yogurt", price: 3.79, category: "dairy-eggs", image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80", discount: 5 },
        { id: 9, name: "Orange Juice", price: 3.99, category: "beverages", image: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&q=80", discount: 0 },
        { id: 10, name: "Chicken Breast", price: 7.99, category: "meat-seafood", image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400&q=80", discount: 5 },
        { id: 11, name: "Croissants (4pk)", price: 3.99, category: "bakery", image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80", discount: 10 },
        { id: 12, name: "Bottled Water (24pk)", price: 4.99, category: "beverages", image: "https://images.unsplash.com/photo-1561041695-d2fadf9f318c?w=400&q=80", discount: 0 }
    ];

    const deals = [
        { id: 101, name: "Weekend Bundle", price: 19.99, originalPrice: 29.99, category: "Special", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80", discount: 33 },
        { id: 102, name: "Meat & Veggies Pack", price: 39.99, originalPrice: 49.99, category: "Special", image: "https://images.unsplash.com/photo-1574856344991-aaa31b6f4ce3?w=400&q=80", discount: 20 },
        { id: 103, name: "Breakfast Special", price: 24.99, originalPrice: 34.99, category: "Special", image: "./Photos/Breakfast.jpg", discount: 29 }
    ];

    // 3. STORAGE & CART LOGIC
    let cart = JSON.parse(localStorage.getItem('superMartCart')) || [];
    let orders = JSON.parse(localStorage.getItem('superMartOrders')) || [];

    function saveCart() {
        localStorage.setItem('superMartCart', JSON.stringify(cart));
        updateCartDisplay();
    }

    function addToCart(id, isDeal = false) {
        const source = isDeal ? deals : products;
        const product = source.find(p => p.id === id);
        
        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.quantity++;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        
        saveCart();
        showToast(`${product.name} added to cart!`);
    }

    // 4. DISPLAY LOGIC
    function updateCartDisplay() {
        // Badge
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        $('#cart-count').text(count);

        // Calculate Totals
        let subtotal = 0;
        cart.forEach(item => {
            const price = item.price * (1 - (item.discount || 0)/100);
            subtotal += price * item.quantity;
        });

        // Update Cart Page Table
        if ($('#cart-items-container').length) {
            if (cart.length === 0) {
                $('#cart-items-container').html('<tr><td colspan="5" class="text-center py-4">Your cart is empty. <a href="categories.html">Start Shopping</a></td></tr>');
            } else {
                let html = '';
                cart.forEach(item => {
                    const price = item.price * (1 - (item.discount || 0)/100);
                    const total = price * item.quantity;
                    html += `
                        <tr>
                            <td>
                                <div class="d-flex align-items-center">
                                    <img src="${item.image}" width="50" class="rounded me-2">
                                    <span>${item.name}</span>
                                </div>
                            </td>
                            <td>$${price.toFixed(2)}</td>
                            <td>
                                <div class="btn-group btn-group-sm">
                                    <button class="btn btn-outline-secondary decrease-btn" data-id="${item.id}">-</button>
                                    <span class="btn btn-light" style="width:40px">${item.quantity}</span>
                                    <button class="btn btn-outline-secondary increase-btn" data-id="${item.id}">+</button>
                                </div>
                            </td>
                            <td>$${total.toFixed(2)}</td>
                            <td><button class="btn btn-sm btn-danger remove-btn" data-id="${item.id}"><i class="fas fa-trash"></i></button></td>
                        </tr>
                    `;
                });
                $('#cart-items-container').html(html);
            }
        }

        // Update Summaries
        const shipping = subtotal > 50 || subtotal === 0 ? 0 : 4.99;
        const tax = subtotal * 0.08;
        const total = subtotal + shipping + tax;

        $('.summary-subtotal').text(subtotal.toFixed(2));
        $('.summary-shipping').text(shipping === 0 ? 'Free' : '$' + shipping.toFixed(2));
        $('.summary-tax').text(tax.toFixed(2));
        $('.summary-total').text(total.toFixed(2));
        
        // Update Side Cart (Checkout)
        if ($('#checkout-side-items').length) {
            let sideHtml = '';
            cart.forEach(item => {
                const price = item.price * (1 - (item.discount || 0)/100);
                sideHtml += `
                    <div class="d-flex justify-content-between mb-2 small">
                        <span>${item.name} (x${item.quantity})</span>
                        <span>$${(price * item.quantity).toFixed(2)}</span>
                    </div>`;
            });
            $('#checkout-side-items').html(sideHtml);
        }
    }

    // 5. RENDER ORDERS PAGE (NEW FUNCTIONALITY)
    function renderOrdersPage() {
        if (!$('#orders-container').length) return;

        if (orders.length === 0) {
            // Default "No orders" message is already in HTML
            return; 
        }

        // Sort orders by date (newest first)
        const reversedOrders = [...orders].reverse();
        let html = '';

        reversedOrders.forEach(order => {
            let itemsHtml = '';
            order.items.forEach(item => {
                itemsHtml += `
                    <div class="d-flex justify-content-between mb-1">
                        <small>${item.name} x ${item.quantity}</small>
                        <small>$${(item.price * (1 - (item.discount||0)/100) * item.quantity).toFixed(2)}</small>
                    </div>
                `;
            });

            html += `
                <div class="card mb-3 shadow-sm border-0">
                    <div class="card-header bg-white d-flex justify-content-between align-items-center">
                        <div>
                            <span class="fw-bold">Order #${order.id}</span>
                            <div class="text-muted small">${order.date}</div>
                        </div>
                        <span class="badge bg-success">Completed</span>
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-8 mb-3">
                                <h6>Items</h6>
                                ${itemsHtml}
                            </div>
                            <div class="col-md-4 border-start">
                                <h6>Summary</h6>
                                <div class="d-flex justify-content-between">
                                    <span>Total:</span>
                                    <span class="fw-bold text-primary">$${order.total}</span>
                                </div>
                                <div class="mt-2">
                                    <small class="text-muted">Shipped to: ${order.shipping.city}, ${order.shipping.state}</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        $('#orders-container').html(html);
    }

    // 6. RENDER PRODUCTS
    function renderProducts(targetSelector, filterCategory = 'all', limit = null) {
        if (!$(targetSelector).length) return;
        
        let filtered = products;
        if (filterCategory !== 'all') filtered = products.filter(p => p.category === filterCategory);
        if (limit) filtered = filtered.slice(0, limit);

        let html = '';
        filtered.forEach(p => {
             const finalPrice = p.price * (1 - (p.discount || 0)/100);
             html += `
                <div class="col-md-3 col-sm-6 mb-4">
                    <div class="product-card card h-100">
                        ${p.discount ? `<div class="discount-badge">-${p.discount}%</div>` : ''}
                        <img src="${p.image}" class="product-img card-img-top">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${p.name}</h5>
                            <p class="text-muted small mb-2">${getCategoryName(p.category)}</p>
                            <div class="mt-auto d-flex justify-content-between align-items-center">
                                <div>${p.discount ? `<small class="text-decoration-line-through text-muted">$${p.price}</small>` : ''} <span class="fw-bold text-primary">$${finalPrice.toFixed(2)}</span></div>
                                <button class="btn btn-primary btn-sm add-cart-btn" data-id="${p.id}"><i class="fas fa-plus"></i></button>
                            </div>
                        </div>
                    </div>
                </div>`;
        });
        $(targetSelector).html(html);
    }

    function getCategoryName(slug) {
        const cats = { 'fruits-vegetables': 'Fruits & Veg', 'dairy-eggs': 'Dairy', 'meat-seafood': 'Meat', 'bakery': 'Bakery', 'beverages': 'Drinks' };
        return cats[slug] || slug;
    }

    // Deals Render
    if ($('#deals-list').length) {
        let html = '';
        deals.forEach(p => {
             html += `
                <div class="col-md-4 mb-4">
                    <div class="card product-card h-100 border-danger">
                        <div class="card-header bg-danger text-white text-center fw-bold">LIMITED TIME DEAL</div>
                        <div class="discount-badge">-${p.discount}%</div>
                        <img src="${p.image}" class="product-img card-img-top">
                        <div class="card-body text-center">
                            <h3>${p.name}</h3>
                            <div class="fs-4 mb-3">
                                <span class="text-decoration-line-through text-muted">$${p.originalPrice}</span>
                                <span class="fw-bold text-danger">$${p.price}</span>
                            </div>
                            <button class="btn btn-danger btn-lg w-100 add-deal-btn" data-id="${p.id}">Add Deal to Cart</button>
                        </div>
                    </div>
                </div>`;
        });
        $('#deals-list').html(html);
    }

    // 7. EVENT LISTENERS
    $(document).on('click', '.add-cart-btn', function() { addToCart($(this).data('id')); });
    $(document).on('click', '.add-deal-btn', function() { addToCart($(this).data('id'), true); });
    
    $(document).on('click', '.remove-btn', function() {
        cart = cart.filter(c => c.id !== $(this).data('id'));
        saveCart();
    });
    
    $(document).on('click', '.increase-btn', function() {
        const item = cart.find(i => i.id === $(this).data('id'));
        if(item) { item.quantity++; saveCart(); }
    });

    $(document).on('click', '.decrease-btn', function() {
        const id = $(this).data('id');
        const item = cart.find(i => i.id === id);
        if(item) { 
            item.quantity--; 
            if(item.quantity <= 0) cart = cart.filter(c => c.id !== id);
            saveCart(); 
        }
    });

    $('#search-btn').click(function(e) { e.preventDefault(); $('#search-results').toggle(); });
    $('.category-filter').change(function() { renderProducts('#category-products', $('input[name="catFilter"]:checked').val()); });

    // 8. CHECKOUT SUBMISSION - SAVE ORDER
    $('#payment-form').submit(function(e) {
        e.preventDefault();
        
        // Calculate total for record
        let subtotal = 0;
        cart.forEach(item => { subtotal += item.price * (1 - (item.discount||0)/100) * item.quantity; });
        const shipping = subtotal > 50 ? 0 : 4.99;
        const total = (subtotal + shipping + (subtotal * 0.08)).toFixed(2);

        // Create Order Object
        const newOrder = {
            id: Math.floor(Math.random() * 90000) + 10000,
            date: new Date().toLocaleDateString(),
            items: [...cart],
            total: total,
            shipping: {
                city: $('input[placeholder="City"]').val() || 'City', // Simple grab
                state: $('select').val() || 'State'
            }
        };

        // Save to History
        orders.push(newOrder);
        localStorage.setItem('superMartOrders', JSON.stringify(orders));

        // Clear Cart
        localStorage.removeItem('superMartCart');
        
        // Redirect
        window.location.href = 'confirmation.html';
    });

    // Initialize
    renderProducts('#featured-products', 'all', 4);
    renderProducts('#category-products', 'all');
    updateCartDisplay();
    renderOrdersPage();
})