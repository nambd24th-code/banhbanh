// Ocean Bakery - User Logic

const INITIAL_PRODUCTS = [
    { id: 1, name: 'Bánh Kem Dâu Tây', price: 350000, image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&q=80' },
    { id: 2, name: 'Bánh Croissant Bơ', price: 45000, image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80' },
    { id: 3, name: 'Cupcake Việt Quất', price: 35000, image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=600&q=80' },
    { id: 4, name: 'Bánh Tiramisu Ý', price: 65000, image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&q=80' },
    { id: 5, name: 'Macaron Pháp', price: 120000, image: 'https://images.unsplash.com/photo-1569864358642-9d16197022c4?w=600&q=80' }
];

const APP_VERSION = '5.4';
const savedVersion = localStorage.getItem('app_version');

if (!savedVersion || savedVersion !== APP_VERSION) {
    localStorage.clear(); 
    localStorage.setItem('products', JSON.stringify(INITIAL_PRODUCTS));
    localStorage.setItem('app_version', APP_VERSION);
}

let products = JSON.parse(localStorage.getItem('products')) || INITIAL_PRODUCTS;
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('bakery_logged_in')) || null;

// 0. KHỞI TẠO AUTH UI
function initAuthUI() {
    const loginLink = document.getElementById('login-link');
    const userInfo = document.getElementById('user-info');
    const userDisplay = document.getElementById('user-display');

    if (currentUser) {
        if (loginLink) loginLink.style.display = 'none';
        if (userInfo) userInfo.style.display = 'inline-block';
        if (userDisplay) userDisplay.innerText = currentUser.username;
    } else {
        if (loginLink) loginLink.style.display = 'inline-block';
        if (userInfo) userInfo.style.display = 'none';
    }
}

function handleLogout() {
    localStorage.removeItem('bakery_logged_in');
    window.location.reload();
}

// 1. HIỂN THỊ SẢN PHẨM
function renderProducts() {
    const list = document.getElementById('product-list');
    if (!list) return;
    
    list.innerHTML = products.map(p => `
        <div class="product-card">
            <img src="${p.image}" class="product-img" onerror="this.onerror=null;this.src='https://placehold.co/600x400?text=${encodeURIComponent(p.name)}'">
            <div class="product-info">
                <div class="product-name">${p.name}</div>
                <div class="product-price">${Number(p.price).toLocaleString()} VNĐ</div>
                <button class="btn" onclick="addToCart('${p.id}')">Thêm vào giỏ</button>
            </div>
        </div>
    `).join('');
    updateCartCount();
}

// 2. GIỎ HÀNG
function addToCart(id) {
    const product = products.find(p => p.id == id);
    const item = cart.find(i => i.id == id);
    
    if (item) {
        item.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    alert('Đã thêm sản phẩm vào giỏ!');
}

function updateCartCount() {
    const count = document.getElementById('cart-count');
    if (count) count.innerText = cart.reduce((sum, i) => sum + i.quantity, 0);
}

function showCart() {
    const main = document.getElementById('main-content');
    let total = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    
    main.innerHTML = `
        <section class="container">
            <h2 class="section-title">Giỏ hàng của bạn</h2>
            <table class="cart-table">
                <thead>
                    <tr>
                        <th>Sản phẩm</th>
                        <th>Giá</th>
                        <th>Số lượng</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    ${cart.length === 0 ? '<tr><td colspan="4" style="text-align:center">Chưa có món nào cả!</td></tr>' : 
                      cart.map(i => `
                        <tr>
                            <td>${i.name}</td>
                            <td>${Number(i.price).toLocaleString()}</td>
                            <td>${i.quantity}</td>
                            <td><button class="btn btn-remove" onclick="removeFromCart('${i.id}')">Xóa</button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div class="total-section">Tổng cộng: ${total.toLocaleString()} VNĐ</div>
            
            ${cart.length > 0 ? `
            <div class="checkout-form" id="checkout-section">
                <h3>Xác nhận đặt hàng</h3>
                ${!currentUser ? `<p style="color:red; margin-bottom:15px;">Vui lòng <a href="login.html" style="font-weight:bold; color:var(--primary);">Đăng nhập</a> để đặt hàng!</p>` : `
                <div class="form-group"><label>Người nhận</label><input id="name" type="text" placeholder="Họ tên của bạn"></div>
                <div class="form-group"><label>Địa chỉ nhận</label><input id="address" type="text" placeholder="Số nhà, tên đường..."></div>
                <div class="form-group"><label>Số điện thoại</label><input id="phone" type="text" placeholder="09xxxxxxx"></div>
                <button class="btn" onclick="processCheckout()">Xác nhận mua hàng</button>
                `}
            </div>` : ''}
        </section>
    `;
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id != id);
    localStorage.setItem('cart', JSON.stringify(cart));
    showCart();
    updateCartCount();
}

// 3. THANH TOÁN
function processCheckout() {
    if (!currentUser) {
        alert('Bạn cần đăng nhập trước!');
        window.location.href = 'login.html';
        return;
    }

    const name = document.getElementById('name').value.trim();
    const addr = document.getElementById('address').value.trim();
    const phone = document.getElementById('phone').value.trim();

    if (!name || !addr || !phone) return alert('Vui lòng điền đầy đủ thông tin giao hàng!');

    const order = {
        id: Date.now(),
        account: currentUser.username, // Liên kết tài khoản
        customer: name,
        address: addr,
        phone: phone,
        items: cart,
        total: cart.reduce((sum, i) => sum + (i.price * i.quantity), 0),
        status: 'Đang xử lý',
        date: new Date().toISOString()
    };

    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Mua sản phẩm thành công! Cảm ơn bạn đã ủng hộ Tiệm Bánh.');
    showOrders(); // Chuyển đến trang xem đơn hàng ngay
}

function showOrders() {
    if (!currentUser) {
        alert('Vui lòng đăng nhập để xem đơn hàng!');
        window.location.href = 'login.html';
        return;
    }

    const main = document.getElementById('main-content');
    const allOrders = JSON.parse(localStorage.getItem('orders')) || [];
    const myOrders = allOrders.filter(o => o.account === currentUser.username);

    main.innerHTML = `
        <section class="container">
            <h2 class="section-title">Đơn hàng của bạn</h2>
            <div class="orders-list">
                ${myOrders.length === 0 ? '<p style="text-align:center; padding: 20px;">Bạn chưa có đơn hàng nào.</p>' : 
                myOrders.reverse().map(o => `
                    <div class="order-card" style="background: white; padding: 20px; border-radius: 15px; margin-bottom: 20px; box-shadow: var(--shadow);">
                        <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; margin-bottom: 10px;">
                            <span>Mã ĐH: <b>#${o.id}</b></span>
                            <span class="status-badge" style="
                                background: ${o.status === 'Đã giao' ? '#dcfce7' : o.status === 'Đang vận chuyển' ? '#fef9c3' : '#e0f2fe'};
                                color: ${o.status === 'Đã giao' ? '#166534' : o.status === 'Đang vận chuyển' ? '#854d0e' : '#075985'};
                                padding: 2px 10px; border-radius: 20px; font-size: 0.85rem; font-weight: bold;
                            ">${o.status}</span>
                        </div>
                        <div>
                            ${o.items.map(i => `<div style="display:flex; justify-content:space-between; margin: 5px 0;">
                                <span>${i.name} (x${i.quantity})</span>
                                <span>${(i.price * i.quantity).toLocaleString()}đ</span>
                            </div>`).join('')}
                        </div>
                        <div style="margin-top: 10px; border-top: 1px solid #f1f5f9; padding-top: 10px; display: flex; justify-content: space-between; align-items: center;">
                            <span style="font-size: 0.85rem; opacity: 0.7;">Ngày đặt: ${new Date(o.date).toLocaleString('vi-VN')}</span>
                            <div style="text-align: right;">
                                <div style="font-size: 1.1rem; font-weight: bold; color: var(--secondary); mb-2">Tổng: ${o.total.toLocaleString()} VNĐ</div>
                                ${o.status === 'Đang xử lý' ? `
                                    <button class="btn btn-remove" 
                                            style="padding: 4px 10px; font-size: 0.8rem; margin-top: 5px;" 
                                            onclick="cancelOrder('${o.id}')">Hủy đơn hàng</button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div style="text-align: center; margin-top: 20px;">
                <button class="btn" onclick="window.location.reload()">Về Trang Chủ</button>
            </div>
        </section>
    `;
}

function cancelOrder(orderId) {
    if (!confirm('Bạn có chắc chắn muốn hủy đơn hàng này không?')) return;

    let allOrders = JSON.parse(localStorage.getItem('orders')) || [];
    const orderIndex = allOrders.findIndex(o => String(o.id) === String(orderId));

    if (orderIndex === -1) {
        alert('Không tìm thấy đơn hàng!');
        return;
    }

    if (allOrders[orderIndex].status !== 'Đang xử lý') {
        alert('Đơn hàng đang trong quá trình giao hoặc đã hoàn tất, không thể hủy!');
        return;
    }

    // Xóa đơn hàng
    allOrders.splice(orderIndex, 1);
    localStorage.setItem('orders', JSON.stringify(allOrders));
    
    alert('Đã hủy đơn hàng thành công!');
    showOrders(); // Refresh giao diện danh sách đơn hàng
}

// Chạy khởi tạo
initAuthUI();
renderProducts();

// Xuất các hàm ra global để HTML dùng được
window.showCart = showCart;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.processCheckout = processCheckout;
window.showOrders = showOrders;
window.cancelOrder = cancelOrder;
window.handleLogout = handleLogout;
