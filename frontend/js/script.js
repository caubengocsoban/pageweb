// --- AUTHENTICATION ---
async function login(event) {
  event.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const message = document.getElementById('message');

  if (!username || !password) {
    message.style.color = 'red';
    message.innerText = 'Vui lòng nhập đầy đủ thông tin';
    return;
  }

  try {
    const response = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();
    if (response.ok) {
      message.style.color = 'green';
      message.innerText = data.message;
      localStorage.setItem('login', 'true');
      localStorage.setItem('user', JSON.stringify(data.user));
      setTimeout(() => { window.location.href = '/'; }, 500);
    } else {
      message.style.color = 'red';
      message.innerText = data.message;
    }
  } catch (error) {
    message.style.color = 'red';
    message.innerText = 'Lỗi kết nối server';
  }
}

async function register(event) {
  event.preventDefault();
  const username = document.getElementById('regUsername').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const confirmPassword = document.getElementById('regConfirmPassword').value;
  const message = document.getElementById('registerMessage');

  if (!username || !email || !password || !confirmPassword) {
    message.style.color = 'red';
    message.innerText = 'Vui lòng nhập đầy đủ thông tin';
    return;
  }
  if (password !== confirmPassword) {
    message.style.color = 'red';
    message.innerText = 'Mật khẩu xác nhận không khớp';
    return;
  }
  if (password.length < 6) {
    message.style.color = 'red';
    message.innerText = 'Mật khẩu phải có ít nhất 6 ký tự';
    return;
  }

  try {
    const response = await fetch('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, confirmPassword })
    });
    const data = await response.json();
    if (response.ok) {
      message.style.color = 'green';
      message.innerText = data.message;
      showLogin();
    } else {
      message.style.color = 'red';
      message.innerText = data.message;
    }
  } catch (error) {
    message.style.color = 'red';
    message.innerText = 'Lỗi kết nối server';
  }
}

function showLogin() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginTab = document.getElementById('loginTab');
  const registerTab = document.getElementById('registerTab');
  if (loginForm) loginForm.style.display = 'block';
  if (registerForm) registerForm.style.display = 'none';
  if (loginTab) loginTab.classList.add('active');
  if (registerTab) registerTab.classList.remove('active');
}

function showRegister() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginTab = document.getElementById('loginTab');
  const registerTab = document.getElementById('registerTab');
  if (loginForm) loginForm.style.display = 'none';
  if (registerForm) registerForm.style.display = 'block';
  if (loginTab) loginTab.classList.remove('active');
  if (registerTab) registerTab.classList.add('active');
}

function togglePassword(inputId) {
  const input = document.getElementById(inputId);
  if (input) input.type = input.type === 'password' ? 'text' : 'password';
}

function logout() {
  localStorage.removeItem('login');
  localStorage.removeItem('user');
  alert('Đã đăng xuất!');
  window.location.href = '/';
}

// --- CART & PRODUCTS ---
async function addToCart(productId) {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) {
    alert('Vui lòng đăng nhập để thêm vào giỏ hàng');
    window.location.href = 'login.html';
    return;
  }
  try {
    const response = await fetch('/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user.username, productId })
    });
    if (response.ok) {
      alert('Đã thêm vào giỏ hàng');
      updateCartCount();
    }
  } catch (error) {}
}

async function updateCartCount() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) return;
  try {
    const response = await fetch(`/cart?username=${user.username}`);
    if (response.ok) {
      const cart = await response.json();
      let count = cart.reduce((sum, item) => sum + item.quantity, 0);
      let cartCountElement = document.getElementById('cart-count');
      if (cartCountElement) cartCountElement.textContent = count;
    }
  } catch (error) {}
}

async function loadCart() {
  const user = JSON.parse(localStorage.getItem('user'));
  const container = document.getElementById('cart');
  if (!container) return;

  if (!user) {
    container.innerHTML = '<p class="empty-cart">Vui lòng đăng nhập để xem giỏ hàng</p>';
    return;
  }

  try {
    const response = await fetch(`/cart?username=${user.username}`);
    if (response.ok) {
      const cart = await response.json();
      let total = 0;
      container.innerHTML = '';
      if (cart.length === 0) {
        container.innerHTML = '<p class="empty-cart">Giỏ hàng của bạn đang trống</p>';
        const totalElem = document.getElementById('total');
        if (totalElem) totalElem.innerText = 'Tổng tiền: 0đ';
        return;
      }
      cart.forEach(item => {
        if (!item.product) return;
        let cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
          <div class="cart-item-image"><img src="${item.product.image}" onerror="this.src='../images/placeholder.jpg'"></div>
          <div class="cart-item-details">
            <h4>${item.product.name}</h4>
            <p class="cart-item-price">${item.product.price.toLocaleString()}đ</p>
            <div class="quantity-controls">
              <button onclick="updateQuantity(${item.productId}, ${item.quantity - 1})">-</button>
              <span class="quantity">${item.quantity}</span>
              <button onclick="updateQuantity(${item.productId}, ${item.quantity + 1})">+</button>
            </div>
          </div>
          <div class="cart-item-actions"><button onclick="removeItem(${item.productId})" class="remove-btn">❌</button></div>
        `;
        container.appendChild(cartItem);
        total += item.product.price * item.quantity;
      });
      const totalElem = document.getElementById('total');
      if (totalElem) totalElem.innerText = 'Tổng tiền: ' + total.toLocaleString() + 'đ';
    }
  } catch (error) {}
}

async function removeItem(productId) {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) return;
  await fetch(`/cart/${productId}?username=${user.username}`, { method: 'DELETE' });
  loadCart(); updateCartCount();
}

async function updateQuantity(productId, newQuantity) {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) return;
  if (newQuantity <= 0) { removeItem(productId); return; }
  await fetch(`/cart/${productId}?username=${user.username}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity: newQuantity })
  });
  loadCart(); updateCartCount();
}

async function clearCart() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || !confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng?')) return;
  const res = await fetch(`/cart?username=${user.username}`);
  const cart = await res.json();
  for (const item of cart) {
    await fetch(`/cart/${item.productId}?username=${user.username}`, { method: 'DELETE' });
  }
  loadCart(); updateCartCount();
}

// --- CHECKOUT & ORDERS ---
async function checkout() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) return;

  try {
    const cartRes = await fetch(`/cart?username=${user.username}`);
    const cartItems = await cartRes.json();
    if (cartItems.length === 0) return alert('Giỏ hàng trống!');

    const totalAmount = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

    const fullName = prompt('Nhập họ tên người nhận:', user.username);
    if (!fullName) return;
    const phone = prompt('Nhập số điện thoại:');
    if (!phone) return;
    const address = prompt('Nhập địa chỉ giao hàng:');
    if (!address) return;

    const response = await fetch('/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user.username, fullName, phone, address, totalAmount, cartItems })
    });

    if (response.ok) {
      alert('Thanh toán thành công!');
      window.location.href = '/';
    }
  } catch (error) { alert('Lỗi thanh toán'); }
}

async function loadUserOrders() {
  const user = JSON.parse(localStorage.getItem('user'));
  const container = document.getElementById('user-orders');
  if (!container || !user) return;

  try {
    const response = await fetch(`/orders?username=${user.username}`);
    if (response.ok) {
      const orders = await response.json();
      if (orders.length === 0) { container.innerHTML = '<p>Chưa có đơn hàng.</p>'; return; }
      container.innerHTML = orders.map(o => `
        <div style="border:1px solid #eee; padding:10px; margin-bottom:10px; border-radius:8px;">
          <p><strong>Đơn hàng #${o.id}</strong> - ${new Date(o.created_at).toLocaleDateString()}</p>
          <p>Tổng tiền: ${o.total_amount.toLocaleString()}đ</p>
          <div id="user-order-items-${o.id}">
            <button onclick="loadUserOrderItems(${o.id})">Chi tiết</button>
          </div>
        </div>
      `).join('');
    }
  } catch (e) {}
}

async function loadUserOrderItems(orderId) {
  const response = await fetch(`/orders/${orderId}`);
  const items = await response.json();
  const container = document.getElementById(`user-order-items-${orderId}`);
  container.innerHTML = items.map(i => `<div>- ${i.name} x ${i.quantity}</div>`).join('');
}

// --- PRODUCT LOADING & FILTERING ---
let currentPage = 1;
const productsPerPage = 8;
let hasNextPage = true;
let currentMinPrice = 0;
let currentMaxPrice = 999999999;

async function loadProducts(isNewFilter = false) {
  if (isNewFilter) {
    currentPage = 1;
    const containers = document.querySelectorAll('.products, .products-grid');
    containers.forEach(c => c.innerHTML = '');
  }
  try {
    const response = await fetch(`/products?page=${currentPage}&limit=${productsPerPage}&minPrice=${currentMinPrice}&maxPrice=${currentMaxPrice}`);
    if (response.ok) {
      const data = await response.json();
      const containers = document.querySelectorAll('.products, .products-grid');
      
      containers.forEach(container => {
        if (data.products.length === 0 && currentPage === 1) {
          container.innerHTML = '<p class="no-products">Không tìm thấy sản phẩm nào.</p>';
        }
        data.products.forEach(product => {
          const card = document.createElement('div');
          card.className = 'card';
          card.innerHTML = `
            <div onclick="clickImage(${product.id})" style="cursor:pointer;">
              <h3>${product.name}</h3>
              <img src="${product.image}" onerror="this.src='../images/placeholder.jpg'">
              <p class="price">${product.price.toLocaleString()}đ</p>
            </div>
            <button onclick="addToCart(${product.id})">Thêm vào giỏ</button>
          `;
          container.appendChild(card);
        });
      });
      
      hasNextPage = data.pagination.hasNextPage;
      currentPage++;
      const moreBtn = document.querySelector('.more');
      if (moreBtn) moreBtn.style.display = hasNextPage ? 'block' : 'none';
    }
  } catch (error) {}
}

function applyPriceFilter(min, max) {
  currentMinPrice = min;
  currentMaxPrice = max;
  loadProducts(true);
}

async function loadMore() {
  if (hasNextPage) { loadProducts(); }
  else {
    try {
      const response = await fetch('/load-more-products');
      if (response.ok) {
        const data = await response.json();
        if (data.newProductsCount > 0) loadProducts();
        else alert('Đã tải hết sản phẩm!');
      }
    } catch (error) {}
  }
}

function searchItem() {
  let input = document.getElementById('searchInput').value.toLowerCase();
  let items = document.querySelectorAll('.card');
  items.forEach(item => {
    item.style.display = item.textContent.toLowerCase().includes(input) ? '' : 'none';
  });
}

function clickImage(id) { window.location.href = `/product-detail.html?id=${id}`; }

async function loadRecommendations() {
  const container = document.getElementById('recommendation-list');
  if (!container) return;
  try {
    const response = await fetch('/products/recommendations');
    if (response.ok) {
      const products = await response.json();
      container.innerHTML = products.map(p => `
        <div class="recommendation-item">
          <img src="${p.image}" onclick="clickImage(${p.id})" onerror="this.src='../images/placeholder.jpg'" style="cursor:pointer;">
          <div class="rec-info">
            <h5 onclick="clickImage(${p.id})" style="cursor:pointer;">${p.name}</h5>
            <p>${p.price.toLocaleString()}đ</p>
            <button onclick="addToCart(${p.id})">🛒</button>
          </div>
        </div>
      `).join('');
    }
  } catch (error) {}
}

// --- FLOATING PRODUCTS EFFECT ---
async function initFloatingProducts() {
  const container = document.getElementById('floatingProducts');
  if (!container) return;

  try {
    const response = await fetch('/products?limit=15');
    if (response.ok) {
      const data = await response.json();
      container.innerHTML = '';
      data.products.forEach((product) => {
        const img = document.createElement('img');
        img.src = product.image;
        img.className = 'floating-item';
        
        const yPos = Math.random() * 300 + 'px';
        const delay = Math.random() * 15 + 's';
        const duration = 15 + Math.random() * 10 + 's';
        
        img.style.setProperty('--y-pos', yPos);
        img.style.animationDelay = delay;
        img.style.animationDuration = duration;
        
        container.appendChild(img);
      });
    }
  } catch (error) {}
}

// --- SLIDER ---
const sliderImages = ['../images/ao1.avif', '../images/ao2.avif', '../images/dam1.avif', '../images/giay1.avif', '../images/quan1.avif'];
let slideIndex = 0;
function nextSlide() {
  const img = document.getElementById('sliderImage');
  if (!img) return;
  slideIndex = (slideIndex + 1) % sliderImages.length;
  img.src = sliderImages[slideIndex];
}
setInterval(nextSlide, 3000);

// --- ADMIN UTILS ---
async function adminFetch(url, options = {}) {
  const user = JSON.parse(localStorage.getItem('user'));
  const headers = { ...options.headers, 'x-admin-user': 'admin', 'Content-Type': 'application/json' };
  return fetch(url, { ...options, headers });
}

function checkLoginStatus() {
  const loginBtn = document.querySelector('.login-btn');
  const adminLink = document.getElementById('admin-link');
  const dbLink = document.getElementById('database-link');
  const user = JSON.parse(localStorage.getItem('user'));
  if (localStorage.getItem('login') && user) {
    if (loginBtn) { loginBtn.innerHTML = `👤 ${user.username} (Đăng xuất)`; loginBtn.onclick = logout; }
    if (user.username === 'admin') {
      if (adminLink) adminLink.style.display = 'inline';
      if (dbLink) dbLink.style.display = 'inline';
    }
  }
}

function clickHeader() { alert("Chào mừng bạn đến với Fashion & Hub!"); }
function clicklogin() { if (!localStorage.getItem('login')) window.location.href = 'login.html'; }

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.products')) { 
    loadProducts(); 
    loadRecommendations();
    initFloatingProducts();
  }
  if (document.getElementById('cart')) { loadCart(); loadUserOrders(); }
  updateCartCount();
  checkLoginStatus();
});
