/* ═════════════════════════════════════════════════════════════════════════════
   PRODUCTS MANAGEMENT
   ═════════════════════════════════════════════════════════════════════════════ */

// ─────────────────────────────────────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────────────────────────────────────
let currentCategory = 'all'
let searchTerm = ''

// ─────────────────────────────────────────────────────────────────────────────
// RENDER PRODUCTS GRID
// ─────────────────────────────────────────────────────────────────────────────
function renderProducts() {
  const grid = document.getElementById('products-grid')
  let filtered =
    currentCategory === 'all'
      ? products
      : products.filter((p) => p.category === currentCategory)

  if (searchTerm) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }

  grid.innerHTML = filtered
    .map(
      (product, index) => `
    <div class="card-hover bg-white/5 backdrop-blur-sm rounded-3xl p-6 border border-orange-500/20 fade-in" 
         style="animation-delay: ${index * 0.05}s" 
         onclick="openModal(${product.id})">
      <div class="relative mb-4">
        <div class="aspect-square rounded-2xl bg-gradient-to-br from-orange-500/20 to-purple-500/10 flex items-center justify-center">
          <span class="product-icon">${product.icon}</span>
        </div>
        ${
          product.stock < 100
            ? `<div class="absolute top-3 right-3 px-3 py-1 rounded-full bg-red-900/80 text-red-200 text-xs font-medium badge-sale">Estoque baixo</div>`
            : `<div class="absolute top-3 right-3 px-3 py-1 rounded-full bg-orange-900/80 text-orange-200 text-xs font-medium">⭐ ${product.rating}</div>`
        }
      </div>
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs text-gray-500">${product.brand}</span>
          <span class="text-xs text-gray-500">${product.volume}</span>
        </div>
        <h4 class="font-display text-lg font-semibold text-white line-clamp-2">${
          product.name
        }</h4>
        <p class="text-gray-400 text-sm line-clamp-1">${product.description}</p>
        <div class="flex items-center justify-between pt-2">
          <span class="font-display text-2xl font-bold accent-gradient">R$ ${product.price.toFixed(
            2
          )}</span>
          <button class="w-10 h-10 rounded-full bg-orange-500/30 border border-orange-500/50 flex items-center justify-center hover:bg-orange-500/50 transition-colors" onclick="event.stopPropagation(); addToCart(${
            product.id
          })">
            <svg class="w-5 h-5 text-orange-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
          </button>
        </div>
        <div class="mt-3">
          <div class="flex justify-between text-xs text-gray-500 mb-1">
            <span>Estoque</span>
            <span>${product.stock} un</span>
          </div>
          <div class="w-full h-2 rounded-full bg-gray-700 overflow-hidden">
            <div class="stock-bar" style="width: ${Math.min(
              100,
              (product.stock / 100) * 100
            )}%"></div>
          </div>
        </div>
      </div>
    </div>
  `
    )
    .join('')
}

// ─────────────────────────────────────────────────────────────────────────────
// OPEN PRODUCT MODAL
// ─────────────────────────────────────────────────────────────────────────────
function openModal(productId) {
  const product = products.find((p) => p.id === productId)
  if (!product) return

  const modal = document.getElementById('product-modal')
  const content = document.getElementById('modal-content')

  content.innerHTML = `
    <div class="text-center mb-6">
      <div class="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-orange-500/20 to-purple-500/10 mb-4">
        <span class="text-7xl">${product.icon}</span>
      </div>
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-sm">
        ⭐ ${product.rating} | ${product.stock} em estoque
      </div>
    </div>
    
    <h3 class="font-display text-2xl font-bold text-white text-center mb-2">${
      product.name
    }</h3>
    <p class="text-gray-400 text-center mb-6">${product.brand} • ${
    product.volume
  }</p>
    
    <div class="grid grid-cols-3 gap-3 mb-6">
      <div class="bg-white/5 rounded-xl p-3 text-center border border-orange-500/20">
        <div class="text-gray-400 text-xs mb-1">Marca</div>
        <div class="text-white text-sm font-medium">${product.brand}</div>
      </div>
      <div class="bg-white/5 rounded-xl p-3 text-center border border-orange-500/20">
        <div class="text-gray-400 text-xs mb-1">Volume</div>
        <div class="text-white text-sm font-medium">${product.volume}</div>
      </div>
      <div class="bg-white/5 rounded-xl p-3 text-center border border-orange-500/20">
        <div class="text-gray-400 text-xs mb-1">Estoque</div>
        <div class="text-white text-sm font-medium">${product.stock} un</div>
      </div>
    </div>
    
    <p class="text-gray-300 text-sm mb-6 leading-relaxed text-center">${
      product.description
    }</p>
    
    <div class="flex items-center justify-between mb-6">
      <span class="font-display text-3xl font-bold accent-gradient">R$ ${product.price.toFixed(
        2
      )}</span>
      <div class="flex items-center gap-2">
        <button onclick="document.getElementById('modal-qty').value = Math.max(1, parseInt(document.getElementById('modal-qty').value) - 1)" class="w-10 h-10 rounded-full border border-orange-500/30 flex items-center justify-center text-orange-300 hover:bg-orange-500/20">−</button>
        <input type="number" id="modal-qty" value="1" min="1" max="99" class="w-12 text-center bg-white/5 border border-orange-500/20 rounded-lg text-white" onchange="this.value = Math.max(1, Math.min(99, this.value))">
        <button onclick="document.getElementById('modal-qty').value = Math.min(99, parseInt(document.getElementById('modal-qty').value) + 1)" class="w-10 h-10 rounded-full border border-orange-500/30 flex items-center justify-center text-orange-300 hover:bg-orange-500/20">+</button>
      </div>
    </div>
    
    <button onclick="addToCartFromModal(${
      product.id
    })" class="w-full btn-primary py-4 rounded-xl text-white font-semibold shadow-lg flex items-center justify-center gap-2">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
      </svg>
      Adicionar ao Carrinho
    </button>
  `

  modal.classList.remove('hidden')
  document.body.style.overflow = 'hidden'
}

// ─────────────────────────────────────────────────────────────────────────────
// CLOSE MODAL
// ─────────────────────────────────────────────────────────────────────────────
function closeModal() {
  document.getElementById('product-modal').classList.add('hidden')
  document.body.style.overflow = 'auto'
}

// ─────────────────────────────────────────────────────────────────────────────
// ADD TO CART FROM MODAL
// ─────────────────────────────────────────────────────────────────────────────
function addToCartFromModal(productId) {
  const quantity = parseInt(document.getElementById('modal-qty').value) || 1
  const product = products.find((p) => p.id === productId)

  if (product) {
    const existing = cart.find((item) => item.id === productId)
    if (existing) {
      existing.quantity += quantity
    } else {
      cart.push({ ...product, quantity })
    }
    const total = (quantity * product.price).toFixed(2)
    showToast(`${quantity}x ${product.name} - R$ ${total}`)
    updateCartDisplay()
    closeModal()
  }
}
