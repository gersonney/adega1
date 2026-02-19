// 🎯 LÓGICA DA APLICAÇÃO

// State
let cart = []
let deliveryFee = 0
let selectedPayment = null
let currentCategory = 'all'
let orders = []
let storeOpen = true

// Initialize
function init() {
  updateStoreStatus()
  renderProducts()
  updateCartUI()
  loadOrders()
  setInterval(updateStoreStatus, 60000)
}

// Store Status
function updateStoreStatus() {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const timeStr = hours + ':' + minutes

  const openTime = config.openingHours.weekdays.open
  const closeTime = config.openingHours.weekdays.close

  storeOpen = timeStr >= openTime && timeStr < closeTime

  const statusIndicator = document.getElementById('status-indicator')
  const statusText = document.getElementById('status-text')
  const closedOverlay = document.getElementById('closed-overlay')

  if (storeOpen) {
    statusIndicator.className = 'status-dot status-open'
    statusText.textContent = 'Aberto'
    closedOverlay.classList.add('hidden')
  } else {
    statusIndicator.className = 'status-dot status-closed'
    statusText.textContent = 'Fechado'
    closedOverlay.classList.remove('hidden')
  }

  document.getElementById(
    'status-hours'
  ).textContent = `${openTime} - ${closeTime}`
  document.getElementById('closed-message').textContent = config.closedMessage
}

// Render Products
function renderProducts() {
  const grid = document.getElementById('products-grid');
  const filtered = currentCategory === 'all' ? products : products.filter(p => p.category === currentCategory);

  grid.innerHTML = filtered.map((product, index) => {
    const cartItem = cart.find(item => item.id === product.id);
    const quantity = cartItem ? cartItem.quantity : 0;

    return `
      <div class="product-card" style="animation-delay: ${index * 0.05}s">
        ${product.badge ? `<div class="product-badge">${product.badge}</div>` : ''}
        <div class="product-content">
          <div class="product-image">
            <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.style.background='#f3f4f6'; this.style.display='none';">
          </div>
          <h4 class="product-name">${product.name}</h4>
          <p class="product-price">R$ ${product.price.toFixed(2).replace('.', ',')}</p>
          <div class="product-controls">
            <button onclick="decrementFromProduct(${product.id})" class="qty-btn minus">-</button>
            <span class="qty-display">${quantity}</span>
            <button onclick="addToCart(${product.id})" class="qty-btn plus">+</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Filter Category
function filterCategory(category) {
  currentCategory = category
  document.querySelectorAll('.category-btn').forEach((btn) => {
    if (btn.dataset.category === category) {
      btn.classList.add('active')
    } else {
      btn.classList.remove('active')
    }
  })
  renderProducts()
}

// Cart Functions
function addToCart(productId) {
  if (!storeOpen) {
    showToast('Loja fechada. Compras indisponíveis', '🔒')
    return
  }

  const product = products.find((p) => p.id === productId)
  const existing = cart.find((item) => item.id === productId)

  if (existing) {
    existing.quantity++
  } else {
    cart.push({ ...product, quantity: 1 })
  }

  updateCartUI()
  showToast('Produto adicionado!', '✓')
}

function decrementFromProduct(productId) {
  const existing = cart.find((item) => item.id === productId)
  if (existing) {
    existing.quantity--
    if (existing.quantity <= 0) {
      cart = cart.filter((item) => item.id !== productId)
    }
    updateCartUI()
  }
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId)
  updateCartUI()
  showToast('Produto removido', '🗑️')
}

function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  document.getElementById('cart-count').textContent = count

  renderProducts()
  renderCartItems()
  updateCartTotals()
}

function renderCartItems() {
  const container = document.getElementById('cart-items')
  const footer = document.getElementById('cart-footer')

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span>🛒</span>
        <p>Seu carrinho está vazio</p>
      </div>
    `
    footer.classList.add('hidden')
    return
  }

  footer.classList.remove('hidden')
  container.innerHTML = cart
    .map(
      (item) => `
    <div class="cart-item">
      <span class="cart-item-emoji">${item.emoji}</span>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">R$ ${item.price
          .toFixed(2)
          .replace('.', ',')}</div>
      </div>
      <div class="cart-item-controls">
        <button onclick="decrementFromProduct(${
          item.id
        })" class="qty-btn minus">-</button>
        <span class="qty-display">${item.quantity}</span>
        <button onclick="addToCart(${item.id})" class="qty-btn plus">+</button>
      </div>
      <button onclick="removeFromCart(${
        item.id
      })" class="cart-item-delete">🗑️</button>
    </div>
  `
    )
    .join('')
}

function updateCartTotals() {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )
  const total = subtotal + deliveryFee

  document.getElementById('cart-subtotal').textContent = `R$ ${subtotal
    .toFixed(2)
    .replace('.', ',')}`
  document.getElementById('cart-delivery').textContent =
    deliveryFee > 0
      ? `R$ ${deliveryFee.toFixed(2).replace('.', ',')}`
      : 'Calcular'
  document.getElementById('cart-total').textContent = `R$ ${total
    .toFixed(2)
    .replace('.', ',')}`
}

function toggleCart() {
  const overlay = document.getElementById('cart-overlay')
  const sidebar = document.getElementById('cart-sidebar')

  overlay.classList.toggle('hidden')
  sidebar.classList.toggle('open')
}

// Delivery Calculator
function formatCEP(input) {
  let value = input.value.replace(/\D/g, '')
  if (value.length > 5) {
    value = value.slice(0, 5) + '-' + value.slice(5, 8)
  }
  input.value = value
}

function calculateDelivery() {
  const cep = document.getElementById('cep-input').value.replace(/\D/g, '')
  const resultDiv = document.getElementById('delivery-result')

  if (cep.length !== 8) {
    resultDiv.innerHTML =
      '<span style="color: var(--error);">Digite um CEP válido</span>'
    return
  }

  const distance = (parseInt(cep.slice(0, 3)) % 20) + 1
  deliveryFee =
    distance <= 5 ? 5.0 : distance <= 10 ? 8.0 : distance <= 15 ? 12.0 : 15.0

  resultDiv.innerHTML = `<span style="color: var(--success); font-weight: 600;">✓ Entrega: R$ ${deliveryFee
    .toFixed(2)
    .replace('.', ',')} (${30 + distance} min)</span>`
  updateCartTotals()
}

// Checkout
function openCheckout() {
  if (cart.length === 0) {
    showToast('Adicione produtos ao carrinho', '⚠️')
    return
  }
  if (deliveryFee === 0) {
    showToast('Calcule a entrega primeiro', '📍')
    return
  }
  if (!storeOpen) {
    showToast('Loja fechada no momento', '🔒')
    return
  }

  selectedPayment = null
  document.getElementById('pix-section').classList.add('hidden')
  document.getElementById('card-section').classList.add('hidden')
  document
    .querySelectorAll('.payment-btn')
    .forEach((btn) => btn.classList.remove('selected'))

  updateCheckoutTotals()
  document.getElementById('checkout-modal').classList.remove('hidden')
}

function closeCheckout() {
  document.getElementById('checkout-modal').classList.add('hidden')
}

function selectPayment(method) {
  selectedPayment = method

  document.querySelectorAll('.payment-btn').forEach((btn) => {
    if (btn.dataset.method === method) {
      btn.classList.add('selected')
    } else {
      btn.classList.remove('selected')
    }
  })

  document
    .getElementById('pix-section')
    .classList.toggle('hidden', method !== 'pix')
  document
    .getElementById('card-section')
    .classList.toggle('hidden', method !== 'card')
  document
    .getElementById('checkout-discount-row')
    .classList.toggle('hidden', method !== 'pix')

  updateCheckoutTotals()
}

function updateCheckoutTotals() {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )
  const discount = selectedPayment === 'pix' ? subtotal * 0.05 : 0
  const total = subtotal + deliveryFee - discount

  document.getElementById('checkout-subtotal').textContent = `R$ ${subtotal
    .toFixed(2)
    .replace('.', ',')}`
  document.getElementById('checkout-delivery').textContent = `R$ ${deliveryFee
    .toFixed(2)
    .replace('.', ',')}`
  document.getElementById('checkout-discount').textContent = `-R$ ${discount
    .toFixed(2)
    .replace('.', ',')}`
  document.getElementById('checkout-total').textContent = `R$ ${total
    .toFixed(2)
    .replace('.', ',')}`
}

function formatCardNumber(input) {
  let value = input.value.replace(/\D/g, '')
  value = value.replace(/(\d{4})/g, '$1 ').trim()
  input.value = value
}

function formatExpiry(input) {
  let value = input.value.replace(/\D/g, '')
  if (value.length > 2) {
    value = value.slice(0, 2) + '/' + value.slice(2, 4)
  }
  input.value = value
}

function confirmOrder() {
  const address = document.getElementById('checkout-address').value
  const neighborhood = document.getElementById('checkout-neighborhood').value
  const city = document.getElementById('checkout-city').value

  if (!address || !neighborhood || !city) {
    showToast('Preencha o endereço completo', '⚠️')
    return
  }

  if (!selectedPayment) {
    showToast('Selecione a forma de pagamento', '💳')
    return
  }

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )
  const discount = selectedPayment === 'pix' ? subtotal * 0.05 : 0
  const total = subtotal + deliveryFee - discount

  const order = {
    id: 'PED-' + Date.now().toString(36).toUpperCase(),
    items: cart.map((item) => ({
      name: item.name,
      qty: item.quantity,
      price: item.price,
    })),
    total: total,
    paymentMethod: selectedPayment,
    deliveryFee: deliveryFee,
    address: `${address}, ${neighborhood}, ${city}`,
    status: 'pending',
    createdAt: new Date().toLocaleString('pt-BR'),
  }

  orders.push(order)
  saveOrders()

  cart = []
  deliveryFee = 0
  updateCartUI()
  closeCheckout()
  toggleCart()

  showToast(`Pedido ${order.id} confirmado!`, '✓')
  scrollToSection('orders')
}

// Orders Management
function loadOrders() {
  const saved = localStorage.getItem('orders')
  if (saved) {
    orders = JSON.parse(saved)
    renderOrders()
  }
}

function saveOrders() {
  localStorage.setItem('orders', JSON.stringify(orders))
  renderOrders()
}

function renderOrders() {
  const container = document.getElementById('orders-list')

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span>📋</span>
        <p>Você ainda não fez nenhum pedido</p>
      </div>
    `
    return
  }

  const sorted = [...orders].reverse()

  container.innerHTML = sorted
    .map((order, index) => {
      const statusMap = {
        pending: { label: 'Pendente', class: 'status-pending' },
        confirmed: { label: 'Confirmado', class: 'status-confirmed' },
        delivered: { label: 'Entregue', class: 'status-delivered' },
      }

      const status = statusMap[order.status] || statusMap.pending

      return `
      <div class="order-card" style="animation-delay: ${index * 0.05}s">
        <div class="order-header">
          <div>
            <div class="order-id">${order.id}</div>
            <div class="order-date">${order.createdAt}</div>
          </div>
          <span class="status-badge ${
            status.class
          }"><span class="status-dot"></span>${status.label}</span>
        </div>

        <div class="order-items">
          ${order.items
            .map(
              (item) => `
            <div class="order-item-row">
              <span>${item.qty}x ${item.name}</span>
              <span>R$ ${(item.qty * item.price)
                .toFixed(2)
                .replace('.', ',')}</span>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="order-footer">
          <div class="order-meta">
            <span>${
              order.paymentMethod === 'pix' ? '💚 PIX' : '💳 Cartão'
            }</span> • 
            <span>📍 ${order.address.split(',')[0]}</span>
          </div>
          <div class="order-total">R$ ${order.total
            .toFixed(2)
            .replace('.', ',')}</div>
        </div>

        <div class="order-actions">
          <button onclick="updateOrderStatus(${index}, 'confirmed')" class="order-action-btn confirm">Confirmar</button>
          <button onclick="updateOrderStatus(${index}, 'delivered')" class="order-action-btn deliver">Entregue</button>
          <button onclick="deleteOrder(${index})" class="order-action-btn delete">Excluir</button>
        </div>
      </div>
    `
    })
    .join('')
}

function updateOrderStatus(index, newStatus) {
  orders[index].status = newStatus
  saveOrders()
  showToast('Status atualizado!', '✓')
}

function deleteOrder(index) {
  orders.splice(index, 1)
  saveOrders()
  showToast('Pedido excluído', '🗑️')
}

// Utilities
function scrollToSection(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' })
}

function showToast(message, icon) {
  const toast = document.getElementById('toast')
  document.getElementById('toast-message').textContent = message
  document.getElementById('toast-icon').textContent = icon

  toast.classList.add('show')
  setTimeout(() => {
    toast.classList.remove('show')
  }, 2500)
}

// Initialize
init();
