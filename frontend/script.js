const API_BASE = '';

// State
let cart = JSON.parse(localStorage.getItem('aurelia_cart')) || [];
let products = [];

// DOM Elements
const cartCount = document.getElementById('cart-count');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total-amount');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    setupHeaderScroll();
    setupScrollAnimations();
    setupChat();
    
    // Load products on index.html
    if (document.getElementById('product-grid')) {
        fetchProducts();
    }

    // Render checkout on checkout.html
    if (document.getElementById('checkout-order-summary')) {
        renderCheckoutSummary();
        setupCheckoutForm();
    }

    // Setup Contact form
    if (document.getElementById('contact-form')) {
        setupContactForm();
    }
});

// Header scroll effect
function setupHeaderScroll() {
    const header = document.querySelector('.site-header');
    if(header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }
}

// Fade-in animations
function setupScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach(element => {
        observer.observe(element);
    });
}

// Fetch Products
async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE}/products`);
        products = await response.json();
        renderProducts();
    } catch (error) {
        console.error('Error fetching products:', error);
    }
}

function renderProducts() {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '';

    products.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'product-card fade-in';
        card.style.transitionDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <div class="product-image-wrapper">
                <img src="${product.image_url}" alt="${product.name}" class="product-image">
                <div class="add-to-cart-overlay">
                    <button class="btn btn-gold" onclick="addToCart(${product.id})" style="width:100%">Add to Cart</button>
                </div>
            </div>
            <h3 class="product-name">${product.name}</h3>
            <p class="product-price">$${product.price.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
        `;
        grid.appendChild(card);
    });
    
    // Trigger observer for new elements
    setupScrollAnimations();
}

// Cart Logic
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    openCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCartDrawer();
}

function saveCart() {
    localStorage.setItem('aurelia_cart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    if (cartCount) {
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = total;
        cartCount.style.display = total > 0 ? 'flex' : 'none';
    }
}

function toggleCart() {
    if (cartDrawer.classList.contains('open')) {
        closeCart();
    } else {
        openCart();
    }
}

function openCart() {
    if(cartDrawer && cartOverlay) {
        cartDrawer.classList.add('open');
        cartOverlay.classList.add('open');
        renderCartDrawer();
    }
}

function closeCart() {
    if(cartDrawer && cartOverlay) {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('open');
    }
}

function renderCartDrawer() {
    if (!cartItemsContainer || !cartTotalEl) return;

    cartItemsContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align:center; margin-top:2rem;">Your cart is empty.</p>';
        cartTotalEl.textContent = '$0.00';
        return;
    }

    cart.forEach(item => {
        total += item.price * item.quantity;
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <img src="${item.image_url}" class="cart-item-image" alt="${item.name}">
            <div class="cart-item-details">
                <h4 class="cart-item-title">${item.name}</h4>
                <p class="cart-item-price">$${item.price.toLocaleString(undefined, {minimumFractionDigits: 2})} x ${item.quantity}</p>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    cartTotalEl.textContent = `$${total.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
}

// Checkout Logic
function renderCheckoutSummary() {
    const summaryContainer = document.getElementById('checkout-order-summary');
    const totalEl = document.getElementById('checkout-total');
    
    let total = 0;
    let html = '<h3>Order Summary</h3><div style="margin-top:1.5rem; display:flex; flex-direction:column; gap:1rem;">';
    
    cart.forEach(item => {
        total += item.price * item.quantity;
        html += `
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid #eee; padding-bottom:0.5rem;">
                <span>${item.name} (x${item.quantity})</span>
                <span>$${(item.price * item.quantity).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
            </div>
        `;
    });
    
    html += `</div>`;
    summaryContainer.innerHTML = html;
    
    if (totalEl) {
        totalEl.textContent = `$${total.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
    }
}

function setupCheckoutForm() {
    const form = document.getElementById('checkout-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (cart.length === 0) {
            alert('Your cart is empty.');
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Processing...';
        submitBtn.disabled = true;

        const formData = new FormData(form);
        const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        const payload = {
            cart: cart.map(item => ({ id: item.id, quantity: item.quantity })),
            total_amount: totalAmount,
            customer_name: formData.get('name'),
            customer_email: formData.get('email')
        };

        try {
            const response = await fetch(`${API_BASE}/process-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            
            if (result.status === 'success') {
                alert(`Payment Successful! Transaction ID: ${result.transaction_id}`);
                cart = [];
                saveCart();
                window.location.href = 'index.html';
            }
        } catch (error) {
            console.error('Payment error:', error);
            alert('An error occurred during payment processing.');
            submitBtn.textContent = 'Pay Now';
            submitBtn.disabled = false;
        }
    });
}

// Contact Form Logic
function setupContactForm() {
    const form = document.getElementById('contact-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;

        const formData = new FormData(form);
        const payload = {
            name: formData.get('name'),
            email: formData.get('email'),
            message: formData.get('message')
        };

        try {
            const response = await fetch(`${API_BASE}/contact-submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            
            alert(result.message);
            form.reset();
        } catch (error) {
            console.error('Contact error:', error);
            alert('Failed to send message.');
        } finally {
            submitBtn.textContent = 'Send Inquiry';
            submitBtn.disabled = false;
        }
    });
}

// Chat Concierge Logic
function setupChat() {
    const chatFab = document.getElementById('chat-fab');
    const chatWindow = document.getElementById('chat-window');
    const closeChatBtn = document.getElementById('close-chat');
    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send-btn');
    const chatMessages = document.getElementById('chat-messages');

    if (!chatFab || !chatWindow) return;

    chatFab.addEventListener('click', () => {
        chatWindow.classList.add('open');
        chatFab.style.transform = 'scale(0)';
    });

    closeChatBtn.addEventListener('click', () => {
        chatWindow.classList.remove('open');
        chatFab.style.transform = 'scale(1)';
    });

    const appendMessage = (text, sender) => {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        msgDiv.textContent = text;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const sendMessage = async () => {
        const text = chatInput.value.trim();
        if (!text) return;

        appendMessage(text, 'user');
        chatInput.value = '';

        try {
            const response = await fetch(`${API_BASE}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            const result = await response.json();
            appendMessage(result.reply, 'bot');
        } catch (error) {
            console.error('Chat error:', error);
            appendMessage('I am currently unable to connect. Please try again later.', 'bot');
        }
    };

    chatSendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}
