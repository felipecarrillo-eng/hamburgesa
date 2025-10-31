// app.js - manipulación completa del DOM (template, DocumentFragment, delegación, dataset, classList, etc.)

document.addEventListener('DOMContentLoaded', () => {
  // SELECTORES principales
  const productListEl = document.getElementById('product-list');
  const productTemplate = document.getElementById('product-template');
  const addForm = document.getElementById('add-product-form');
  const cartList = document.getElementById('cart-list');
  const cartTotalEl = document.getElementById('cart-total');
  const filterInput = document.getElementById('filter-input');
  const resetFormBtn = document.getElementById('reset-form');
  const clearCartBtn = document.getElementById('clear-cart');
  const checkoutBtn = document.getElementById('checkout');

  // DATA: array inicial de productos
  let productos = [
    { id: cryptoRandomId(), nombre: 'Pizza Pepperoni', precio: 25000, img: 'https://via.placeholder.com/400x300?text=Pizza', desc: 'Deliciosa pizza con pepperoni y queso.' },
    { id: cryptoRandomId(), nombre: 'Hamburguesa Clásica', precio: 18000, img: 'https://via.placeholder.com/400x300?text=Hamburguesa', desc: 'Carne jugosa, queso y aderezos.' },
    { id: cryptoRandomId(), nombre: 'Sushi Mix', precio: 30000, img: 'https://via.placeholder.com/400x300?text=Sushi', desc: 'Selección variada para compartir.' },
    { id: cryptoRandomId(), nombre: 'Ensalada César', precio: 12000, img: 'https://via.placeholder.com/400x300?text=Ensalada', desc: 'Fresca y saludable.' }
  ];

  // Carrito (array de objetos)
  let carrito = [];

  /* ---------- RENDER de productos (DocumentFragment + template) ---------- */
  function renderProductos(list = productos) {
    productListEl.innerHTML = '';
    const frag = document.createDocumentFragment();

    list.forEach(prod => {
      const tpl = productTemplate.content.cloneNode(true);
      const col = tpl.querySelector('div'); // el contenedor .col-md-3
      const card = tpl.querySelector('.product-card');

      // Rellenar datos
      const img = tpl.querySelector('.product-img');
      img.src = prod.img || defaultImage(prod.nombre);
      img.alt = prod.nombre;

      tpl.querySelector('.product-name').textContent = prod.nombre;
      tpl.querySelector('.product-desc').textContent = prod.desc || '';
      tpl.querySelector('.product-price').textContent = `$${prod.precio.toLocaleString()}`;

      // dataset para operaciones (editar, eliminar, agregar)
      card.dataset.id = prod.id;
      card.dataset.price = prod.precio;

      // botones dentro de la tarjeta
      const addBtn = tpl.querySelector('.add-to-cart');
      addBtn.dataset.id = prod.id;

      const editBtn = tpl.querySelector('.edit-product');
      editBtn.dataset.id = prod.id;

      const delBtn = tpl.querySelector('.delete-product');
      delBtn.dataset.id = prod.id;

      frag.appendChild(tpl);
    });

    productListEl.appendChild(frag);
  }

  /* ---------- RENDER carrito ---------- */
  function renderCarrito() {
    cartList.innerHTML = '';
    const frag = document.createDocumentFragment();
    let total = 0;

    carrito.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'list-group-item';
      li.dataset.idx = idx;

      const left = document.createElement('span');
      left.textContent = `${item.nombre} x${item.cantidad}`;

      const right = document.createElement('div');
      right.innerHTML = `<span class="me-3 fw-bold">$${(item.precio * item.cantidad).toLocaleString()}</span>
                         <button class="btn btn-sm btn-outline-danger remove-item" data-idx="${idx}" aria-label="Eliminar ${item.nombre}">Eliminar</button>`;

      li.appendChild(left);
      li.appendChild(right);
      frag.appendChild(li);

      total += item.precio * item.cantidad;
    });

    cartList.appendChild(frag);
    cartTotalEl.textContent = `Total: $${total.toLocaleString()}`;
  }

  /* ---------- Helpers ---------- */
  function cryptoRandomId() {
    // id simple
    return 'p_' + Math.random().toString(36).slice(2,9);
  }
  function defaultImage(name) {
    return `https://via.placeholder.com/400x300?text=${encodeURIComponent(name)}`;
  }

  /* ---------- Formulario: validación + agregar producto (no recarga) ---------- */
  addForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Validación HTML5 + mensajes
    if (!addForm.checkValidity()) {
      addForm.classList.add('was-validated');
      return;
    }

    const formData = new FormData(addForm);
    const nombre = formData.get('name').trim();
    const precio = Number(formData.get('price'));
    const img = formData.get('image').trim();
    const desc = formData.get('desc').trim();

    if (!nombre || isNaN(precio) || precio <= 0) {
      addForm.classList.add('was-validated');
      return;
    }

    const nuevo = {
      id: cryptoRandomId(),
      nombre,
      precio,
      img: img || defaultImage(nombre),
      desc
    };

    // Inserción al inicio del array (para ver cambio inmediato)
    productos.unshift(nuevo);

    // Re-renderizar eficientemente
    renderProductos();
    addForm.reset();
    addForm.classList.remove('was-validated');

    // Llevar foco al primer producto agregado (accesibilidad)
    setTimeout(() => {
      const firstCard = productListEl.querySelector('.product-card');
      if (firstCard) firstCard.focus();
    }, 50);
  });

  // Reset personalizado
  resetFormBtn.addEventListener('click', () => {
    addForm.reset();
    addForm.classList.remove('was-validated');
  });

  /* ---------- Delegación de eventos en la lista de productos ---------- */
  productListEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    // AGREGAR AL CARRITO
    if (btn.classList.contains('add-to-cart')) {
      const id = btn.dataset.id;
      const prod = productos.find(p => p.id === id);
      if (!prod) return;

      // si ya existe en carrito, aumentar cantidad
      const exists = carrito.find(i => i.id === id);
      if (exists) {
        exists.cantidad += 1;
      } else {
        carrito.push({ id: prod.id, nombre: prod.nombre, precio: prod.precio, cantidad: 1 });
      }
      renderCarrito();

      // feedback visual: animación breve
      btn.classList.add('active');
      setTimeout(() => btn.classList.remove('active'), 300);
      return;
    }

    // ELIMINAR PRODUCTO (del catálogo)
    if (btn.classList.contains('delete-product')) {
      const id = btn.dataset.id;
      productos = productos.filter(p => p.id !== id);
      renderProductos();
      return;
    }

    // EDITAR PRODUCTO: rellenamos el formulario para editar (edición simple)
    if (btn.classList.contains('edit-product')) {
      const id = btn.dataset.id;
      const prod = productos.find(p => p.id === id);
      if (!prod) return;

      // rellenar form
      addForm.name.value = prod.nombre;
      addForm.price.value = prod.precio;
      addForm.image.value = prod.img;
      addForm.desc.value = prod.desc || '';

      // Eliminar producto antiguo (al enviar se volverá a crear)
      productos = productos.filter(p => p.id !== id);
      renderProductos();

      // foco al nombre
      addForm.name.focus();
      return;
    }
  });

  /* ---------- Delegación en carrito (eliminar items) ---------- */
  cartList.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.classList.contains('remove-item')) {
      const idx = Number(btn.dataset.idx);
      if (!Number.isFinite(idx)) return;
      carrito.splice(idx, 1);
      renderCarrito();
    }
  });

  /* ---------- Clear cart & checkout ---------- */
  clearCartBtn.addEventListener('click', () => {
    carrito = [];
    renderCarrito();
  });

  checkoutBtn.addEventListener('click', () => {
    if (carrito.length === 0) {
      alert('El carrito está vacío.');
      return;
    }
    // Simulación de checkout
    alert(`Gracias por tu compra. Total: ${cartTotalEl.textContent.replace('Total: ', '')}`);
    carrito = [];
    renderCarrito();
  });

  /* ---------- Filtrado simple (cuando presionas Enter) ---------- */
  filterInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const q = filterInput.value.trim().toLowerCase();
    if (!q) {
      renderProductos();
      return;
    }
    const filtered = productos.filter(p => p.nombre.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q));
    renderProductos(filtered);
  });

  /* ---------- Inicial render ---------- */
  renderProductos();
  renderCarrito();

  /* ---------- Accessibility: keyboard for add-to-cart by pressing Enter on card ---------- */
  productListEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const card = e.target.closest('.product-card');
      if (!card) return;
      // Simula clic al primer botón add-to-cart dentro de la card
      const addBtn = card.querySelector('.add-to-cart');
      if (addBtn) addBtn.click();
    }
  });

});

