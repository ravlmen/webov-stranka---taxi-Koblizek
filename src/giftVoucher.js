export const GIFT_VOUCHER_API_BASE = import.meta.env?.VITE_TAXI_API_BASE
  || 'https://app.taxikoblizek.cz/api'

export function createGiftVoucherApi(fetchImpl = (...args) => globalThis.fetch(...args), base = GIFT_VOUCHER_API_BASE) {
  const request = async (path, options = {}) => {
    let response
    try {
      response = await fetchImpl(`${base}${path}`, {
        ...options,
        credentials: 'omit',
        headers: options.body === undefined ? options.headers : { 'Content-Type': 'application/json', ...options.headers },
      })
    } catch (error) {
      throw Object.assign(new Error('Spojení s objednávkovou aplikací není dostupné.'), { cause: error })
    }
    let result
    try {
      result = await response.json()
    } catch (error) {
      throw Object.assign(new Error('Aplikace vrátila neplatnou odpověď.'), { cause: error, status: response.status })
    }
    if (!response.ok) {
      throw Object.assign(new Error(result.error ?? 'Požadavek se nepodařilo dokončit.'), { status: response.status })
    }
    return result
  }
  return {
    getTerms: () => request('/terms/current'),
    purchase: (body) => request('/vouchers/purchase', { method: 'POST', body: JSON.stringify(body) }),
  }
}

export function submitGpCheckout(action, fields, documentRef) {
  if (!action || !fields || typeof fields !== 'object') throw new Error('Platební brána vrátila neplatné údaje.')
  const url = new URL(action)
  if (!['https://3dsecure.gpwebpay.com', 'https://test.3dsecure.gpwebpay.com'].includes(url.origin)
    || url.pathname !== '/pgw/order.do' || url.username || url.password || url.search || url.hash) {
    throw new Error('Platební brána vrátila nepovolenou adresu.')
  }
  const form = documentRef.createElement('form')
  form.method = 'POST'
  form.action = url.href
  for (const [name, value] of Object.entries(fields)) {
    if (typeof value !== 'string') continue
    const input = documentRef.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.append(input)
  }
  documentRef.body.append(form)
  form.submit()
}

export function initGiftVoucherPurchase(form, {
  api = createGiftVoucherApi(),
  documentRef = globalThis.document,
  locationRef = globalThis.location,
} = {}) {
  const amount = form.querySelector('#gift-voucher-amount')
  const presets = form.querySelector('#gift-voucher-presets')
  const purchaserEmail = form.querySelector('#gift-voucher-email')
  const recipientName = form.querySelector('#gift-voucher-recipient')
  const recipientMessage = form.querySelector('#gift-voucher-message')
  const termsPanel = form.querySelector('#gift-voucher-terms')
  const termsTitle = form.querySelector('#gift-voucher-terms-title')
  const termsContent = form.querySelector('#gift-voucher-terms-content')
  const accepted = form.querySelector('#gift-voucher-accepted')
  const acceptedLabel = form.querySelector('#gift-voucher-accepted-label')
  const total = form.querySelector('#gift-voucher-total')
  const previewTotal = form.querySelector('#gift-voucher-total-preview')
  const previewArt = form.querySelector('#gift-voucher-preview-art')
  const previewImage = form.querySelector('#gift-voucher-preview-image')
  const previewPersonalization = form.querySelector('#gift-voucher-preview-personalization')
  const previewImprint = form.querySelector('#gift-voucher-preview-imprint')
  const previewImprintRecipient = form.querySelector('#gift-voucher-preview-imprint-recipient')
  const previewImprintMessage = form.querySelector('#gift-voucher-preview-imprint-message')
  const previewRecipient = form.querySelector('#gift-voucher-preview-recipient')
  const previewRecipientName = form.querySelector('#gift-voucher-preview-recipient-name')
  const previewMessage = form.querySelector('#gift-voucher-preview-message')
  const previewMessageText = form.querySelector('#gift-voucher-preview-message-text')
  const validity = form.querySelector('#gift-voucher-validity')
  const bonus = form.querySelector('#gift-voucher-bonus')
  const status = form.querySelector('#gift-voucher-status')
  const error = form.querySelector('#gift-voucher-error')
  const submit = form.querySelector('[type="submit"]')
  let terms = null
  let busy = true
  let termsFailed = false
  let purchaseEnabled = false
  let settings = {
    minimumCzk: 100,
    maximumCzk: 50000,
    presetAmountsCzk: [300, 500, 1000, 2000],
    bonusThresholdCzk: 1000,
    bonusPercent: 10,
    validityDays: 365,
  }

  const isValidAmount = () => Number.isSafeInteger(Number(amount.value))
    && Number(amount.value) >= settings.minimumCzk && Number(amount.value) <= settings.maximumCzk
  const renderTotal = () => {
    const paidCzk = Number(amount.value)
    const bonusCzk = Number.isSafeInteger(paidCzk) && paidCzk >= settings.bonusThresholdCzk
      ? Math.floor(paidCzk * settings.bonusPercent / 100) : 0
    const formatter = new Intl.NumberFormat('cs-CZ')
    const design = bonusCzk > 0 ? 'bonus' : 'standard'
    bonus.textContent = `${formatter.format(bonusCzk)} Kč`
    total.textContent = `${formatter.format(Math.max(0, paidCzk) + bonusCzk)} Kč`
    if (previewTotal) previewTotal.textContent = formatter.format(Math.max(0, paidCzk) + bonusCzk)
    if (previewArt) previewArt.dataset.design = design
    if (previewImage) {
      const baseUrl = import.meta.env?.BASE_URL ?? '/'
      previewImage.src = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}gift-voucher-${design}.png`
      previewImage.alt = `Grafika ${design === 'bonus' ? 'bonusového ' : ''}dárkového poukazu Taxi Koblížek`
    }
    updateSubmit()
  }
  const renderPersonalization = () => {
    const name = recipientName.value.trim()
    const message = recipientMessage.value.trim()
    const hasPersonalization = Boolean(name || message)
    if (previewArt) previewArt.dataset.personalized = String(hasPersonalization)
    if (previewPersonalization) previewPersonalization.hidden = !hasPersonalization
    if (previewImprint) previewImprint.hidden = !hasPersonalization
    if (previewImprintRecipient) {
      previewImprintRecipient.textContent = name ? `Pro: ${name}` : ''
      previewImprintRecipient.hidden = !name
    }
    if (previewImprintMessage) {
      const characters = Array.from(message)
      const excerpt = characters.slice(0, 32).join('').trimEnd()
      previewImprintMessage.textContent = characters.length > 32 ? `${excerpt}…` : message
      previewImprintMessage.hidden = !message
    }
    if (previewRecipient) previewRecipient.hidden = !name
    if (previewRecipientName) previewRecipientName.textContent = name
    if (previewMessage) previewMessage.hidden = !message
    if (previewMessageText) previewMessageText.textContent = message
  }
  const updateSubmit = () => {
    submit.disabled = busy || termsFailed || !purchaseEnabled || !isValidAmount() || Boolean(terms && !accepted.checked)
  }
  const renderPresets = () => {
    if (!presets) return
    presets.replaceChildren()
    for (const preset of settings.presetAmountsCzk) {
      const button = documentRef.createElement('button')
      button.type = 'button'
      button.className = 'gift-voucher-preset'
      button.textContent = `${new Intl.NumberFormat('cs-CZ').format(preset)} Kč`
      button.setAttribute('aria-pressed', String(Number(amount.value) === preset))
      button.addEventListener('click', () => {
        amount.value = String(preset)
        for (const candidate of presets.querySelectorAll('button')) {
          candidate.setAttribute('aria-pressed', String(candidate === button))
        }
        renderTotal()
      })
      presets.append(button)
    }
  }

  amount.addEventListener('input', () => {
    for (const button of presets.querySelectorAll('button')) button.setAttribute('aria-pressed', 'false')
    renderTotal()
  })
  recipientName.addEventListener('input', renderPersonalization)
  recipientMessage.addEventListener('input', renderPersonalization)
  accepted.addEventListener('change', updateSubmit)
  void api.getTerms().then((result) => {
    terms = result.terms
    purchaseEnabled = result.purchaseEnabled === true
    if (result.voucherSettings) {
      const receivedSettings = result.voucherSettings
      const presetAmountsCzk = receivedSettings.presetAmountsCzk ?? settings.presetAmountsCzk
      if (!Number.isSafeInteger(receivedSettings.minimumCzk) || receivedSettings.minimumCzk < 1
        || !Number.isSafeInteger(receivedSettings.maximumCzk) || receivedSettings.maximumCzk < receivedSettings.minimumCzk
        || !Number.isSafeInteger(receivedSettings.bonusThresholdCzk) || receivedSettings.bonusThresholdCzk < 1
        || !Number.isSafeInteger(receivedSettings.bonusPercent) || receivedSettings.bonusPercent < 0
        || !Number.isSafeInteger(receivedSettings.validityDays) || receivedSettings.validityDays < 1
        || !Array.isArray(presetAmountsCzk) || presetAmountsCzk.length < 1 || presetAmountsCzk.length > 12
        || presetAmountsCzk.some((preset) => !Number.isSafeInteger(preset)
          || preset < receivedSettings.minimumCzk || preset > receivedSettings.maximumCzk)
        || new Set(presetAmountsCzk).size !== presetAmountsCzk.length) {
        throw new Error('Nastavení dárkových poukazů není platné.')
      }
      settings = { ...receivedSettings, presetAmountsCzk }
      amount.min = String(settings.minimumCzk)
      amount.max = String(settings.maximumCzk)
      amount.value = String(Math.max(settings.minimumCzk, Math.min(Number(amount.value), settings.maximumCzk)))
      validity.textContent = `Platnost poukazu: ${settings.validityDays} dní od vystavení.`
      renderPresets()
      renderTotal()
    }
    if (terms) {
      termsTitle.textContent = `${terms.title} · verze ${terms.version}`
      termsContent.textContent = terms.content
      termsPanel.hidden = false
      acceptedLabel.hidden = false
    }
    const paymentResult = new URLSearchParams(locationRef?.search ?? '').get('financialPayment')
    if (paymentResult === 'success') {
      status.textContent = 'Pokud byla platba potvrzena, poukaz a doklad zašleme na e-mail kupujícího.'
    } else if (paymentResult === 'failed') {
      error.textContent = 'Platbu se nepodařilo potvrdit. Pokud byla částka stržena, kontaktujte provozovatele.'
    } else if (paymentResult === 'returned') {
      status.textContent = 'Pokud byla platba úspěšně potvrzena, zašleme poukaz a doklad na zadaný e-mail.'
    } else if (!purchaseEnabled) status.textContent = 'Online nákup poukazů není aktuálně aktivní.'
  }).catch((loadError) => {
    termsFailed = true
    error.textContent = loadError instanceof Error ? loadError.message : 'Obchodní podmínky se nepodařilo načíst.'
  }).finally(() => {
    busy = false
    updateSubmit()
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    error.textContent = ''
    status.textContent = ''
    if (!form.reportValidity()) return
    if (!purchaseEnabled) {
      error.textContent = 'Online nákup poukazů není aktuálně aktivní.'
      return
    }
    if (terms && !accepted.checked) {
      error.textContent = 'Před nákupem potvrďte obchodní podmínky.'
      return
    }
    if (!isValidAmount()) {
      error.textContent = `Zadejte celé číslo od ${settings.minimumCzk} do ${settings.maximumCzk} Kč.`
      return
    }
    busy = true
    updateSubmit()
    try {
      const result = await api.purchase({
        amountCzk: Number(amount.value),
        purchaserEmail: purchaserEmail.value.trim(),
        recipientName: recipientName.value.trim(),
        recipientMessage: recipientMessage.value.trim(),
        termsAccepted: accepted.checked,
      })
      const formatter = new Intl.NumberFormat('cs-CZ')
      status.textContent = `Zaplatíte ${formatter.format(result.summary.paidCzk)} Kč, bonus ${formatter.format(result.summary.bonusCzk)} Kč. Poukaz bude mít hodnotu ${formatter.format(result.summary.valueCzk)} Kč.`
      submitGpCheckout(result.action, result.fields, documentRef)
    } catch (purchaseError) {
      error.textContent = purchaseError instanceof Error ? purchaseError.message : 'Nákup poukazu se nepodařilo připravit.'
      busy = false
      updateSubmit()
    }
  })
  renderPersonalization()
  renderTotal()
}
