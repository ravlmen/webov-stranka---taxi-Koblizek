import test from 'node:test'
import assert from 'node:assert/strict'
import {
  API_BASE, createReservationApi, createReservationFlow, normalizePhone, dateBounds,
  validateReservation, buildReservationRequest, isValidSmsCode, suggestionText, suggestionCoords, formatPickup,
} from './reservation.js'

const values = {
  firstName: ' Jan ', lastName: 'Novák', phone: '777 123 456', email: 'jan@example.cz',
  pickup: 'Masarykovo náměstí, Třebechovice pod Orebem', destination: 'Hlavní nádraží, Hradec Králové',
  date: '2026-12-10', time: '08:30', consent: true,
}
const coords = { pickup: { lat: 50.2, lon: 15.99 }, destination: { lat: 50.21, lon: 15.81 } }
const request = buildReservationRequest(values, coords)
const slot = '2026-12-10T07:30:00.000Z'

function fakeApi(overrides = {}) {
  const calls = []
  const api = {}
  const defaults = {
    requestCode: () => ({ sent: true }),
    verifyCode: () => ({ token: 'token-1' }),
    availability: () => ({ slots: [slot] }),
    book: (_token, body) => ({ id: 42, pickupAt: body.pickupAt }),
    suggest: () => ({ items: [] }),
  }
  for (const name of Object.keys(defaults)) {
    api[name] = async (...args) => {
      calls.push([name, ...args])
      return (overrides[name] ?? defaults[name])(...args)
    }
  }
  return { api, calls }
}

function networkError() {
  return Object.assign(new Error('offline'), { retryable: true, network: true, status: 0 })
}

test('API client uses the agreed endpoints without cookies and with bearer token only after verification', async () => {
  const requests = []
  const api = createReservationApi(async (url, options) => {
    requests.push([url, options])
    return { ok: true, status: 200, json: async () => ({ sent: true, token: 't', items: [], slots: [] }) }
  })
  await api.requestCode('+420777123456')
  await api.verifyCode('+420777123456', '123456')
  await api.suggest('Třebechovice')
  await api.availability('t', request)
  await api.book('t', { ...request, pickupAt: slot })
  assert.deepEqual(requests.map(([url, options]) => [url, options.method]), [
    [`${API_BASE}/request-code`, 'POST'],
    [`${API_BASE}/verify-code`, 'POST'],
    [`${API_BASE}/suggest?query=T%C5%99ebechovice`, 'GET'],
    [`${API_BASE}/availability`, 'POST'],
    [`${API_BASE}/book`, 'POST'],
  ])
  assert.equal(API_BASE, 'https://app.taxikoblizek.cz/api/web-reservations')
  for (const [, options] of requests) assert.equal(options.credentials, 'omit')
  assert.equal(requests[0][1].headers.Authorization, undefined)
  assert.equal(requests[1][1].headers.Authorization, undefined)
  assert.equal(requests[3][1].headers.Authorization, 'Bearer t')
  assert.deepEqual(JSON.parse(requests[1][1].body), { phone: '+420777123456', code: '123456' })
  assert.deepEqual(JSON.parse(requests[4][1].body), { ...request, pickupAt: slot })
})

test('API client exposes server errors and marks network failures as retryable', async () => {
  const failing = createReservationApi(async () => ({ ok: false, status: 409, json: async () => ({ error: 'Termín je obsazený.' }) }))
  await assert.rejects(failing.book('t', {}), { message: 'Termín je obsazený.', status: 409, retryable: false })
  const offline = createReservationApi(async () => { throw new TypeError('Failed to fetch') })
  await assert.rejects(offline.book('t', {}), { network: true, retryable: true })
  const broken = createReservationApi(async () => ({ ok: false, status: 503, json: async () => { throw new Error('html') } }))
  await assert.rejects(broken.book('t', {}), { status: 503, retryable: true })
  const outside = createReservationApi(async () => ({
    ok: false, status: 422, json: async () => ({ error: 'Trasa je mimo oblast. Volejte 777 182 346.', code: 'OUTSIDE_SERVICE_AREA' }),
  }))
  await assert.rejects(outside.availability('t', {}), {
    status: 422, retryable: false, code: 'OUTSIDE_SERVICE_AREA',
  })
})

test('form helpers validate required fields, phone, selected addresses and the 90 day window', () => {
  assert.equal(normalizePhone('777 123 456'), '+420777123456')
  assert.equal(normalizePhone('00420 777-123-456'), '+420777123456')
  assert.equal(normalizePhone('12345'), '')
  const bounds = dateBounds(new Date('2026-12-01T23:30:00Z'))
  assert.deepEqual(bounds, { min: '2026-12-02', max: '2027-03-02' })
  assert.deepEqual(validateReservation({ ...values, date: '2026-12-02' }, coords, bounds), {})
  const errors = validateReservation({ ...values, firstName: '', email: 'x', date: '2027-03-03', time: '', consent: false }, { pickup: null, destination: coords.destination }, bounds)
  assert.deepEqual(Object.keys(errors).sort(), ['consent', 'date', 'email', 'firstName', 'pickup', 'time'])
  assert.equal(errors.pickup, 'Vyberte adresu z nabídky našeptávače.')
  assert.ok(!errors.date.includes('90'))
  assert.match(errors.date, /777 182 346/)
  assert.deepEqual(Object.keys(validateReservation({ ...values, date: '2026-12-02', firstName: 'J'.repeat(46), lastName: 'N'.repeat(45) }, coords, bounds)), ['firstName'])
  assert.deepEqual(request, {
    firstName: 'Jan', lastName: 'Novák', phone: '+420777123456', email: 'jan@example.cz',
    pickup: values.pickup, destination: values.destination,
    pickupCoords: { lat: 50.2, lon: 15.99 }, destinationCoords: { lat: 50.21, lon: 15.81 },
    date: '2026-12-10', time: '08:30',
  })
})

test('SMS code must be exactly six digits', () => {
  assert.equal(isValidSmsCode('123456'), true)
  for (const code of ['', '12345', '1234567', '12345a', '12 3456']) assert.equal(isValidSmsCode(code), false, code)
})

test('suggestions use Mapy item name, location and position', () => {
  const item = { name: 'Nádražní 1', label: 'Adresa', type: 'regional.address', location: 'Týniště nad Orlicí, Česko', position: { lat: 50.15, lon: 16.07 } }
  assert.equal(suggestionText(item), 'Nádražní 1, Týniště nad Orlicí, Česko')
  assert.deepEqual(suggestionCoords(item), { lat: 50.15, lon: 16.07 })
  assert.equal(suggestionCoords({ name: 'X' }), null)
})

test('repeated DST local times are formatted as distinct exact instants', () => {
  const summer = formatPickup('2026-10-25T00:30:00Z')
  const winter = formatPickup('2026-10-25T01:30:00Z')
  assert.notEqual(summer, winter)
  assert.match(summer, /25\. října 2026.*02:30.*GMT\+02:00/)
  assert.match(winter, /25\. října 2026.*02:30.*GMT\+01:00/)
})

test('flow requests SMS, verifies code, checks availability and books only the selected returned slot', async () => {
  const { api, calls } = fakeApi()
  const flow = createReservationFlow(api)
  assert.deepEqual(await flow.requestCode(request.phone), { sent: true })
  assert.deepEqual(await flow.verifyAndCheck(request, '123456'), { slots: [slot], tooSoon: false })
  await assert.rejects(flow.book('2026-12-10T08:30:00.000Z'), /vyberte přesný čas/)
  assert.deepEqual(await flow.book(slot), { id: 42, pickupAt: slot })
  assert.deepEqual(calls.map(call => call[0]), ['requestCode', 'verifyCode', 'availability', 'book'])
  assert.equal(calls[2][1], 'token-1')
  assert.deepEqual(calls[3].slice(1), ['token-1', { ...request, pickupAt: slot }])
  assert.equal(flow.locked, true)
  assert.equal(flow.fieldChanged('email'), false)
})

test('DST ambiguity keeps all returned slots and requires an explicit choice', async () => {
  const slots = ['2026-10-25T00:30:00Z', '2026-10-25T01:30:00Z']
  const { api, calls } = fakeApi({ availability: () => ({ slots }) })
  const flow = createReservationFlow(api)
  await flow.requestCode(request.phone)
  await flow.verifyAndCheck(request, '123456')
  assert.deepEqual(flow.state.slots, slots)
  await assert.rejects(flow.book(''))
  await flow.book(slots[1])
  assert.equal(calls.at(-1)[2].pickupAt, slots[1])
})

test('too soon availability blocks booking', async () => {
  const { api } = fakeApi({ availability: () => ({ slots: [], tooSoon: true }) })
  const flow = createReservationFlow(api)
  await flow.requestCode(request.phone)
  assert.deepEqual(await flow.verifyAndCheck(request, '123456'), { slots: [], tooSoon: true })
  await assert.rejects(flow.book(slot))
})

test('form changes invalidate availability and a phone change invalidates the verification', async () => {
  const { api, calls } = fakeApi()
  const flow = createReservationFlow(api)
  await flow.requestCode(request.phone)
  await flow.verifyAndCheck(request, '123456')
  flow.fieldChanged('time')
  assert.equal(flow.state.slots, null)
  assert.equal(flow.state.token, 'token-1')
  await assert.rejects(flow.book(slot))
  await flow.checkAvailability(request)
  assert.deepEqual(flow.state.slots, [slot])
  flow.fieldChanged('phone')
  assert.equal(flow.state.token, null)
  assert.equal(flow.state.codePhone, null)
  await assert.rejects(flow.checkAvailability(request), /SMS kódem/)
  assert.equal(calls.filter(call => call[0] === 'availability').length, 2)
})

test('availability responses that arrive after a form change are discarded', async () => {
  let release
  const { api } = fakeApi({ availability: () => new Promise(resolve => { release = () => resolve({ slots: [slot] }) }) })
  const flow = createReservationFlow(api)
  await flow.requestCode(request.phone)
  const pending = flow.verifyAndCheck(request, '123456')
  await new Promise(resolve => setImmediate(resolve))
  flow.fieldChanged('date')
  release()
  assert.deepEqual(await pending, { stale: true })
  assert.equal(flow.state.slots, null)
})

test('concurrent sends are ignored and SMS resend waits 60 seconds', async () => {
  let time = 0
  const { api, calls } = fakeApi()
  const flow = createReservationFlow(api, () => time)
  const first = flow.requestCode(request.phone)
  assert.deepEqual(await flow.requestCode(request.phone), { skipped: true })
  await first
  assert.equal(flow.resendWait(), 60)
  await assert.rejects(flow.requestCode(request.phone), /za 60 s/)
  time = 60000
  assert.equal(flow.resendWait(), 0)
  await flow.requestCode(request.phone)
  assert.equal(calls.filter(call => call[0] === 'requestCode').length, 2)
})

test('network failure while booking preserves the token and exact request for retry', async () => {
  let attempts = 0
  const { api, calls } = fakeApi({
    book: (_token, body) => {
      attempts += 1
      if (attempts === 1) throw networkError()
      return { id: 'r-1', pickupAt: body.pickupAt }
    },
  })
  const flow = createReservationFlow(api)
  await flow.requestCode(request.phone)
  await flow.verifyAndCheck(request, '123456')
  await assert.rejects(flow.book(slot), { retryable: true })
  assert.deepEqual(flow.state.pending, { token: 'token-1', body: { ...request, pickupAt: slot } })
  assert.equal(flow.locked, true)
  assert.equal(flow.fieldChanged('phone'), false)
  assert.equal(flow.state.token, 'token-1')
  assert.deepEqual(await flow.book('ignored'), { id: 'r-1', pickupAt: slot })
  const books = calls.filter(call => call[0] === 'book')
  assert.deepEqual(books[1], books[0])
  assert.equal(flow.state.pending, null)
})

test('expired token resets verification and server rejection requires a new availability check', async () => {
  const expired = Object.assign(new Error('Token expired'), { status: 401, retryable: false })
  const { api } = fakeApi({ book: () => { throw expired } })
  const flow = createReservationFlow(api)
  await flow.requestCode(request.phone)
  await flow.verifyAndCheck(request, '123456')
  await assert.rejects(flow.book(slot), { status: 401 })
  assert.equal(flow.state.token, null)
  assert.equal(flow.state.codePhone, null)
  assert.equal(flow.state.pending, null)
  assert.equal(flow.locked, false)

  const taken = Object.assign(new Error('Obsazeno'), { status: 409, retryable: false })
  const second = createReservationFlow(fakeApi({ book: () => { throw taken } }).api)
  await second.requestCode(request.phone)
  await second.verifyAndCheck(request, '123456')
  await assert.rejects(second.book(slot), { status: 409 })
  assert.equal(second.state.token, 'token-1')
  assert.equal(second.state.slots, null)

  const third = createReservationFlow(fakeApi({ availability: () => { throw expired } }).api)
  await third.requestCode(request.phone)
  await assert.rejects(third.verifyAndCheck(request, '123456'), { status: 401 })
  assert.equal(third.state.token, null)
  assert.equal(third.state.codePhone, null)
})