async function sha256hex(text) {
  const encoder = new TextEncoder()
  const data = encoder.encode(text)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

export async function hashPassword(plaintext) {
  return sha256hex(plaintext)
}

export async function verifyPassword(plaintext, hash) {
  const h = await sha256hex(plaintext)
  return h === hash
}
