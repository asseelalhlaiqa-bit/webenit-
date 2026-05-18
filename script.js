/* =========================
   📦 داتا المنتجات الشاملة لشركة Webenit
========================= */
const products = [
    { name: "iPhone 15 Pro Max", price: 950, category: "الهواتف الخلوية", img: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400" },
    { name: "Samsung Galaxy S24 Ultra", price: 890, category: "الهواتف الخلوية", img: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400" },
    { name: "شاشة ذكية Smart TV 55", price: 320, category: "الأجهزة الكهربائية", img: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400" },
    { name: "تابلت تعليمي ذكي للأطفال", price: 65, category: "الأجهزة التعليمية", img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400" },
    { name: "جهاز بروجيكتور تعليمي HD", price: 120, category: "الأجهزة التعليمية", img: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=400" },
    { name: "Laptop ASUS ROG Gaming", price: 750, category: "الحواسيب المحمولة", img: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400" },
    { name: "Apple iPad Air (M2)", price: 520, category: "الأجهزة اللوحية", img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400" },
    { name: "Xiaomi Redmi Pad Pro", price: 190, category: "الأجهزة اللوحية", img: "https://images.unsplash.com/photo-1589739900243-4b52cd9b104e?w=400" },
    { name: "سماعات لاسلكية Anker P20i", price: 25, category: "الإكسسوارات الإلكترونية", img: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400" }
];

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
let couponUsed = false;
let currentDiscount = 1.0; // 1.0 تعني لا يوجد خصم، 0.5 تعني 50%

/* =========================
   🔄 نظام التنقل بين الصفحات (شغال بالكامل)
========================= */
function showPage(pageId) {
    // إخفاء كل الصفحات
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });

    // إظهار الصفحة المستهدفة
    const target = document.getElementById(`${pageId}-section`);
    if(target) {
        target.classList.add('active');
    } else {
        // لتغطية حالات أسماء الصفحات المركبة
        const altTarget = document.getElementById(pageId);
        if(altTarget) altTarget.classList.add('active');
    }

    // إغلاق السلة تلقائياً عند التنقل
    document.getElementById('cart-sidebar').classList.remove('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* =========================
   🛒 إدارة سلة المشتريات والمفضلة
========================= */
function toggleCart() {
    document.getElementById('cart-sidebar').classList.toggle('active');
}

function enhancedAdd(index) {
    cart.push(products[index]);
    saveData();
    updateCart();
    notify("🛒 تمت إضافة المنتج بنجاح للسلة");
}

function addToWishlist(index) {
    // تلافي التكرار في المفضلة
    if (!wishlist.some(p => p.name === products[index].name)) {
        wishlist.push(products[index]);
        saveData();
        renderWishlist();
        notify("❤️ تمت الإضافة إلى قائمة المفضلة");
    } else {
        notify("📢 المنتج موجود بالفعل في المفضلة");
    }
}

function buyNow(index) {
    cart.push(products[index]);
    saveData();
    updateCart();
    showPage('checkout');
    notify("⚡ تم الانتقال لصفحة إنهاء الدفع مباشرة");
}

function updateCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const totalPriceElement = document.getElementById('total-price');

    cartItemsContainer.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        let finalItemPrice = item.price * currentDiscount;
        total += finalItemPrice;
        cartItemsContainer.innerHTML += `
            <div class="cart-item">
                <div>
                    <h4>${item.name}</h4>
                    <p>${finalItemPrice.toFixed(2)} JOD</p>
                </div>
                <button onclick="removeFromCart(${index})" style="background:none; border:none; color:red; cursor:pointer;"><i class="fa fa-trash"></i></button>
            </div>
        `;
    });

    cartCount.innerText = cart.length;
    totalPriceElement.innerText = total.toFixed(2);
    
    // تحديث صفحة الدفع أيضاً في حال كانت مفتوحة
    updateCheckoutSummary(total);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveData();
    updateCart();
    notify("🗑️ تم حذف المنتج من السلة");
}

function saveData() {
    localStorage.setItem("cart", JSON.stringify(cart));
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
}

/* =========================
   🔍 نظام العرض والبحث الذكي والفلترة
========================= */
function renderProducts(productsArray) {
    const container = document.getElementById('productGridContainer');
    if(!container) return;
    container.innerHTML = '';

    productsArray.forEach((product) => {
        // إيجاد الاندكس الأصلي للمنتج في المصفوفة الأم
        const originalIndex = products.findIndex(p => p.name === product.name);
        
        container.innerHTML += `
            <div class="product-card">
                <div>
                    <span class="category-tag">${product.category}</span>
                    <img src="${product.img}" alt="${product.name}">
                    <h3>${product.name}</h3>
                </div>
                <div>
                    <p class="price">${(product.price * currentDiscount).toFixed(2)} JOD</p>
                    <div class="product-actions">
                        <button class="btn-add-cart" onclick="enhancedAdd(${originalIndex})">إضافة للسلة <i class="fa fa-cart-plus"></i></button>
                        <div class="btn-secondary-actions">
                            <button class="btn-wish" onclick="addToWishlist(${originalIndex})">❤️</button>
                            <button class="btn-buy" onclick="buyNow(${originalIndex})">شراء سريع</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
}

function smartSearch() {
    const input = document.getElementById("searchInput");
    if (!input) return;
    const val = input.value.toLowerCase();
    const filtered = products.filter(p => p.name.toLowerCase().includes(val) || p.category.toLowerCase().includes(val));
    renderProducts(filtered);
}

function filterCategory(categoryName) {
    // تحديث شكل أزرار الفلترة النشطة
    document.querySelectorAll('.filter-btn').forEach(btn => {
        if(btn.innerText === categoryName || (categoryName === 'الكل' && btn.innerText === 'الكل')) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    if (categoryName === 'الكل') {
        renderProducts(products);
    } else {
        const filtered = products.filter(p => p.category === categoryName);
        renderProducts(filtered);
    }
}

function renderWishlist() {
    const container = document.getElementById('wishlistGridContainer');
    if(!container) return;
    container.innerHTML = '';

    if(wishlist.length === 0) {
        container.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:#999;">لم تقم بإضافة أي منتجات للمفضلة بعد.</p>`;
        return;
    }

    wishlist.forEach((product, index) => {
        container.innerHTML += `
            <div class="product-card">
                <img src="${product.img}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p class="price">${product.price} JOD</p>
                <button class="btn-add-cart" onclick="moveFromWishToCart(${index})">نقل إلى السلة 🛒</button>
                <button onclick="removeFromWishlist(${index})" style="margin-top:10px; background:none; border:none; color:#ff4757; cursor:pointer;">حذف</button>
            </div>
        `;
    });
}

function moveFromWishToCart(index) {
    cart.push(wishlist[index]);
    wishlist.splice(index, 1);
    saveData();
    updateCart();
    renderWishlist();
    notify("📦 تم نقل المنتج بنجاح إلى السلة");
}

function removeFromWishlist(index) {
    wishlist.splice(index, 1);
    saveData();
    renderWishlist();
    notify("❌ تم الحذف من المفضلة");
}

/* =========================
   🎟 نظام الكوبونات المطور والدفع
========================= */
function applyCoupon() {
    const input = document.getElementById("couponInput");
    if (!input) return;
    const code = input.value.trim().toUpperCase();

    if (code === "WEBENIT50") {
        if (!couponUsed) {
            couponUsed = true;
            currentDiscount = 0.5; // خصم 50%
            updateCart();
            notify("🎉 رائع! تم تطبيق كود الخصم 50% على كافة المنتجات");
        } else {
            notify("📢 الكوبون تم تطبيقه بالفعل");
        }
    } else {
        notify("❌ عذراً، هذا الكوبون غير صحيح");
    }
}

function goToCheckout() {
    if(cart.length === 0) {
        notify("❌ سلتك فارغة، يرجى إضافة منتجات أولاً");
        return;
    }
    showPage('checkout');
}

function updateCheckoutSummary(totalPrice) {
    const container = document.getElementById('checkout-items-list');
    const finalTotal = document.getElementById('checkout-total-price');
    if(!container || !finalTotal) return;

    container.innerHTML = '';
    cart.forEach(item => {
        container.innerHTML += `<div style="display:flex; justify-content:space-between; margin-bottom:8px;"><span>${item.name}</span> <span>${(item.price * currentDiscount).toFixed(2)} JOD</span></div>`;
    });
    finalTotal.innerText = totalPrice.toFixed(2);
}

function processOrder() {
    const name = document.getElementById('custName').value;
    const phone = document.getElementById('custPhone').value;
    const address = document.getElementById('custAddress').value;

    if(!name || !phone || !address) {
        notify("⚠️ يرجى ملء كافة الحقول لإتمام الشحن!");
        return;
    }

    // هنا تتم عملية نجاح الدفع الوهمية الاحترافية
    notify("🔒 جاري معالجة الدفع الآمن للطلب...");
    
    setTimeout(() => {
        alert(`🎉 تهانينا يا ${name}! تم استلام طلبك بنجاح.\nسيقوم فريق Webenit بالتواصل معك على الرقم ${phone} لشحن الأجهزة لعنوانك: ${address}.`);
        cart = [];
        couponUsed = false;
        currentDiscount = 1.0;
        saveData();
        updateCart();
        showPage('home');
    }, 2000);
}

/* =========================
   🔔 الإشعارات المنبثقة التفاعلية
========================= */
function notify(msg) {
    let n = document.createElement("div");
    n.innerText = msg;
    n.style.position = "fixed";
    n.style.bottom = "30px";
    n.style.left = "30px";
    n.style.background = "linear-gradient(135deg, #ff69b4, #2c3e50)";
    n.style.color = "#fff";
    n.style.padding = "14px 22px";
    n.style.borderRadius = "30px";
    n.style.zIndex = "99999";
    n.style.fontSize = "15px";
    n.style.fontWeight = "bold";
    n.style.boxShadow = "0 10px 30px rgba(255, 105, 180, 0.4)";
    n.style.animation = "fadeIn 0.3s ease";
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 2500);
}

/* تشغيل أولي عند تحميل الصفحة */
window.onload = function() {
    renderProducts(products);
    renderWishlist();
    updateCart();
};