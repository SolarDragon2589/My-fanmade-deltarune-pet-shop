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

const hoverSound = new Audio('./sound/snd_menumove.wav');
const clickSound = new Audio('./sound/select.mp3');
const backgroundSound = new Audio('./sound/3. My Castle Town (DELTARUNE Chapter 2 Soundtrack) - Toby Fox.mp3');

hoverSound.preload = 'auto';
clickSound.preload = 'auto';
backgroundSound.preload = 'auto';
backgroundSound.loop = true;
backgroundSound.volume = 0.15;
hoverSound.volume = 1;
clickSound.volume = 1;

const backgroundPositionKey = 'petShopBackgroundPosition';

function saveBackgroundPosition() {
    if (!backgroundSound.duration) return;

    sessionStorage.setItem(backgroundPositionKey, JSON.stringify({
        time: backgroundSound.currentTime,
        savedAt: Date.now()
    }));
}

function restoreBackgroundPosition() {
    const saved = JSON.parse(sessionStorage.getItem(backgroundPositionKey) || 'null');
    const applyPosition = () => {
        if (saved && Number.isFinite(saved.time)) {
            const elapsed = Math.max(0, (Date.now() - (saved.savedAt || Date.now())) / 1000);
            backgroundSound.currentTime = (saved.time + elapsed) % backgroundSound.duration;
        }
        backgroundSound.play().catch(() => {});
    };

    if (backgroundSound.readyState >= 1) {
        applyPosition();
    } else {
        backgroundSound.addEventListener('loadedmetadata', applyPosition, { once: true });
    }
}

restoreBackgroundPosition();

window.addEventListener('pagehide', saveBackgroundPosition);
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveBackgroundPosition();
});

let uiAudioContext;

function getUiAudioContext() {
    if (!uiAudioContext) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return null;
        uiAudioContext = new AudioContext();
    }

    return uiAudioContext;
}

function playFallbackTone(isClick) {
    const audioContext = getUiAudioContext();
    if (!audioContext) return;

    if (audioContext.state === 'suspended') {
        audioContext.resume().then(() => createFallbackTone(audioContext, isClick)).catch(() => {});
        return;
    }

    createFallbackTone(audioContext, isClick);
}

function createFallbackTone(audioContext, isClick) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(isClick ? 680 : 520, now);
    oscillator.frequency.exponentialRampToValueAtTime(isClick ? 820 : 660, now + 0.07);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.11);
}

function playSound(sound) {
    if (!sound) return;

    const isClick = sound === clickSound;
    if (sound.error || sound.readyState === 0) {
        playFallbackTone(isClick);
        return;
    }

    sound.pause();
    sound.currentTime = 0;
    sound.play().catch(() => playFallbackTone(isClick));
}

function unlockSounds() {
    const audioContext = getUiAudioContext();
    if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume();
    }

    backgroundSound.play().catch(() => {});

    [hoverSound, clickSound].forEach((sound) => {
        sound.play()
            .then(() => {
                sound.pause();
                sound.currentTime = 0;
            })
            .catch(() => {});
    });
}

document.addEventListener('pointerdown', unlockSounds);
document.addEventListener('keydown', unlockSounds);

document.addEventListener('pointerover', (event) => {
    const control = event.target.closest?.('button, .nav-links a');
    if (!control || control.contains(event.relatedTarget)) return;
    playSound(hoverSound);
});

document.addEventListener('click', (event) => {
    if (event.target.closest?.('button, .nav-links a')) {
        playSound(clickSound);
    }
});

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