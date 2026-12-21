import assert from 'node:assert/strict'
import test from 'node:test'
import { createGiftVoucherApi, initGiftVoucherPurchase, submitGpCheckout } from './giftVoucher.js'

test('gift voucher API reads terms and submits purchase without customer credentials', async () => {
  const calls = []
  const api = createGiftVoucherApi(async (url, options) => {
    calls.push({ url, options })
    return Response.json(url.endsWith('/terms/current')
      ? {
          terms: { id: 'terms-1', title: 'Podmínky', version: '1', content: 'Obsah' },
          purchaseEnabled: true,
          voucherSettings: {
            minimumCzk: 100, maximumCzk: 50000, presetAmountsCzk: [300, 500, 1000, 2000],
            bonusThresholdCzk: 1000, bonusPercent: 10, validityDays: 365,
          },
        }
      : { action: 'https://test.3dsecure.gpwebpay.com/pgw/order.do', fields: { ORDERNUMBER: '123' } })
  }, 'https://app.example.test/api')

  assert.deepEqual(await api.getTerms(), {
    terms: { id: 'terms-1', title: 'Podmínky', version: '1', content: 'Obsah' },
    purchaseEnabled: true,
    voucherSettings: {
      minimumCzk: 100, maximumCzk: 50000, presetAmountsCzk: [300, 500, 1000, 2000],
      bonusThresholdCzk: 1000, bonusPercent: 10, validityDays: 365,
    },
  })
  const purchase = { amountCzk: 1000, purchaserEmail: 'buyer@example.test', termsAccepted: true }
  await api.purchase(purchase)

  assert.equal(calls[0].url, 'https://app.example.test/api/terms/current')
  assert.equal(calls[1].url, 'https://app.example.test/api/vouchers/purchase')
  assert.equal(calls[0].options.credentials, 'omit')
  assert.equal(calls[1].options.credentials, 'omit')
  assert.equal(calls[1].options.method, 'POST')
  assert.equal(calls[1].options.headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(calls[1].options.body), purchase)
})

test('gift voucher API surfaces server payment errors', async () => {
  const api = createGiftVoucherApi(async () => Response.json(
    { error: 'Finanční platby jsou vypnuté.' },
    { status: 503 },
  ), 'https://app.example.test/api')

  await assert.rejects(api.purchase({ amountCzk: 1000 }), {
    message: 'Finanční platby jsou vypnuté.',
    status: 503,
  })
})

test('checkout posts the returned fields only to a known GP webpay URL', () => {
  const elements = []
  const documentRef = {
    createElement: (tag) => {
      const element = { tag, children: [], append(child) { this.children.push(child) }, submit() { this.submitted = true } }
      elements.push(element)
      return element
    },
    body: { append(form) { this.form = form } },
  }
  submitGpCheckout('https://test.3dsecure.gpwebpay.com/pgw/order.do', {
    ORDERNUMBER: '123',
    DIGEST: 'signed-digest',
  }, documentRef)

  assert.equal(documentRef.body.form.method, 'POST')
  assert.equal(documentRef.body.form.action, 'https://test.3dsecure.gpwebpay.com/pgw/order.do')
  assert.equal(documentRef.body.form.submitted, true)
  assert.deepEqual(documentRef.body.form.children.map(({ name, value }) => ({ name, value })), [
    { name: 'ORDERNUMBER', value: '123' },
    { name: 'DIGEST', value: 'signed-digest' },
  ])
  assert.throws(() => submitGpCheckout('https://attacker.example/pgw/order.do', {}, documentRef), /nepovolenou adresu/)
  assert.throws(() => submitGpCheckout('https://3dsecure.gpwebpay.com.evil.example/pgw/order.do', {}, documentRef), /nepovolenou adresu/)
})

for (const purchaseEnabled of [false, undefined]) {
test(`gift voucher form remains disabled when purchaseEnabled is ${purchaseEnabled}`, async () => {
  const controls = new Map()
  for (const selector of [
    '#gift-voucher-amount', '#gift-voucher-email', '#gift-voucher-recipient', '#gift-voucher-message',
    '#gift-voucher-terms', '#gift-voucher-terms-title', '#gift-voucher-terms-content',
    '#gift-voucher-accepted', '#gift-voucher-accepted-label', '#gift-voucher-total',
    '#gift-voucher-total-preview', '#gift-voucher-validity', '#gift-voucher-bonus',
    '#gift-voucher-status', '#gift-voucher-error', '[type="submit"]',
  ]) controls.set(selector, { value: selector === '#gift-voucher-amount' ? '1000' : '', addEventListener() {} })
  controls.get('#gift-voucher-accepted').checked = true
  const form = {
    querySelector: (selector) => controls.get(selector),
    addEventListener() {},
    reportValidity: () => true,
  }
  initGiftVoucherPurchase(form, { api: {
    getTerms: async () => ({
      terms: { title: 'Podmínky', version: '1', content: 'Obsah' },
      purchaseEnabled,
      voucherSettings: {
        minimumCzk: 100, maximumCzk: 50000, presetAmountsCzk: [300, 500, 1000, 2000],
        bonusThresholdCzk: 1000, bonusPercent: 10, validityDays: 365,
      },
    }),
    purchase: async () => assert.fail('Nákup nesmí být volán, když jsou platby vypnuté.'),
  } })
  await new Promise((resolve) => setTimeout(resolve, 0))

  assert.equal(controls.get('#gift-voucher-terms').hidden, false)
  assert.equal(controls.get('#gift-voucher-accepted-label').hidden, false)
  assert.equal(controls.get('[type="submit"]').disabled, true)
  assert.equal(controls.get('#gift-voucher-status').textContent, 'Online nákup poukazů není aktuálně aktivní.')
  assert.equal(controls.get('#gift-voucher-validity').textContent, 'Platnost poukazu: 365 dní od vystavení.')
})
}

for (const [result, selector, message] of [
  ['success', '#gift-voucher-status', /Pokud byla platba potvrzena/],
  ['failed', '#gift-voucher-error', /Platbu se nepodařilo potvrdit/],
]) {
  test(`gift voucher form reports a ${result} gateway return without claiming delivery`, async () => {
    const controls = new Map()
    for (const name of [
      '#gift-voucher-amount', '#gift-voucher-email', '#gift-voucher-recipient', '#gift-voucher-message',
      '#gift-voucher-terms', '#gift-voucher-terms-title', '#gift-voucher-terms-content',
      '#gift-voucher-accepted', '#gift-voucher-accepted-label', '#gift-voucher-total',
      '#gift-voucher-total-preview', '#gift-voucher-validity', '#gift-voucher-bonus',
      '#gift-voucher-status', '#gift-voucher-error', '[type="submit"]',
    ]) controls.set(name, { value: name === '#gift-voucher-amount' ? '1000' : '', addEventListener() {} })
    const form = { querySelector: (name) => controls.get(name), addEventListener() {} }
    initGiftVoucherPurchase(form, {
      locationRef: { search: `?financialPayment=${result}` },
      api: { getTerms: async () => ({ terms: null, purchaseEnabled: true }) },
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
    assert.match(controls.get(selector).textContent, message)
  })
}

test('gift voucher form requires agreement to the published terms', async () => {
  const controls = new Map()
  for (const selector of [
    '#gift-voucher-amount', '#gift-voucher-email', '#gift-voucher-recipient', '#gift-voucher-message',
    '#gift-voucher-terms', '#gift-voucher-terms-title', '#gift-voucher-terms-content',
    '#gift-voucher-accepted', '#gift-voucher-accepted-label', '#gift-voucher-total',
    '#gift-voucher-total-preview', '#gift-voucher-validity', '#gift-voucher-bonus',
    '#gift-voucher-status', '#gift-voucher-error', '[type="submit"]',
  ]) controls.set(selector, { value: selector === '#gift-voucher-amount' ? '1000' : '', addEventListener() {} })
  const accepted = controls.get('#gift-voucher-accepted')
  accepted.checked = false
  let onAcceptanceChange
  accepted.addEventListener = (event, handler) => {
    if (event === 'change') onAcceptanceChange = handler
  }
  const form = {
    querySelector: (selector) => controls.get(selector),
    addEventListener() {},
    reportValidity: () => true,
  }
  initGiftVoucherPurchase(form, { api: {
    getTerms: async () => ({
      terms: { title: 'Podmínky', version: '1', content: 'Obsah' },
      purchaseEnabled: true,
    }),
    purchase: async () => assert.fail('Nákup nesmí být volán bez výslovného souhlasu.'),
  } })
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.equal(controls.get('[type="submit"]').disabled, true)
  accepted.checked = true
  onAcceptanceChange()
  assert.equal(controls.get('[type="submit"]').disabled, false)
})

test('gift voucher form renders server presets and allows custom amounts from 1 Kč', async () => {
  const controls = new Map()
  const listeners = new Map()
  const presets = {
    children: [],
    replaceChildren() { this.children = [] },
    append(button) { this.children.push(button) },
    querySelectorAll() { return this.children },
  }
  const makeControl = (value = '') => ({
    value,
    attributes: {},
    addEventListener(event, handler) { this[`on${event}`] = handler },
    setAttribute(name, value) { this.attributes[name] = value },
    click() { this.onclick?.() },
  })
  for (const selector of [
    '#gift-voucher-amount', '#gift-voucher-email', '#gift-voucher-recipient', '#gift-voucher-message',
    '#gift-voucher-terms', '#gift-voucher-terms-title', '#gift-voucher-terms-content',
    '#gift-voucher-accepted', '#gift-voucher-accepted-label', '#gift-voucher-total',
    '#gift-voucher-total-preview', '#gift-voucher-validity', '#gift-voucher-bonus',
    '#gift-voucher-status', '#gift-voucher-error', '[type="submit"]',
  ]) controls.set(selector, makeControl(selector === '#gift-voucher-amount' ? '1000' : ''))
  controls.set('#gift-voucher-presets', presets)
  const form = {
    querySelector: (selector) => controls.get(selector),
    addEventListener(event, handler) { listeners.set(event, handler) },
    reportValidity: () => true,
  }
  let purchaseRequest
  initGiftVoucherPurchase(form, {
    documentRef: { createElement: () => makeControl(), body: { append() {} } },
    api: {
      getTerms: async () => ({
        terms: null,
        purchaseEnabled: true,
        voucherSettings: {
          minimumCzk: 1, maximumCzk: 50000, presetAmountsCzk: [300, 500, 1000, 2000],
          bonusThresholdCzk: 1000, bonusPercent: 10, validityDays: 365,
        },
      }),
      purchase: async (body) => {
        purchaseRequest = body
        throw new Error('test checkout')
      },
    },
  })
  await new Promise((resolve) => setTimeout(resolve, 0))

  assert.deepEqual(presets.children.map((button) => button.textContent), ['300 Kč', '500 Kč', '1 000 Kč', '2 000 Kč'])
  assert.equal(controls.get('#gift-voucher-amount').min, '1')
  controls.get('#gift-voucher-amount').value = '1'
  controls.get('#gift-voucher-amount').oninput()
  await listeners.get('submit')({ preventDefault() {} })
  assert.equal(purchaseRequest.amountCzk, 1)
  assert.equal(controls.get('[type="submit"]').disabled, false)
})

test('gift voucher preview updates amount, design, recipient and dedication live', async () => {
  const controls = new Map()
  const makeControl = (value = '') => ({
    value,
    textContent: '',
    hidden: false,
    dataset: {},
    style: {},
    getBoundingClientRect: () => ({ width: 220, height: 45 }),
    addEventListener(event, handler) { this[`on${event}`] = handler },
  })
  const selectors = [
    '#gift-voucher-amount', '#gift-voucher-presets', '#gift-voucher-email',
    '#gift-voucher-recipient', '#gift-voucher-message', '#gift-voucher-terms',
    '#gift-voucher-terms-title', '#gift-voucher-terms-content', '#gift-voucher-accepted',
    '#gift-voucher-accepted-label', '#gift-voucher-total', '#gift-voucher-total-preview',
    '#gift-voucher-preview-art', '#gift-voucher-preview-image', '#gift-voucher-no-bonus-badge',
    '#gift-voucher-preview-recipient-label-mask', '#gift-voucher-preview-message-label-mask',
    '#gift-voucher-preview-recipient-name', '#gift-voucher-preview-message-text',
    '#gift-voucher-validity', '#gift-voucher-bonus',
    '#gift-voucher-status', '#gift-voucher-error', '[type="submit"]',
  ]
  for (const selector of selectors) controls.set(selector,
    makeControl(selector === '#gift-voucher-amount' ? '1000' : ''))
  controls.get('#gift-voucher-presets').querySelectorAll = () => []
  const previewSelectors = new Set([
    '#gift-voucher-total-preview', '#gift-voucher-preview-art', '#gift-voucher-preview-image',
    '#gift-voucher-no-bonus-badge', '#gift-voucher-preview-recipient-label-mask',
    '#gift-voucher-preview-message-label-mask', '#gift-voucher-preview-recipient-name',
    '#gift-voucher-preview-message-text',
  ])
  const form = {
    querySelector: (selector) => previewSelectors.has(selector) ? null : controls.get(selector),
    addEventListener() {},
  }
  initGiftVoucherPurchase(form, {
    documentRef: {
      querySelector: (selector) => controls.get(selector),
      defaultView: { addEventListener() {} },
    },
    api: { getTerms: async () => ({ terms: null, purchaseEnabled: true }) },
  })
  await new Promise((resolve) => setTimeout(resolve, 0))

  assert.equal(controls.get('#gift-voucher-total-preview').textContent, `${new Intl.NumberFormat('cs-CZ').format(1100)} Kč`)
  assert.equal(controls.get('#gift-voucher-preview-art').dataset.design, 'bonus')
  assert.equal(controls.get('#gift-voucher-no-bonus-badge').hidden, true)
  assert.equal(controls.get('#gift-voucher-preview-recipient-label-mask').hidden, false)
  assert.equal(controls.get('#gift-voucher-preview-message-label-mask').hidden, false)

  const recipient = controls.get('#gift-voucher-recipient')
  recipient.value = '  Jana Nováková  '
  recipient.oninput()
  assert.equal(controls.get('#gift-voucher-preview-recipient-name').textContent, 'Jana Nováková')
  assert.equal(controls.get('#gift-voucher-preview-recipient-label-mask').hidden, true)

  const dedication = controls.get('#gift-voucher-message')
  dedication.value = 'Přeji Vám krásnou cestu. '.repeat(20)
  assert.equal(dedication.value.length, 500)
  dedication.oninput()
  assert.equal(controls.get('#gift-voucher-preview-message-text').textContent, dedication.value.trim())
  assert.equal(controls.get('#gift-voucher-preview-message-label-mask').hidden, true)
  assert.ok(Number.parseFloat(controls.get('#gift-voucher-preview-message-text').style.fontSize) < 12)

  const amount = controls.get('#gift-voucher-amount')
  for (const [paid, expectedValue, expectedDesign] of [
    [200, 200, 'standard'],
    [999, 999, 'standard'],
    [1000, 1100, 'bonus'],
    [2000, 2200, 'bonus'],
  ]) {
    amount.value = String(paid)
    amount.oninput()
    assert.equal(
      controls.get('#gift-voucher-total-preview').textContent,
      `${new Intl.NumberFormat('cs-CZ').format(expectedValue)} Kč`,
    )
    assert.equal(controls.get('#gift-voucher-preview-art').dataset.design, expectedDesign)
    assert.ok(controls.get('#gift-voucher-preview-image').src.endsWith(`gift-voucher-${expectedDesign}-template.png`))
    assert.equal(controls.get('#gift-voucher-no-bonus-badge').hidden, expectedDesign !== 'standard')
  }

  recipient.value = ''
  dedication.value = ''
  recipient.oninput()
  dedication.oninput()
  assert.equal(controls.get('#gift-voucher-preview-recipient-name').textContent, '')
  assert.equal(controls.get('#gift-voucher-preview-message-text').textContent, '')
  assert.equal(controls.get('#gift-voucher-preview-recipient-label-mask').hidden, false)
  assert.equal(controls.get('#gift-voucher-preview-message-label-mask').hidden, false)
})

test('returning from checkout does not itself claim that payment succeeded', async () => {
  const controls = new Map()
  for (const selector of [
    '#gift-voucher-amount', '#gift-voucher-email', '#gift-voucher-recipient', '#gift-voucher-message',
    '#gift-voucher-terms', '#gift-voucher-terms-title', '#gift-voucher-terms-content',
    '#gift-voucher-accepted', '#gift-voucher-accepted-label', '#gift-voucher-total',
    '#gift-voucher-total-preview', '#gift-voucher-validity', '#gift-voucher-bonus',
    '#gift-voucher-status', '#gift-voucher-error', '[type="submit"]',
  ]) controls.set(selector, { value: selector === '#gift-voucher-amount' ? '1000' : '', addEventListener() {} })
  const form = {
    querySelector: (selector) => controls.get(selector),
    addEventListener() {},
  }
  initGiftVoucherPurchase(form, {
    locationRef: { search: '?financialPayment=returned' },
    api: {
      getTerms: async () => ({ terms: null, purchaseEnabled: true }),
      purchase: async () => assert.fail('Návrat nesmí zahájit další nákup.'),
    },
  })
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.match(controls.get('#gift-voucher-status').textContent, /^Pokud byla platba úspěšně potvrzena/)
})
