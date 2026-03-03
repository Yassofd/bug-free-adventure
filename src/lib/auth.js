import { supabase } from './supabase'

const JWT_SECRET = 'edutech_secret_2026'
const TOKEN_KEY  = 'edutech_token'

// ---- Helpers JWT simples (sans dépendance) ----
function btoa64(obj) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function createToken(payload) {
  const header  = btoa64({ alg: 'HS256', typ: 'JWT' })
  const body    = btoa64({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
  const sig     = btoa64({ s: JWT_SECRET + body })
  return `${header}.${body}.${sig}`
}

function parseToken(token) {
  try {
    const [, body] = token.split('.')
    const decoded  = JSON.parse(decodeURIComponent(escape(atob(
      body.replace(/-/g, '+').replace(/_/g, '/')
    ))))
    if (decoded.exp < Date.now()) return null
    return decoded
  } catch { return null }
}

// ---- Hash password simple (SHA-256 via Web Crypto) ----
async function hashPassword(password) {
  const encoder = new TextEncoder()
  const data    = encoder.encode(password + JWT_SECRET)
  const hash    = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
}

// ---- API Auth ----

export async function registerUser({ email, password, fullName, role = 'student' }) {
  // Vérifier si email déjà pris
  const { data: existing } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email)
    .single()

  if (existing) throw new Error('Cet email est déjà utilisé')

  // Hasher le mot de passe
  const hashedPassword = await hashPassword(password)

  // Récupérer le role_id
  const { data: roleData } = await supabase
    .from('roles')
    .select('id')
    .eq('name', role)
    .single()

  // Insérer le profil
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      email,
      full_name:       fullName,
      role_id:         roleData?.id ?? 3,
      hashed_password: hashedPassword,
      auth_id:         crypto.randomUUID(),
    })
    .select('*, roles(name)')
    .single()

  if (error) throw new Error(error.message)

  // Créer et sauvegarder le token
  const token = createToken({ id: data.id, email, role: roleData?.id ?? 3 })
  localStorage.setItem(TOKEN_KEY, token)

  return data
}

export async function loginUser({ email, password }) {
  const hashedPassword = await hashPassword(password)

  const { data, error } = await supabase
    .from('profiles')
    .select('*, roles(name)')
    .eq('email', email)
    .eq('hashed_password', hashedPassword)
    .single()

  if (error || !data) throw new Error('Email ou mot de passe incorrect')

  const token = createToken({ id: data.id, email, role: data.role_id })
  localStorage.setItem(TOKEN_KEY, token)

  return data
}

export function logoutUser() {
  localStorage.removeItem(TOKEN_KEY)
}

export function getStoredToken() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null
  return parseToken(token)
}

export async function getStoredProfile() {
  const tokenData = getStoredToken()
  if (!tokenData) return null

  const { data } = await supabase
    .from('profiles')
    .select('*, roles(name)')
    .eq('id', tokenData.id)
    .single()

  return data
}
