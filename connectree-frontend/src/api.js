export function clientId() {
  let id = localStorage.getItem('clientId')
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem('clientId', id)
  }
  return id
}

export async function api(path, options = {}) {
  const res = await fetch('http://localhost:5000' + path, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-client-id': clientId()
    },
    credentials: 'include',
    body: options.body ? JSON.stringify(options.body) : undefined
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}