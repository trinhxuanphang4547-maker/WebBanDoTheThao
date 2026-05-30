const continentMap = {
    "argentina": "america",
    "brazil": "america",
    "uruguay": "america",
    "mexico": "america",
    "usa": "america",
    "canada": "america",
    "colombia": "america",
    "chile": "america",
    "peru": "america",
    "ecuador": "america",
    "paraguay": "america",
    "venezuela": "america",
    "costa-rica": "america",
    "panama": "america",

    "france": "europe",
    "germany": "europe",
    "spain": "europe",
    "portugal": "europe",
    "england": "europe",
    "italy": "europe",
    "netherlands": "europe",
    "belgium": "europe",
    "croatia": "europe",
    "serbia": "europe",
    "switzerland": "europe",
    "denmark": "europe",
    "sweden": "europe",
    "norway": "europe",
    "poland": "europe",
    "ukraine": "europe",
    "turkey": "europe",
    "austria": "europe",

    "japan": "asia",
    "south-korea": "asia",
    "saudi-arabia": "asia",
    "qatar": "asia",
    "iran": "asia",
    "iraq": "asia",
    "uae": "asia",
    "china": "asia",

    "morocco": "africa",
    "senegal": "africa",
    "cameroon": "africa",
    "nigeria": "africa",
    "egypt": "africa",
    "algeria": "africa",
    "tunisia": "africa",

    "australia": "oceania"
};

const teams = [
    "argentina", "brazil", "france", "germany", "spain", "portugal", "england", "italy",
    "netherlands", "belgium", "croatia", "uruguay", "mexico", "usa", "canada", "japan",
    "south-korea", "australia", "morocco", "senegal", "cameroon", "nigeria", "egypt",
    "algeria", "tunisia", "saudi-arabia", "qatar", "iran", "iraq", "uae", "china",
    "serbia", "switzerland", "denmark", "sweden", "norway", "poland", "ukraine",
    "turkey", "austria", "colombia", "chile", "peru", "ecuador", "paraguay",
    "venezuela", "costa-rica", "panama"
];

const productsData = teams.map(team => ({
    name: team.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
    price: 2590000,
    img: `images/${team}.png`,
    continent: continentMap[team] || "other"
}));

const products = document.getElementById("products");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const cartSidebar = document.getElementById("cartSidebar");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");

let cart = JSON.parse(localStorage.getItem("wc-cart")) || [];
let currentContinent = "all";
let currentSearch = "";

function getFilteredProducts() {
    return productsData.filter(team => {
        const matchContinent = currentContinent === "all" || team.continent === currentContinent;
        const matchSearch = team.name.toLowerCase().includes(currentSearch);
        return matchContinent && matchSearch;
    });
}

function renderProducts(data) {
    products.innerHTML = "";
    if (data.length === 0) {
        products.innerHTML = `<p style="padding:40px;color:#999;text-align:center;width:100%;">Không tìm thấy đội tuyển nào 😕</p>`;
        return;
    }
    data.forEach(team => {
        products.innerHTML += `
        <div class="card">
            <div class="card-top">
                <img src="${team.img}" alt="${team.name}">
            </div>
            <div class="card-body">
                <div class="team">${team.name}</div>
                <div class="price">${team.price.toLocaleString("vi-VN")}đ</div>
                <button class="btn btn-cart" onclick="addToCart('${team.name}')">
                    <i class="fa-solid fa-cart-plus"></i> Thêm vào giỏ
                </button>
            </div>
        </div>`;
    });
}

// Bộ lọc châu lục
document.querySelectorAll(".continent-btn").forEach(btn => {
    btn.addEventListener("click", function () {
        if (this.id === 'labBtn') return;
        document.querySelectorAll(".continent-btn").forEach(b => b.classList.remove("active"));
        this.classList.add("active");
        currentContinent = this.dataset.continent;
        renderProducts(getFilteredProducts());
    });
});

// Tìm kiếm
document.getElementById("searchInput").addEventListener("input", (e) => {
    currentSearch = e.target.value.toLowerCase();
    renderProducts(getFilteredProducts());
});

function addToCart(name) {
    const product = productsData.find(p => p.name === name);
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    showToast("✅ Đã thêm vào giỏ hàng");
}

function saveCart() {
    localStorage.setItem("wc-cart", JSON.stringify(cart));
    updateCart();
}

function updateCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.innerText = totalItems;
    const totalPrice = cart.reduce((sum, item) => sum + item.quantity * item.price, 0);
    cartTotal.innerText = totalPrice.toLocaleString("vi-VN") + "đ";
    renderCartItems();
}

function renderCartItems() {
    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Giỏ hàng trống</p>";
        return;
    }
    cartItems.innerHTML = "";
    cart.forEach((item, index) => {
        cartItems.innerHTML += `
        <div class="cart-item">
            <img src="${item.img}">
            <div style="flex:1;">
                <h3>${item.name}</h3>
                <p style="color:#dc2626;font-weight:bold;">${item.price.toLocaleString("vi-VN")}đ</p>
                <div class="qty">
                    <button onclick="decrease(${index})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="increase(${index})">+</button>
                    <button onclick="removeItem(${index})" style="margin-left:auto;background:red;color:white;">x</button>
                </div>
            </div>
        </div>`;
    });
}

function increase(index) { cart[index].quantity++; saveCart(); }
function decrease(index) {
    if (cart[index].quantity > 1) cart[index].quantity--;
    else cart.splice(index, 1);
    saveCart();
}
function removeItem(index) { cart.splice(index, 1); saveCart(); }

document.getElementById("cartButton").addEventListener("click", () => {
    cartSidebar.style.right = "0";
    overlay.style.display = "block";
});

function closeCart() {
    cartSidebar.style.right = "-420px";
    overlay.style.display = "none";
}

function checkout() {
    if (cart.length === 0) { alert("Giỏ hàng đang trống!"); return; }
    alert("🎉 Thanh toán thành công!");
    cart = [];
    saveCart();
    closeCart();
}

function showToast(message) {
    toast.innerText = message;
    toast.style.display = "block";
    setTimeout(() => { toast.style.display = "none"; }, 2000);
}

const authModal = document.getElementById("authModal");
function openAuth() { authModal.style.display = "flex"; }
function closeAuth() { authModal.style.display = "none"; }

function register() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    if (!username || !password) { alert("Nhập đầy đủ thông tin!"); return; }
    localStorage.setItem("user", JSON.stringify({ username, password }));
    alert("Đăng ký thành công!");
}

function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const savedUser = JSON.parse(localStorage.getItem("user"));
    if (savedUser && savedUser.username === username && savedUser.password === password) {
        document.getElementById("welcome").innerText = `Xin chào, ${username}`;
    } else {
        alert("Sai tài khoản hoặc mật khẩu!");
    }
}

document.getElementById('labBtn').addEventListener('click', () => {
    document.getElementById('labSection').scrollIntoView({ behavior: 'smooth' });
});
renderProducts(productsData);
updateCart();