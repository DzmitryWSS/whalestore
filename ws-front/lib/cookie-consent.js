// The visitor's cookie choice lives in localStorage: 'all' (necessary + statistics) or 'necessary'. Statistics (Яндекс Метрика) start only after 'all'.
export const COOKIE_KEY = 'ws-cookie-consent'
export const NOTICE_KEY = 'ws-price-notice'
export const CONSENT_EVENT = 'ws-cookie-consent'

export const readFlag = (key) => { try { return window.localStorage.getItem(key) } catch { return null } }
export const writeFlag = (key, value) => { try { window.localStorage.setItem(key, value) } catch { /* private mode: the choice is just not remembered */ } }

export const setCookieConsent = (value) => {
  writeFlag(COOKIE_KEY, value)
  window.dispatchEvent(new Event(CONSENT_EVENT))
}
