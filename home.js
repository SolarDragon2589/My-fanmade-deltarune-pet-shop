// Tên dùng để lưu giỏ hàng trong bộ nhớ cục bộ của trình duyệt.
const basketKey = 'petShopBasket';
// Tham chiếu đến bộ đếm giỏ hàng, nút giỏ hàng và lưới sản phẩm.
const basketCount = document.getElementById('basket-count');
const cartButtons = document.getElementById('cart-button')
const productGrid = document.getElementById('product-grid');

const hoverSound = document.getElementById('hover-sound');
const clickSound = document.getElementById('click-sound');
const backgroundSound = document.getElementById('background-sound');
const lancerCookieSound = document.getElementById('lancer-cookie-sound');

if (hoverSound) hoverSound.volume = 1;
if (clickSound) clickSound.volume = 1;
if (lancerCookieSound) lancerCookieSound.volume = 1;
if (backgroundSound) backgroundSound.volume = 0.15;

const backgroundPositionKey = 'petShopBackgroundPosition';

function saveBackgroundPosition() {
    if (!backgroundSound || !backgroundSound.duration) return;

    sessionStorage.setItem(backgroundPositionKey, JSON.stringify({
        time: backgroundSound.currentTime,
        savedAt: Date.now()
    }));
}

function restoreBackgroundPosition() {
    if (!backgroundSound) return;

    const saved = JSON.parse(sessionStorage.getItem(backgroundPositionKey) || 'null');
    const applyPosition = () => {
        if (saved && Number.isFinite(saved.time)) {
            const elapsed = Math.max(0, (Date.now() - (saved.savedAt || Date.now())) / 1000);
            backgroundSound.currentTime = (saved.time + elapsed) % backgroundSound.duration;
        }
        startBackgroundSound();
    };

    if (backgroundSound.readyState >= 1) {
        applyPosition();
    } else {
        backgroundSound.addEventListener('loadedmetadata', applyPosition, { once: true });
    }
}

function startBackgroundSound() {
    if (!backgroundSound) return;

    backgroundSound.play().catch(() => {});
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
        audioContext.resume();
    }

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

// Browsers require an initial user interaction before audio can play.
function unlockSounds() {
    const audioContext = getUiAudioContext();
    if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume();
    }

    startBackgroundSound();

    [hoverSound, clickSound, lancerCookieSound].forEach((sound) => {
        if (!sound) return;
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
    const control = event.target.closest('button, .nav-links a');
    if (!control || control.contains(event.relatedTarget)) return;
    playSound(hoverSound);
});

document.addEventListener('click', (event) => {
    if (event.target.closest('button, .nav-links a')) {
        playSound(clickSound);
    }
});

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

    if (name === 'Lancer Cookie' && lancerCookieSound) {
        lancerCookieSound.pause();
        lancerCookieSound.currentTime = 0;
        lancerCookieSound.play().catch(() => playFallbackTone(false));
    }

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

const showMoreButton = document.getElementById('show-more-button');
const showLessButton = document.getElementById('show-less-button');
const products = Array.from(productGrid.children);
const itemsPerPage = 6;
let visibleCount = itemsPerPage;

function updateVisibleProducts() {
    products.forEach((product, index) => {
        product.hidden = index >= visibleCount;
    });

    showMoreButton.hidden = visibleCount >= products.length;
    showLessButton.hidden = visibleCount <= itemsPerPage;
}

showMoreButton.addEventListener('click', () => {
    visibleCount = Math.min(visibleCount + itemsPerPage, products.length);
    updateVisibleProducts();
});

showLessButton.addEventListener('click', () => {
    visibleCount = itemsPerPage;
    updateVisibleProducts();
});

updateVisibleProducts();
    

// Hiển thị đúng số lượng đã lưu ngay khi trang được tải.
updateBasketCount();