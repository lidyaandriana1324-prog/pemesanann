// Konfigurasi Firebase (Ganti dengan config proyek Anda dari Firebase Console)
const firebaseConfig = {
    apiKey: "your-api-key-here",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
};

// Inisialisasi Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Variabel Global
let cart = [];
let total = 0;

// Fungsi untuk Memuat Menu dari Firestore
function loadMenu() {
    db.collection('menu').onSnapshot(snapshot => {
        const menuDiv = document.getElementById('menu');
        menuDiv.innerHTML = ''; // Kosongkan sebelum update
        snapshot.forEach(doc => {
            const item = doc.data();
            const menuItem = document.createElement('div');
            menuItem.className = 'menu-item';
            menuItem.innerHTML = `
                <img src="${item.image || 'https://via.placeholder.com/250x150?text=No+Image'}" alt="${item.name}">
                <h5>${item.name}</h5>
                <p>Kategori: ${item.category}</p>
                <p>Harga: Rp${item.price}</p>
                <button onclick="addToCart('${item.name}', ${item.price})">Tambah ke Keranjang</button>
            `;
            menuDiv.appendChild(menuItem);
        });
    });
}

// Fungsi Tambah ke Keranjang
function addToCart(name, price) {
    cart.push({ name, price });
    total += price;
    updateCart();
}

// Fungsi Update Keranjang
function updateCart() {
    const cartUl = document.getElementById('cart');
    cartUl.innerHTML = cart.map(item => `<li>${item.name} <span>Rp${item.price}</span></li>`).join('');
    document.getElementById('total').textContent = total;
}

// Fungsi Kirim Pesanan
function sendOrder() {
    const tableNumber = document.getElementById('tableNumber').value;
    if (!tableNumber) {
        alert('Masukkan nomor meja!');
        return;
    }
    if (cart.length === 0) {
        alert('Keranjang kosong!');
        return;
    }

    db.collection('orders').add({
        table: parseInt(tableNumber),
        items: cart,
        total: total,
        status: 'pending',
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        alert('Pesanan berhasil dikirim!');
        // Reset keranjang
        cart = [];
        total = 0;
        updateCart();
        document.getElementById('tableNumber').value = '';
    }).catch(error => {
        console.error('Error sending order:', error);
        alert('Gagal mengirim pesanan. Coba lagi.');
    });
}

// Event Listener untuk Tombol Kirim
document.getElementById('sendOrderBtn').addEventListener('click', sendOrder);

// Load Menu saat Halaman Dimuat
document.addEventListener('DOMContentLoaded', loadMenu);