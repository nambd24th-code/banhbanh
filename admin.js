// Ocean Bakery - Admin Logic
console.log('Admin JS: Initializing...');

const APP_VERSION = '5.4'; // Nâng cấp version để ép load mã mới

const INITIAL_PRODUCTS = [
    { id: 1, name: 'Bánh Kem Dâu Tây', price: 350000, image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&q=80' },
    { id: 2, name: 'Bánh Croissant Bơ', price: 45000, image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80' },
    { id: 3, name: 'Cupcake Việt Quất', price: 35000, image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=600&q=80' },
    { id: 4, name: 'Bánh Tiramisu Ý', price: 65000, image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&q=80' },
    { id: 5, name: 'Macaron Pháp', price: 120000, image: 'https://images.unsplash.com/photo-1569864358642-9d16197022c4?w=600&q=80' }
];

// Khởi tạo dữ liệu
function initAdminStorage() {
    const savedVersion = localStorage.getItem('app_version');
    if (!localStorage.getItem('products') || savedVersion !== APP_VERSION) {
        console.log('Admin: Initializing storage to version', APP_VERSION);
        localStorage.setItem('products', JSON.stringify(INITIAL_PRODUCTS));
        localStorage.setItem('app_version', APP_VERSION);
        // Không clear() toàn bộ để tránh mất tài khoản người dùng
    }
}
initAdminStorage();

// 1. Quản lý Sản phẩm
function renderAdminProducts() {
    console.log('Admin: Rendering product table...');
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const list = document.getElementById('admin-product-list');
    
    if (!list) return;

    if (products.length === 0) {
        list.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:20px;">Chưa có sản phẩm nào trong kho.</td></tr>';
        return;
    }

    list.innerHTML = products.map(p => `
        <tr>
            <td>
                <img src="${p.image}" width="50" height="50" style="object-fit:cover; border-radius:5px;" 
                     onerror="this.onerror=null;this.src='https://placehold.co/100x100?text=${encodeURIComponent(p.name)}'">
            </td>
            <td style="font-weight:500;">${p.name}</td>
            <td style="color:var(--secondary); font-weight:bold;">${Number(p.price).toLocaleString()}đ</td>
            <td>
                <button class="btn btn-remove" 
                        style="padding: 5px 12px; font-size: 0.85rem;" 
                        onclick="window.deleteProduct('${p.id}')">Xóa</button>
            </td>
        </tr>
    `).join('');
}

function deleteProduct(id) {
    console.log('Admin: DEBUG - deleteProduct called with ID:', id);
    if (!id) {
        console.error('Admin: No ID provided to deleteProduct');
        return;
    }
    
    const isConfirmed = window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này khỏi hệ thống?');
    if (!isConfirmed) return;

    try {
        let products = JSON.parse(localStorage.getItem('products')) || [];
        console.log('Admin: Current products before deletion:', products.map(p => p.id));
        
        const initialCount = products.length;
        // Lọc kỹ hơn: so sánh sau khi trim và chuyển về string
        const targetId = String(id).trim();
        const updatedProducts = products.filter(p => String(p.id).trim() !== targetId);
        
        if (updatedProducts.length === initialCount) {
            console.warn('Admin: Product not found for deletion. ID sought:', targetId);
            alert('Không tìm thấy sản phẩm này trong danh sách! (ID: ' + targetId + ')');
            return;
        }

        localStorage.setItem('products', JSON.stringify(updatedProducts));
        console.log('Admin: Success! Remaining products:', updatedProducts.length);
        
        // Cập nhật lại UI ngay lập tức
        renderAdminProducts();
        alert('Đã xóa sản phẩm thành công!');
    } catch (error) {
        console.error('Admin: CRITICAL ERROR during product deletion:', error);
        alert('Lỗi hệ thống: ' + error.message);
    }
}
// Gán toàn cục ngay sau khi định nghĩa
window.deleteProduct = deleteProduct;

function addProduct() {
    const nameInput = document.getElementById('new-name');
    const priceInput = document.getElementById('new-price');
    const fileInput = document.getElementById('new-img');

    const name = nameInput.value.trim();
    const price = priceInput.value;

    if (!name || !price) {
        alert('Vui lòng nhập tên và giá bánh!');
        return;
    }

    const products = JSON.parse(localStorage.getItem('products')) || [];
    const newId = Date.now().toString();

    const handleSave = (imgSrc) => {
        const newProd = {
            id: newId,
            name: name,
            price: Number(price),
            image: imgSrc
        };
        products.push(newProd);
        localStorage.setItem('products', JSON.stringify(products));
        renderAdminProducts();
        
        // Clear form
        nameInput.value = '';
        priceInput.value = '';
        fileInput.value = '';
        alert('Thêm bánh thành công!');
    };

    if (fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => handleSave(e.target.result);
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        handleSave('https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600');
    }
}

// 2. Quản lý Đơn hàng
function renderAdminOrders() {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const list = document.getElementById('admin-order-list');
    if (!list) return;

    list.innerHTML = orders.map(o => `
        <tr>
            <td><span style="background:#e0f2fe; padding:2px 8px; border-radius:10px; font-size:0.8rem;">@${o.account || 'khách'}</span></td>
            <td><b>${o.customer}</b></td>
            <td>${o.address}<br><small>${o.phone}</small></td>
            <td>${o.items.map(i => `${i.name} (x${i.quantity})`).join('<br>')}</td>
            <td>${o.total ? o.total.toLocaleString() : '0'}đ</td>
            <td>
                <select onchange="window.changeStatus('${o.id}', this.value)" style="padding: 5px; border-radius: 5px; border: 1px solid var(--primary); outline:none;">
                    <option value="Đang xử lý" ${o.status === 'Đang xử lý' ? 'selected' : ''}>Đang xử lý</option>
                    <option value="Đang vận chuyển" ${o.status === 'Đang vận chuyển' ? 'selected' : ''}>Đang vận chuyển</option>
                    <option value="Đã giao" ${o.status === 'Đã giao' ? 'selected' : ''}>Đã giao</option>
                </select>
            </td>
            <td><button class="btn btn-remove" onclick="window.deleteOrder('${o.id}')">Xóa</button></td>
        </tr>
    `).join('');
}

function changeStatus(id, newStatus) {
    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders = orders.map(o => String(o.id) === String(id) ? { ...o, status: newStatus } : o);
    localStorage.setItem('orders', JSON.stringify(orders));
    renderAdminOrders();
    renderStats();
}

function deleteOrder(id) {
    if(!window.confirm('Xóa thông tin đơn hàng này vĩnh viễn?')) return;
    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders = orders.filter(o => String(o.id) !== String(id));
    localStorage.setItem('orders', JSON.stringify(orders));
    renderAdminOrders();
    renderStats();
}

// 3. Đăng nhập & Tab
function handleAdminLogin() {
    const user = document.getElementById('admin-user').value;
    const pass = document.getElementById('admin-pass').value;

    if (user === 'admin' && pass === '123456') {
        document.getElementById('login-container').style.display = 'none';
        document.getElementById('dashboard-container').style.display = 'flex';
        renderAdminProducts();
        renderAdminOrders();
        renderStats();
    } else {
        alert('Tài khoản hoặc mật khẩu admin không đúng!');
    }
}

function showTab(tab) {
    const tabs = ['products', 'orders', 'stats'];
    tabs.forEach(t => {
        const el = document.getElementById('tab-' + t);
        if (el) el.style.display = t === tab ? 'block' : 'none';
    });
    
    document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.remove('active'));
    const activeLink = document.querySelector(`.sidebar-nav a[onclick*="${tab}"]`);
    if (activeLink) activeLink.classList.add('active');
}

function renderStats() {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const now = new Date();
    const thisMonthOrders = orders.filter(o => {
        if (!o.date) return false;
        const d = new Date(o.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    const revenue = thisMonthOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    
    const countEl = document.getElementById('stat-count');
    const revenueEl = document.getElementById('stat-revenue');
    if (countEl) countEl.innerText = thisMonthOrders.length;
    if (revenueEl) revenueEl.innerText = revenue.toLocaleString() + ' VNĐ';
}

window.handleAdminLogin = handleAdminLogin;
window.showTab = showTab;
window.addProduct = addProduct;
window.changeStatus = changeStatus;
window.deleteOrder = deleteOrder;
window.renderAdminProducts = renderAdminProducts;
window.renderAdminOrders = renderAdminOrders;
window.renderStats = renderStats;
