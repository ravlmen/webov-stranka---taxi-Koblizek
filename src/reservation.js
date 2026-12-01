export const API_BASE = 'https://app.taxikoblizek.cz/api/web-reservations'
export const TIME_ZONE = 'Europe/Prague'
export const BOOKING_WINDOW_DAYS = 90
export const RESEND_SECONDS = 60
export const SUGGEST_MIN_LENGTH = 3
export const NAME_MAX_LENGTH = 45
export const FIELDS = ['firstName', 'lastName', 'phone', 'email', 'pickup', 'destination', 'date', 'time']

export class ReservationError extends Error {
  constructor(message, { status = 0, network = false, retryable = network, code } = {}) {
    super(message)
    this.name = 'ReservationError'
    this.status = status
    this.network = network
    this.retryable = retryable
    this.code = code
  }
}

export function createReservationApi(fetchImpl = (...args) => globalThis.fetch(...args), base = API_BASE) {
  async function call(action, { method = 'POST', body, token, query, signal } = {}) {
    const url = `${base}/${action}${query ? `?${new URLSearchParams(query)}` : ''}`
    const headers = { Accept: 'application/json' }
    if (body) headers['Content-Type'] = 'application/json'
    if (token) headers.Authorization = `Bearer ${token}`
    let response
    try {
      response = await fetchImpl(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        credentials: 'omit',
        mode: 'cors',
        cache: 'no-store',
        signal,
      })
    } catch (error) {
      if (error?.name === 'AbortError') throw error
      throw new ReservationError('Nepodařilo se spojit se serverem. Zkontrolujte připojení a zkuste to znovu.', { network: true })
    }
    let data = null
    try { data = await response.json() } catch { data = null }
    if (!response.ok) {
      const message = typeof data?.error === 'string' && data.error.trim()
        ? data.error
        : response.status === 401
          ? 'Ověření telefonu vypršelo. Nechte si poslat nový SMS kód.'
          : response.status === 429
            ? 'Příliš mnoho pokusů. Zkuste to prosím později.'
            : 'Server požadavek nepřijal. Zkuste to prosím znovu, nebo volejte 777 182 346.'
      throw new ReservationError(message, { status: response.status, retryable: response.status >= 500, code: data?.code })
    }
    if (!data || typeof data !== 'object') {
      throw new ReservationError('Server vrátil neplatnou odpověď. Zkuste to prosím znovu.', { status: response.status, retryable: true })
    }
    return data
  }

  return {
    requestCode: phone => call('request-code', { body: { phone } }),
    verifyCode: (phone, code) => call('verify-code', { body: { phone, code } }),
    suggest: (query, signal) => call('suggest', { method: 'GET', query: { query }, signal }),
    availability: (token, body) => call('availability', { token, body }),
    book: (token, body) => call('book', { token, body }),
  }
}

export function normalizePhone(value) {
  let phone = String(value ?? '').replace(/[\s().-]/g, '')
  if (phone.startsWith('00')) phone = `+${phone.slice(2)}`
  if (/^\d{9}$/.test(phone)) phone = `+420${phone}`
  return /^\+[1-9]\d{8,14}$/.test(phone) ? phone : ''
}

export function pragueToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function dateBounds(now = new Date()) {
  const min = pragueToday(now)
  const max = new Date(Date.parse(`${min}T00:00:00Z`) + BOOKING_WINDOW_DAYS * 86400000).toISOString().slice(0, 10)
  return { min, max }
}

function validCoords(coords) {
  return Boolean(coords) && Number.isFinite(coords.lat) && Number.isFinite(coords.lon)
}

export function validateReservation(values, coords, bounds = dateBounds()) {
  const errors = {}
  if (!values.firstName?.trim()) errors.firstName = 'Vyplňte jméno.'
  else if (values.firstName.trim().length > NAME_MAX_LENGTH) errors.firstName = `Jméno může mít nejvýše ${NAME_MAX_LENGTH} znaků.`
  if (!values.lastName?.trim()) errors.lastName = 'Vyplňte příjmení.'
  else if (values.lastName.trim().length > NAME_MAX_LENGTH) errors.lastName = `Příjmení může mít nejvýše ${NAME_MAX_LENGTH} znaků.`
  if (!normalizePhone(values.phone)) errors.phone = 'Zadejte platné telefonní číslo, např. 777 123 456.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email?.trim() ?? '')) errors.email = 'Zadejte platný e-mail.'
  for (const field of ['pickup', 'destination']) {
    if (!values[field]?.trim()) errors[field] = 'Vyplňte adresu a vyberte ji z nabídky.'
    else if (!validCoords(coords[field])) errors[field] = 'Vyberte adresu z nabídky našeptávače.'
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date ?? '')) errors.date = 'Vyberte datum jízdy.'
  else if (values.date < bounds.min || values.date > bounds.max) errors.date = 'Pro tento den není webová rezervace dostupná. Vyberte jiný den nebo volejte 777 182 346.'
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.time ?? '')) errors.time = 'Vyberte čas vyzvednutí.'
  if (!values.consent) errors.consent = 'Pro odeslání rezervace je nutný souhlas.'
  return errors
}

export function buildReservationRequest(values, coords) {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    phone: normalizePhone(values.phone),
    email: values.email.trim(),
    pickup: values.pickup.trim(),
    destination: values.destination.trim(),
    pickupCoords: { lat: coords.pickup.lat, lon: coords.pickup.lon },
    destinationCoords: { lat: coords.destination.lat, lon: coords.destination.lon },
    date: values.date,
    time: values.time,
  }
}

export function isValidSmsCode(code) {
  return /^\d{6}$/.test(code)
}

export function suggestionText(item) {
  return [item?.name, item?.location].filter(Boolean).join(', ')
}

export function suggestionCoords(item) {
  const lat = Number(item?.position?.lat)
  const lon = Number(item?.position?.lon)
  return Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null
}

const slotFormat = new Intl.DateTimeFormat('cs-CZ', { timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })
const offsetFormat = new Intl.DateTimeFormat('cs-CZ', { timeZone: TIME_ZONE, timeZoneName: 'longOffset' })

export function formatPickup(iso) {
  const date = new Date(iso)
  const offset = offsetFormat.formatToParts(date).find(part => part.type === 'timeZoneName')?.value
  return `${slotFormat.format(date)}${offset ? ` (${offset})` : ''}`
}

export function createReservationFlow(api, now = () => Date.now()) {
  const state = { revision: 0, codePhone: null, codeSentAt: 0, token: null, request: null, slots: null, tooSoon: false, pending: null, uncertain: false, result: null, busy: false }

  async function run(task) {
    if (state.busy) return { skipped: true }
    state.busy = true
    try { return await task() } finally { state.busy = false }
  }
  function invalidateAvailability() {
    state.request = null
    state.slots = null
    state.tooSoon = false
  }
  function resetVerification() {
    state.token = null
    state.codePhone = null
    state.codeSentAt = 0
    invalidateAvailability()
  }
  function resendWait() {
    return Math.max(0, Math.ceil((state.codeSentAt + RESEND_SECONDS * 1000 - now()) / 1000))
  }
  async function check(request) {
    const revision = state.revision
    let data
    try {
      data = await api.availability(state.token, request)
    } catch (error) {
      if (error.status === 401) resetVerification()
      throw error
    }
    if (revision !== state.revision) return { stale: true }
    state.request = request
    state.slots = Array.isArray(data.slots) ? data.slots.filter(slot => typeof slot === 'string' && !Number.isNaN(Date.parse(slot))) : []
    state.tooSoon = data.tooSoon === true
    return { slots: state.slots, tooSoon: state.tooSoon }
  }

  return {
    state,
    get locked() { return Boolean(state.pending || state.result) },
    resendWait,
    fieldChanged(name) {
      if (this.locked) return false
      state.revision += 1
      if (name === 'phone') resetVerification()
      else invalidateAvailability()
      return true
    },
    requestCode(phone) {
      return run(async () => {
        if (state.codePhone === phone && resendWait() > 0) {
          throw new ReservationError(`Nový SMS kód můžete vyžádat za ${resendWait()} s.`)
        }
        const data = await api.requestCode(phone)
        if (data.sent !== true) throw new ReservationError('SMS se nepodařilo odeslat. Zkuste to prosím znovu.')
        state.token = null
        state.codePhone = phone
        state.codeSentAt = now()
        return { sent: true }
      })
    },
    verifyAndCheck(request, code) {
      return run(async () => {
        if (!state.token) {
          if (state.codePhone !== request.phone) throw new ReservationError('Nejdříve si nechte poslat SMS kód.')
          const data = await api.verifyCode(request.phone, code)
          if (typeof data.token !== 'string' || !data.token) throw new ReservationError('Ověření se nezdařilo. Zkuste to prosím znovu.')
          if (state.codePhone !== request.phone) return { stale: true }
          state.token = data.token
        }
        return check(request)
      })
    },
    checkAvailability(request) {
      return run(() => {
        if (!state.token) throw new ReservationError('Nejdříve ověřte telefon SMS kódem.')
        return check(request)
      })
    },
    book(pickupAt) {
      return run(async () => {
        if (!state.pending) {
          if (!state.token || !state.request || state.tooSoon || !state.slots?.includes(pickupAt)) {
            throw new ReservationError('Nejdříve ověřte dostupnost a vyberte přesný čas vyzvednutí.')
          }
          state.pending = { token: state.token, body: { ...state.request, pickupAt } }
        }
        try {
          const result = await api.book(state.pending.token, state.pending.body)
          if (result.id === undefined || result.id === null || typeof result.pickupAt !== 'string') {
            throw new ReservationError('Server nevrátil potvrzení rezervace. Zkuste ji odeslat znovu.', { retryable: true })
          }
          state.result = result
          state.pending = null
          state.token = null
          return result
        } catch (error) {
          if (error.retryable) {
            state.uncertain = true
          } else {
            state.pending = null
            if (error.status === 401) resetVerification()
            else invalidateAvailability()
          }
          throw error
        }
      })
    },
  }
}

export function initReservation(form, { api = createReservationApi(), now = () => Date.now() } = {}) {
  const flow = createReservationFlow(api, now)
  const { state } = flow
  const $ = id => form.querySelector(`#${id}`)
  const fieldset = $('reservation-fields')
  const codeSection = $('reservation-code')
  const codeInput = $('reservation-code-input')
  const resendButton = $('reservation-resend')
  const submitActions = $('reservation-submit-actions')
  const submitButton = $('reservation-submit')
  const review = $('reservation-review')
  const summary = $('reservation-summary')
  const slotField = $('reservation-slot-field')
  const slotSelect = $('reservation-slot')
  const bookButton = $('reservation-book')
  const statusBox = $('reservation-status')
  const errorBox = $('reservation-error')
  const success = $('reservation-success')
  const coords = { pickup: null, destination: null }
  let timer

  const bounds = dateBounds(new Date(now()))
  form.elements.date.min = bounds.min
  form.elements.date.max = bounds.max

  function setMessage(message = '', error = '') {
    statusBox.textContent = message
    errorBox.textContent = error
  }
  function setFieldError(name, message) {
    const input = form.elements[name]
    const box = $(`${name}-error`)
    if (!input || !box) return
    box.textContent = message ?? ''
    if (message) input.setAttribute('aria-invalid', 'true')
    else input.removeAttribute('aria-invalid')
  }
  function readValues() {
    const values = Object.fromEntries(FIELDS.map(name => [name, form.elements[name].value]))
    values.consent = form.elements.consent.checked
    return values
  }

  function render() {
    const locked = flow.locked
    const busy = state.busy
    fieldset.disabled = locked
    form.setAttribute('aria-busy', String(busy))
    codeSection.hidden = !state.codePhone || Boolean(state.token) || locked
    const ready = Boolean(state.slots?.length) && !state.tooSoon
    submitActions.hidden = locked || ready
    submitButton.disabled = busy
    submitButton.textContent = state.token
      ? 'Zkontrolovat dostupnost termínu'
      : state.codePhone ? 'Ověřit kód a zkontrolovat termín' : 'Poslat ověřovací SMS'
    const wait = flow.resendWait()
    resendButton.disabled = busy || wait > 0
    resendButton.textContent = wait > 0 ? `Poslat SMS znovu za ${wait} s` : 'Poslat SMS znovu'
    review.hidden = !(ready || state.pending) || Boolean(state.result)
    bookButton.disabled = busy
    bookButton.textContent = state.pending ? 'Zkusit rezervaci odeslat znovu' : 'Závazně rezervovat jízdu'
    slotSelect.disabled = Boolean(state.pending)
    success.hidden = !state.result
    clearInterval(timer)
    if (wait > 0 && !codeSection.hidden) timer = setInterval(render, 1000)
  }

  function renderReview() {
    const request = state.request
    summary.replaceChildren()
    for (const [label, value] of [
      ['Jméno', `${request.firstName} ${request.lastName}`],
      ['Telefon', request.phone],
      ['E-mail', request.email],
      ['Odkud', request.pickup],
      ['Kam', request.destination],
      ['Vyzvednutí', state.slots.length === 1 ? formatPickup(state.slots[0]) : `${request.date} ${request.time} – vyberte přesný čas níže`],
    ]) {
      const dt = document.createElement('dt')
      dt.textContent = label
      const dd = document.createElement('dd')
      dd.textContent = value
      summary.append(dt, dd)
    }
    slotField.hidden = state.slots.length < 2
    slotSelect.required = state.slots.length > 1
    slotSelect.replaceChildren(new Option('Vyberte přesný čas vyzvednutí', ''))
    if (state.slots.length > 1) {
      for (const slot of state.slots) slotSelect.append(new Option(formatPickup(slot), slot))
    }
    setFieldError('slot', '')
  }

  function showAvailability(result) {
    if (!result || result.skipped || result.stale) return
    if (result.tooSoon) {
      setMessage('', 'Tento termín nelze rezervovat přes web. Vyberte jiný čas nebo si jízdu domluvte telefonicky na 777 182 346.')
    } else if (!result.slots.length) {
      setMessage('', 'Zadaný termín nelze rezervovat. Zvolte prosím jiné datum nebo čas, případně volejte 777 182 346.')
    } else {
      renderReview()
      setMessage(result.slots.length > 1
        ? 'Zadaný čas se kvůli změně letního a zimního času opakuje. Vyberte prosím přesný čas vyzvednutí a zkontrolujte údaje.'
        : 'Termín je volný. Zkontrolujte údaje a rezervaci závazně potvrďte.')
      render()
      review.focus()
    }
  }

  function showError(error) {
    if (error?.name === 'AbortError') return
    setMessage('', error?.message || 'Něco se nepovedlo. Zkuste to prosím znovu.')
    if (error?.code === 'OUTSIDE_SERVICE_AREA') {
      const call = document.createElement('a')
      call.href = 'tel:+420777182346'
      call.className = 'button button-dark'
      call.textContent = 'Domluvit rezervaci telefonicky: 777 182 346'
      errorBox.append(document.createElement('br'), call)
    }
  }

  async function onSubmit(event) {
    event.preventDefault()
    if (state.busy || flow.locked) return
    setMessage()
    const values = readValues()
    const errors = validateReservation(values, coords, dateBounds(new Date(now())))
    for (const name of [...FIELDS, 'consent']) setFieldError(name, errors[name])
    const first = [...FIELDS, 'consent'].find(name => errors[name])
    if (first) {
      setMessage('', 'Zkontrolujte prosím zvýrazněné údaje.')
      form.elements[first].focus()
      return
    }
    const request = buildReservationRequest(values, coords)
    try {
      if (state.token) {
        const pending = flow.checkAvailability(request)
        render()
        showAvailability(await pending)
      } else if (state.codePhone === request.phone) {
        const code = codeInput.value.replace(/\s/g, '')
        if (!isValidSmsCode(code)) {
          setFieldError('code', 'Zadejte 6místný kód z SMS.')
          codeInput.focus()
          return
        }
        setFieldError('code', '')
        const pending = flow.verifyAndCheck(request, code)
        render()
        showAvailability(await pending)
      } else {
        const pending = flow.requestCode(request.phone)
        render()
        const result = await pending
        if (result?.sent) {
          setMessage(`Ověřovací kód jsme poslali SMS zprávou na číslo ${request.phone}.`)
          render()
          codeInput.focus()
        }
      }
    } catch (error) {
      showError(error)
    } finally {
      render()
    }
  }

  async function onResend() {
    if (state.busy || !state.codePhone) return
    setMessage()
    try {
      const pending = flow.requestCode(state.codePhone)
      render()
      if ((await pending)?.sent) setMessage(`Nový ověřovací kód jsme poslali na číslo ${state.codePhone}.`)
    } catch (error) {
      showError(error)
    } finally {
      render()
    }
  }

  async function onBook() {
    if (state.busy) return
    setMessage()
    const pickupAt = state.pending?.body.pickupAt ?? (state.slots?.length === 1 ? state.slots[0] : slotSelect.value)
    if (!state.pending && !pickupAt) {
      setFieldError('slot', 'Vyberte přesný čas vyzvednutí.')
      slotSelect.focus()
      return
    }
    try {
      const pending = flow.book(pickupAt)
      render()
      const result = await pending
      if (result?.skipped) return
      $('reservation-success-id').textContent = String(result.id)
      $('reservation-success-time').textContent = formatPickup(result.pickupAt)
      render()
      success.focus()
    } catch (error) {
      if (error.retryable) {
        setMessage('', `${error.message} Opakované odeslání stejné rezervace ji nezdvojí. Pokud potíže trvají, volejte 777 182 346.`)
      } else {
        const hint = state.uncertain ? ' Předchozí pokus mohl být přijat – než rezervaci zadáte znovu, ověřte ji prosím na tel. 777 182 346.' : ''
        setMessage('', `${error.message}${hint}`)
      }
    } finally {
      render()
    }
  }

  function onFieldChange(event) {
    const name = event.target.name
    if (!FIELDS.includes(name) && name !== 'consent') return
    if (name in coords && event.type === 'input') coords[name] = null
    const hadCode = Boolean(state.codePhone)
    const hadReview = !review.hidden
    if (!flow.fieldChanged(name)) return
    setFieldError(name, '')
    if (name === 'phone' && hadCode) {
      codeInput.value = ''
      setMessage('Telefonní číslo se změnilo. Nechte si poslat nový ověřovací kód.')
    } else if (hadReview) {
      setMessage('Údaje se změnily. Zkontrolujte prosím dostupnost termínu znovu.')
    }
    render()
  }

  for (const name of ['pickup', 'destination']) {
    setupSuggest(form, name, api, item => {
      coords[name] = suggestionCoords(item)
      flow.fieldChanged(name)
      setFieldError(name, '')
      render()
    })
  }

  fieldset.addEventListener('input', onFieldChange)
  fieldset.addEventListener('change', onFieldChange)
  form.addEventListener('submit', onSubmit)
  resendButton.addEventListener('click', onResend)
  bookButton.addEventListener('click', onBook)
  render()
  return flow
}

function setupSuggest(form, name, api, onSelect) {
  const input = form.elements[name]
  const list = form.querySelector(`#${name}-suggestions`)
  let items = []
  let active = -1
  let timer
  let controller

  function close() {
    list.hidden = true
    list.replaceChildren()
    input.setAttribute('aria-expanded', 'false')
    input.removeAttribute('aria-activedescendant')
    items = []
    active = -1
  }
  function setActive(index) {
    active = index
    for (const [i, option] of [...list.children].entries()) option.setAttribute('aria-selected', String(i === index))
    if (index >= 0) input.setAttribute('aria-activedescendant', `${name}-option-${index}`)
    else input.removeAttribute('aria-activedescendant')
  }
  function select(index) {
    const item = items[index]
    if (!item || !suggestionCoords(item)) return
    input.value = suggestionText(item)
    close()
    onSelect(item)
  }
  function showNote(text) {
    const note = document.createElement('li')
    note.className = 'suggestion-note'
    note.setAttribute('aria-disabled', 'true')
    note.textContent = text
    list.replaceChildren(note)
    list.hidden = false
    input.setAttribute('aria-expanded', 'true')
  }

  input.addEventListener('input', () => {
    clearTimeout(timer)
    controller?.abort()
    const query = input.value.trim()
    close()
    if (query.length < SUGGEST_MIN_LENGTH) return
    timer = setTimeout(async () => {
      controller = new AbortController()
      try {
        const data = await api.suggest(query, controller.signal)
        if (input.value.trim() !== query || document.activeElement !== input) return
        items = (Array.isArray(data.items) ? data.items : []).filter(item => suggestionText(item) && suggestionCoords(item))
        if (!items.length) {
          showNote('Adresu jsme nenašli. Zkuste ji zadat jinak.')
          return
        }
        list.replaceChildren(...items.map((item, index) => {
          const option = document.createElement('li')
          option.id = `${name}-option-${index}`
          option.setAttribute('role', 'option')
          option.setAttribute('aria-selected', 'false')
          option.textContent = suggestionText(item)
          if (item.label) {
            const type = document.createElement('small')
            type.textContent = item.label
            option.append(type)
          }
          return option
        }))
        list.hidden = false
        input.setAttribute('aria-expanded', 'true')
      } catch (error) {
        if (error?.name !== 'AbortError') showNote('Našeptávač adres je dočasně nedostupný. Zkuste to prosím za chvíli.')
      }
    }, 300)
  })
  input.addEventListener('keydown', event => {
    if (list.hidden || !items.length) {
      if (event.key === 'Escape') close()
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((active + step + items.length) % items.length)
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault()
      select(active)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close()
    }
  })
  list.addEventListener('mousedown', event => event.preventDefault())
  list.addEventListener('click', event => {
    const option = event.target.closest('[role="option"]')
    if (option) select([...list.children].indexOf(option))
  })
  input.addEventListener('blur', close)
}
