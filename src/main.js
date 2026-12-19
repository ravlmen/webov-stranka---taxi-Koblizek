import { initGallery } from './gallery.js'
import { initReservation } from './reservation.js'
import { initGiftVoucherPurchase } from './giftVoucher.js'

const menuButton = document.querySelector('.menu-toggle')
const navigation = document.querySelector('#navigation')
const dropdowns = [...document.querySelectorAll('.dropdown-toggle')]

function closeDropdowns(except) {
  for (const toggle of dropdowns) {
    if (toggle === except) continue
    toggle.setAttribute('aria-expanded', 'false')
    document.getElementById(toggle.getAttribute('aria-controls')).hidden = true
  }
}

for (const toggle of dropdowns) {
  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true'
    closeDropdowns(toggle)
    toggle.setAttribute('aria-expanded', String(!isOpen))
    document.getElementById(toggle.getAttribute('aria-controls')).hidden = isOpen
  })
}

document.addEventListener('click', (event) => {
  if (!event.target.closest('.nav-dropdown')) closeDropdowns()
})
navigation.addEventListener('focusout', (event) => {
  if (!navigation.contains(event.relatedTarget)) closeDropdowns()
})

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false')
  navigation.classList.remove('is-open')
  closeDropdowns()
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true'
  menuButton.setAttribute('aria-expanded', String(!isOpen))
  navigation.classList.toggle('is-open', !isOpen)
})

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu()
})

document.addEventListener('keydown', (event) => {
  const openDropdown = dropdowns.find(toggle => toggle.getAttribute('aria-expanded') === 'true')
  if (event.key === 'Escape' && openDropdown) {
    closeDropdowns()
    openDropdown.focus()
    return
  }
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu()
    menuButton.focus()
  }
})

document.querySelector('#year').textContent = String(new Date().getFullYear())

const reservationForm = document.querySelector('#reservation-form')
if (reservationForm) initReservation(reservationForm)

const giftVoucherForm = document.querySelector('#gift-voucher-form')
if (giftVoucherForm) initGiftVoucherPurchase(giftVoucherForm)

for (const gallery of document.querySelectorAll('.photo-gallery')) {
  initGallery(gallery)
}
