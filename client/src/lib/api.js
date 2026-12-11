const BASE = '/api/v1'

export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = Array.isArray(errors) ? errors : []
  }
}

export class AuthError extends ApiError {
  constructor(message = 'Your session has expired. Please sign in again.', errors = []) {
    super(message, 401, errors)
    this.name = 'AuthError'
  }
}

export function getAccessToken() {
  return localStorage.getItem('at_access')
}

export function getRefreshToken() {
  return localStorage.getItem('at_refresh')
}

export function setTokens({ access, refresh }) {
  if (access) localStorage.setItem('at_access', access)
  if (refresh) localStorage.setItem('at_refresh', refresh)
}

export function clearTokens() {
  localStorage.removeItem('at_access')
  localStorage.removeItem('at_refresh')
}

function getErrorDetails(json, status) {
  const message =
    json && typeof json.message === 'string' ? json.message : 'Request failed'
  const errors = json && Array.isArray(json.errors) ? json.errors : []
  return new ApiError(message, status, errors)
}

function expireSession(message, errors = []) {
  clearTokens()
  window.dispatchEvent(new Event('at_auth_expired'))
  return new AuthError(message, errors)
}

async function request(path, options, retried) {
  const { method = 'GET', body, auth = true } = options
  const headers = {}

  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth) {
    const accessToken = getAccessToken()
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  }

  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
  const json = await response.json()

  if (response.status === 401 && auth) {
    const requestError = getErrorDetails(json, response.status)
    if (retried) {
      throw expireSession(requestError.message, requestError.errors)
    }

    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      throw expireSession(requestError.message, requestError.errors)
    }

    try {
      const refreshResponse = await fetch(`${BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })
      const refreshJson = await refreshResponse.json()

      if (!refreshResponse.ok || refreshJson.success === false) {
        throw getErrorDetails(refreshJson, refreshResponse.status)
      }

      const tokens = refreshJson.data
      if (!tokens?.accessToken || !tokens?.refreshToken) {
        throw new ApiError('The server returned invalid refresh tokens.', refreshResponse.status)
      }

      setTokens({ access: tokens.accessToken, refresh: tokens.refreshToken })
      return request(path, options, true)
    } catch (error) {
      if (error instanceof AuthError) throw error
      const message = error instanceof Error ? error.message : 'Unable to refresh your session'
      const errors = error instanceof ApiError ? error.errors : []
      throw expireSession(message, errors)
    }
  }

  if (!response.ok || json.success === false) {
    throw getErrorDetails(json, response.status)
  }

  return json.data
}

export async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  return request(path, { method, body, auth }, false)
}
