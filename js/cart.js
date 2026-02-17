/* ═════════════════════════════════════════════════════════════════════════════
   CART MANAGEMENT
   ═════════════════════════════════════════════════════════════════════════════ */

// ─────────────────────────────────────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────────────────────────────────────
let cart = []
let appliedCoupon = null
let discountPercent = 0
let shipping = 0

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE CART DISPLAY
// ─────────────────────────────────────────────────────────────────────────────
function updateCartDisplay() {
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartCountEl = document.getElementById('cart-count')

  if (cartCount > 0) {
    cartCountEl.textContent = cartCount
    cartCountEl.classList.remove('hidden')
    cartCountEl.classList.add('cart-badge')
  } else {
    cartCountEl.classList.add('hidden')
  }

  renderCart()
}

// ─────────────────────────────────────────────────────────────────────────────
// RENDER CART ITEMS
// ─────────────────────────────────────────────────────────────────────────────
function renderCart() {
  const cartItemsEl = document.getElementById('cart-items')
  const cartEmpty = document.getElementById('cart-empty')
  const cartFooter = document.getElementById('cart-footer')

  if (cart.length === 0) {
    cartEmpty.classList.remove('hidden')
    cartFooter.classList.add('hidden')
    cartItemsEl.innerHTML = ''
    return
  }

  cartEmpty.classList.add('hidden')
  cartFooter.classList.remove('hidden')

  cartItemsEl.innerHTML = cart
    .map(
      (item, index) => `
    <div class="bg-white/5 rounded-2xl p-4 border border-orange-500/20 fade-in" style="animation-delay: ${
      index * 0.05
    }s">
      <div class="flex gap-4 mb-3">
        <div class="text-4xl">${item.icon}</div>
        <div class="flex-1">
          <h4 class="font-display font-semibold text-white text-sm">${
            item.name
          }</h4>
          <p class="text-gray-500 text-xs">${item.volume}</p>
          <p class="text-orange-400 font-semibold text-sm mt-1">R$ ${item.price.toFixed(
            2
          )}</p>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 bg-white/5 rounded-lg p-1">
          <button onclick="updateCartItem(${index}, -1)" class="w-7 h-7 flex items-center justify-center rounded hover:bg-white/10 text-gray-400">−</button>
          <span class="w-6 text-center text-white text-sm font-semibold">${
            item.quantity
          }</span>
          <button onclick="updateCartItem(${index}, 1)" class="w-7 h-7 flex items-center justify-center rounded hover:bg-white/10 text-gray-400">+</button>
        </div>
        <div class="text-right">
          <p class="text-gray-400 text-xs">Subtotal</p>
          <p class="font-display font-bold text-orange-400">R$ ${(
            item.price * item.quantity
          ).toFixed(2)}</p>
        </div>
        <button onclick="removeFromCart(${index})" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-red-400 transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      </div>
    </div>
  `
    )
    .join('')

  updateCartSummary()
}

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE CART ITEM QUANTITY
// ─────────────────────────────────────────────────────────────────────────────
function updateCartItem(index, delta) {
  cart[index].quantity += delta
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1)
  }
  updateCartDisplay()
}

// ─────────────────────────────────────────────────────────────────────────────
// REMOVE FROM CART
// ─────────────────────────────────────────────────────────────────────────────
function removeFromCart(index) {
  const item = cart[index]
  cart.splice(index, 1)
  showToast(`${item.name} removido do carrinho`)
  updateCartDisplay()
}

// ─────────────────────────────────────────────────────────────────────────────
// ADD TO CART
// ─────────────────────────────────────────────────────────────────────────────
function addToCart(productId) {
  const product = products.find((p) => p.id === productId)
  if (product) {
    const existing = cart.find((item) => item.id === productId)
    if (existing) {
      existing.quantity++
    } else {
      cart.push({ ...product, quantity: 1 })
    }
    showToast(`${product.name} adicionado!`)
    updateCartDisplay()
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE CART SUMMARY
// ─────────────────────────────────────────────────────────────────────────────
function updateCartSummary() {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )
  const discount = subtotal * discountPercent
  const total = subtotal - discount + shipping

  document.getElementById(
    'subtotal-display'
  ).textContent = `R$ ${subtotal.toFixed(2)}`
  document.getElementById(
    'discount-display'
  ).textContent = `R$ ${discount.toFixed(2)}`
  document.getElementById(
    'shipping-display'
  ).textContent = `R$ ${shipping.toFixed(2)}`
  document.getElementById('total-display').textContent = `R$ ${total.toFixed(
    2
  )}`
}

// ─────────────────────────────────────────────────────────────────────────────
// APPLY COUPON
// ─────────────────────────────────────────────────────────────────────────────
function applyCoupon() {
  const couponCode = document.getElementById('coupon-input').value.toUpperCase()
  const message = document.getElementById('coupon-message')

  if (!couponCode) {
    message.textContent = 'Digite um cupom'
    message.classList.remove('hidden', 'text-green-400')
    message.classList.add('text-red-400')
    return
  }

  if (coupons[couponCode]) {
    appliedCoupon = couponCode
    discountPercent = coupons[couponCode]
    message.textContent = `✓ Cupom ${couponCode} aplicado! Desconto de ${(
      discountPercent * 100
    ).toFixed(0)}%`
    message.classList.remove('hidden', 'text-red-400')
    message.classList.add('text-green-400')
    updateCartSummary()
  } else {
    message.textContent = 'Cupom inválido'
    message.classList.remove('hidden', 'text-green-400')
    message.classList.add('text-red-400')
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DOWNLOAD ORDER SUMMARY
// ─────────────────────────────────────────────────────────────────────────────
function downloadOrder() {
  if (cart.length === 0) return

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )
  const discount = subtotal * discountPercent
  const total = subtotal - discount + shipping

  let content = `PEDIDO - DISTRIBUIDORA BEBIDAS\n`
  content += `Data: ${new Date().toLocaleDateString('pt-BR')}\n\n`
  content += `PRODUTOS:\n`
  content += `${'─'.repeat(50)}\n`

  cart.forEach((item) => {
    content += `${item.name} (${item.volume})\n`
    content += `  Qtd: ${item.quantity} x R$ ${item.price.toFixed(2)} = R$ ${(
      item.price * item.quantity
    ).toFixed(2)}\n`
  })

  content += `${'─'.repeat(50)}\n`
  content += `Subtotal: R$ ${subtotal.toFixed(2)}\n`
  if (discount > 0)
    content += `Desconto (${(discountPercent * 100).toFixed(
      0
    )}%): -R$ ${discount.toFixed(2)}\n`
  content += `Frete: R$ ${shipping.toFixed(2)}\n`
  content += `TOTAL: R$ ${total.toFixed(2)}\n`

  const blob = new Blob([content], { type: 'text/plain' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `pedido_${Date.now()}.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)

  showToast('Resumo baixado com sucesso!')
}

// ─────────────────────────────────────────────────────────────────────────────
// TOGGLE CART SIDEBAR
// ─────────────────────────────────────────────────────────────────────────────
function toggleCart() {
  document.getElementById('cart-sidebar').classList.toggle('hidden')
  document.getElementById('cart-overlay').classList.toggle('hidden')
}

// ─────────────────────────────────────────────────────────────────────────────
// CHECKOUT
// ─────────────────────────────────────────────────────────────────────────────
function checkout() {
  if (cart.length === 0) {
    showToast('Carrinho vazio!')
    return
  }
  document.getElementById('checkout-modal').classList.remove('hidden')
  document.body.style.overflow = 'hidden'
}

// ─────────────────────────────────────────────────────────────────────────────
// CLOSE CHECKOUT
// ─────────────────────────────────────────────────────────────────────────────
function closeCheckout() {
  document.getElementById('checkout-modal').classList.add('hidden')
  document.body.style.overflow = 'auto'
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPLETE ORDER
// ─────────────────────────────────────────────────────────────────────────────
function completeOrder() {
  cart = []
  appliedCoupon = null
  discountPercent = 0
  document.getElementById('coupon-input').value = ''
  updateCartDisplay()
  closeCheckout()
  toggleCart()
  renderProducts()
  showToast('Pedido finalizado com sucesso!')
}
