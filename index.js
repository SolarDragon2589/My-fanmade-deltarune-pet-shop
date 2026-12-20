fetch('https://dummyjson.com/products')
.then(res => res.json())
.then(res => {
    const containerDiv = document.getElementById('product-grid');
    const showMoreButton = document.getElementById('show-more-button');
    const showLessButton = document.getElementById('show-less-button');
    const products = res.products || [];
    let visibleCount = 6;

    function renderProducts() {
        containerDiv.innerHTML = products.slice(0, visibleCount).map(p => {
            const price = Math.round(p.price);

            return `
                <article class="product" data-name="${p.title}" data-price="${price}">
                    <div class="product-image photo candy-image">
                        <img src="${p.thumbnail}" alt="${p.title}">
                    </div>
                    <div class="product-info">
                        <p class="product-type">SHOP / AVAILABLE ITEM</p>
                        <h3>${p.title}</h3>
                        <p>${p.description}</p>
                        <div class="product-bottom">
                            <strong>${price}G</strong>
                            <span class="price">${price} <small>G</small></span>
                            <button class="add-button" type="button" data-name="${p.title}" data-price="${price}" data-image="${p.thumbnail}" aria-label="Add ${p.title} to basket">+</button>
                        </div>
                    </div>
                </article>`;
        }).join('');

        showMoreButton.hidden = visibleCount >= products.length;
        showLessButton.hidden = visibleCount <= 6;
        showMoreButton.setAttribute('aria-expanded', String(visibleCount > 6));
        showLessButton.setAttribute('aria-expanded', String(visibleCount > 6));
        showLessButton.setAttribute('aria-controls', 'product-grid');
    }

    showMoreButton.addEventListener('click', () => {
        visibleCount = Math.min(visibleCount + 6, products.length);
        renderProducts();
    });

    showLessButton.addEventListener('click', () => {
        visibleCount = 6;
        renderProducts();
    });

    renderProducts();
})
.catch(e => {
    console.log(e);
    document.getElementById('show-more-button').hidden = true;
    document.getElementById('show-less-button').hidden = true;
})


// Tên dùng để lưu giỏ hàng trong bộ nhớ cục bộ của trình duyệt.
const basketKey = 'petShopBasket';
// Tham chiếu đến bộ đếm giỏ hàng, nút giỏ hàng và lưới sản phẩm.
const basketCount = document.getElementById('basket-count');
const cartButtons = document.getElementById('cart-button')
const productGrid = document.getElementById('product-grid');

// Đọc giỏ hàng đã lưu; trả về giỏ rỗng nếu dữ liệu bị thiếu hoặc không hợp lệ.
function getBasket() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(basketKey) || '[]'
        );

        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

// Chuyển mảng giỏ hàng thành JSON và lưu vào bộ nhớ cục bộ.
function saveBasket(items) {
    localStorage.setItem(
        basketKey,
        JSON.stringify(items)
    );
}

// Cộng số lượng của tất cả sản phẩm và hiển thị kết quả trên phần đầu trang.
function updateBasketCount() {
    const items = getBasket();

    const total = items.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
    );

    basketCount.textContent = total;
}

// Thêm sản phẩm vào giỏ hoặc tăng số lượng nếu sản phẩm đã có trong giỏ.
function addToBasket(name, price, image) {
    const items = getBasket();

    const existingItem = items.find(
        (item) => item.name === name
    );

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        items.push({
            name: name,
            price: price,
            quantity: 1,
            image: image
        });
    }

    saveBasket(items);
    updateBasketCount();
}

// Dùng event delegation để nút thêm hoạt động với cả sản phẩm được tải sau.
productGrid.addEventListener('click', (event) => {
    const button = event.target.closest('.add-button');
    if (!button) return;

    const name = button.dataset.name;
    const price = Number(button.dataset.price || 0);
    const image = button.dataset.image;

    if (!name) return;

    addToBasket(name, price, image);
    button.textContent = '✓';

    window.setTimeout(() => {
        button.textContent = '+';
    }, 350);
});

// Mở trang giỏ hàng khi người dùng nhấn nút giỏ hàng ở phần đầu trang.
cartButtons.addEventListener('click', () => {
    window.location.href = './basket.html'
})
    

// Hiển thị đúng số lượng đã lưu ngay khi trang được tải.
updateBasketCount();