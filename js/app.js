/* ═════════════════════════════════════════════════════════════════════════════
   APP INITIALIZATION & EVENT HANDLERS
   ═════════════════════════════════════════════════════════════════════════════ */

// ─────────────────────────────────────────────────────────────────────────────
// UTILITY FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Show toast notification
 */
function showToast(message) {
  const toast = document.createElement('div')
  toast.className =
    'fixed bottom-6 left-4 sm:left-auto sm:right-6 px-6 py-4 rounded-2xl bg-green-900/90 border border-green-600/30 text-green-200 shadow-2xl z-40 fade-in max-w-xs'
  toast.innerHTML = `<div class="flex items-center gap-3"><span class="text-xl">✓</span><span>${message}</span></div>`
  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 3000)
}

/**
 * Adjust color brightness
 */
function adjustColor(color, amount) {
  const hex = color.replace('#', '')
  const r = Math.min(255, parseInt(hex.substr(0, 2), 16) + amount)
  const g = Math.min(255, parseInt(hex.substr(2, 2), 16) + amount)
  const b = Math.min(255, parseInt(hex.substr(4, 2), 16) + amount)
  return `#${r.toString(16).padStart(2, '0')}${g
    .toString(16)
    .padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

// ─────────────────────────────────────────────────────────────────────────────
// EVENT LISTENERS
// ─────────────────────────────────────────────────────────────────────────────

// Category filter
document.querySelectorAll('.category-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document
      .querySelectorAll('.category-btn')
      .forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    currentCategory = btn.dataset.category
    renderProducts()
  })
})

// Search
document.getElementById('search-input').addEventListener('input', (e) => {
  searchTerm = e.target.value
  renderProducts()
})

// Cart button
document.getElementById('cart-btn').addEventListener('click', toggleCart)

// Mobile menu
document.getElementById('mobile-menu-btn').addEventListener('click', () => {
  document.getElementById('mobile-menu').classList.toggle('hidden')
})

// Close mobile menu on link click
document.querySelectorAll('#mobile-menu a').forEach((link) => {
  link.addEventListener('click', () => {
    document.getElementById('mobile-menu').classList.add('hidden')
  })
})

// Contact form
document.getElementById('contact-form').addEventListener('submit', (e) => {
  e.preventDefault()
  document.getElementById('form-success').classList.remove('hidden')
  e.target.reset()
  setTimeout(() => {
    document.getElementById('form-success').classList.add('hidden')
  }, 5000)
})

// Checkout form
document.getElementById('checkout-form').addEventListener('submit', (e) => {
  e.preventDefault()
  document.getElementById('checkout-form').classList.add('hidden')
  document.getElementById('checkout-success').classList.remove('hidden')

  const orderNumber =
    '#' + Math.random().toString(36).substr(2, 9).toUpperCase()
  document.getElementById('order-number').textContent = orderNumber

  shipping = 15
  updateCartSummary()
})

// Close modals on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal()
    closeCheckout()
    if (!document.getElementById('cart-sidebar').classList.contains('hidden')) {
      toggleCart()
    }
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE UI WITH CONFIG
// ─────────────────────────────────────────────────────────────────────────────
function updateUIWithConfig(config = defaultConfig) {
  const storeName = config.store_name || defaultConfig.store_name
  const storeSlogan = config.store_slogan || defaultConfig.store_slogan
  const aboutTitle = config.about_title || defaultConfig.about_title
  const aboutText = config.about_text || defaultConfig.about_text
  const contactPhone = config.contact_phone || defaultConfig.contact_phone
  const contactAddress = config.contact_address || defaultConfig.contact_address

  document.getElementById('nav-store-name').textContent = storeName
  document.getElementById(
    'hero-store-name'
  ).innerHTML = `<span class="accent-gradient">${storeName}</span>`
  document.getElementById('footer-store-name').textContent = storeName
  document.getElementById('hero-slogan').textContent = storeSlogan
  document.getElementById('about-title').textContent = aboutTitle
  document.getElementById('about-text').textContent = aboutText
  document.getElementById('contact-phone').textContent = contactPhone
  document.getElementById('contact-address').textContent = contactAddress
}

// ─────────────────────────────────────────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderProducts()
  updateUIWithConfig(defaultConfig)
})
