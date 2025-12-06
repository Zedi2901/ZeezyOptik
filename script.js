document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // Variabel DOM
    // ----------------------------------------------------
    const cartDrawer = document.getElementById('cart-drawer');
    const cartBtn = document.getElementById('cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartCountSpan = document.getElementById('cart-count');
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalSpan = document.getElementById('cart-total');
    const emptyCartMessage = document.getElementById('empty-cart-message');

    // ----------------------------------------------------
    // Fungsi Utilitas
    // ----------------------------------------------------

    // Format angka ke format Rupiah
    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(number);
    };

    // Mendapatkan keranjang dari LocalStorage
    const getCart = () => {
        const cart = localStorage.getItem('zeezyOptikCart');
        return cart ? JSON.parse(cart) : [];
    };

    // Menyimpan keranjang ke LocalStorage
    const saveCart = (cart) => {
        localStorage.setItem('zeezyOptikCart', JSON.stringify(cart));
    };

    // ----------------------------------------------------
    // Logika UI & Interaksi Keranjang
    // ----------------------------------------------------

    // Memperbarui jumlah item di ikon keranjang (header)
    const updateCartCount = () => {
        const cart = getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountSpan.textContent = totalItems;
    };

    // Menampilkan item di dalam Cart Drawer
    const renderCart = () => {
        const cart = getCart();
        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            emptyCartMessage.style.display = 'block';
            cartTotalSpan.textContent = formatRupiah(0);
            return;
        }

        emptyCartMessage.style.display = 'none';

        cart.forEach(item => {
            const productTotal = item.price * item.quantity;
            total += productTotal;

            const cartItemHTML = `
                <div class="cart-item" data-product-id="${item.id}">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p>${formatRupiah(item.price)} x ${item.quantity}</p>
                        <p>Subtotal: ${formatRupiah(productTotal)}</p>
                    </div>
                    <button class="remove-item-btn" data-product-id="${item.id}">Hapus</button>
                </div>
            `;
            cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
        });

        cartTotalSpan.textContent = formatRupiah(total);
    };

    // Menangani penambahan produk ke keranjang
    const handleAddToCart = (event) => {
        const productCard = event.target.closest('.product-card');
        const name = productCard.getAttribute('data-product-name');
        
        // Mengambil teks harga, menghilangkan 'Rp' dan titik (.), lalu konversi ke integer
        const priceText = productCard.querySelector('.current-price').textContent.replace('Rp', '').replace(/\./g, '');
        const price = parseInt(priceText.trim(), 10);
        
        // Membuat ID produk
        const id = name.toLowerCase().replace(/[^a-z0-9]/g, ''); 
        
        // Ambil URL gambar
        const image = productCard.querySelector('.product-image').src; 

        const cart = getCart();
        const existingItemIndex = cart.findIndex(item => item.id === id);

        if (existingItemIndex > -1) {
            // Jika produk sudah ada, tambahkan kuantitas
            cart[existingItemIndex].quantity += 1;
        } else {
            // Jika produk belum ada, tambahkan item baru
            cart.push({ id, name, price, quantity: 1, image });
        }

        saveCart(cart);
        updateCartCount();
        renderCart(); 
        
        // TIDAK ADA POPUP. Cukup buka keranjang (drawer)
        cartDrawer.classList.add('open'); 
    };

    // Menangani penghapusan produk dari keranjang
    const handleRemoveFromCart = (event) => {
        if (event.target.classList.contains('remove-item-btn')) {
            const idToRemove = event.target.getAttribute('data-product-id');
            let cart = getCart();

            // Hapus item dari array keranjang
            cart = cart.filter(item => item.id !== idToRemove);

            saveCart(cart);
            updateCartCount();
            renderCart(); 
        }
    };
    
    // ----------------------------------------------------
    // Event Listeners
    // ----------------------------------------------------

    // 1. Tombol 'Tambahkan ke Keranjang'
    addToCartButtons.forEach(button => {
        button.addEventListener('click', handleAddToCart);
    });

    // 2. Tombol Ikon Keranjang (Membuka Drawer)
    cartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        renderCart(); // Perbarui konten sebelum dibuka
        cartDrawer.classList.toggle('open');
    });

    // 3. Tombol Tutup di Drawer
    closeCartBtn.addEventListener('click', () => {
        cartDrawer.classList.remove('open');
    });
    
    // 4. Tombol Hapus Item di dalam Drawer
    cartItemsContainer.addEventListener('click', handleRemoveFromCart);


    // Inisialisasi: Muat jumlah item di awal
    updateCartCount();
    renderCart(); 
});