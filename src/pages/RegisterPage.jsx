import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { GraduationCap, Mail, Lock, User, BookOpen } from 'lucide-react'
import styles from './AuthPage.module.css'

export default function RegisterPage() {
  const { signUp }  = useAuth()
  const navigate    = useNavigate()
  const [form, setForm]       = useState({ fullName: '', email: '', password: '', role: 'student' })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.fullName) { setError('Nom requis'); return }
    if (!form.email)    { setError('Email requis'); return }
    if (form.password.length < 6) { setError('Mot de passe trop court'); return }

    setLoading(true)
    try {
      await signUp({ email: form.email, password: form.password, fullName: form.fullName, role: form.role })
      setSuccess('Compte créé ! Redirection...')
      setTimeout(() => navigate('/dashboard'), 1500)
    } catch (err) {
      console.error('SignUp error:', err)
      setError(err.message ?? 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.grid} />
      <div className={styles.card}>
        <div className={styles.brand}>
          <GraduationCap size={28} color="var(--accent)" />
          <span>EduTech</span>
        </div>
        <h1 className={styles.title}>Créer un compte</h1>

        {/* Messages */}
        {error   && <div style={{background:'#ef444422',border:'1px solid #ef4444',borderRadius:6,padding:'10px 14px',color:'#ef4444',fontSize:'0.85rem'}}>{error}</div>}
        {success && <div style={{background:'#10b98122',border:'1px solid #10b981',borderRadius:6,padding:'10px 14px',color:'#10b981',fontSize:'0.85rem'}}>{success}</div>}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label>Nom complet</label>
            <div className={styles.inputWrap}>
              <User size={16} className={styles.inputIcon} />
              <input
                type="text"
                placeholder="Prénom Nom"
                value={form.fullName}
                onChange={e => setForm(f => ({...f, fullName: e.target.value}))}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label>Email</label>
            <div className={styles.inputWrap}>
              <Mail size={16} className={styles.inputIcon} />
              <input
                type="email"
                placeholder="toi@exemple.com"
                value={form.email}
                onChange={e => setForm(f => ({...f, email: e.target.value}))}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label>Mot de passe</label>
            <div className={styles.inputWrap}>
              <Lock size={16} className={styles.inputIcon} />
              <input
                type="password"
                placeholder="Min. 6 caractères"
                value={form.password}
                onChange={e => setForm(f => ({...f, password: e.target.value}))}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label>Tu es ...</label>
            <div className={styles.roleGrid}>
              {[
                { value: 'student',   label: '🎓 Étudiant' },
                { value: 'professor', label: '👨‍🏫 Professeur' },
              ].map(r => (
                <button key={r.value} type="button"
                  className={`${styles.roleBtn} ${form.role === r.value ? styles.roleActive : ''}`}
                  onClick={() => setForm(f => ({...f, role: r.value}))}
                >{r.label}</button>
              ))}
            </div>
          </div>

          <button className={styles.btn} type="submit" disabled={loading}>
            {loading ? <span className={styles.spinner} /> : <BookOpen size={17} />}
            {loading ? 'Création...' : 'Créer mon compte'}
          </button>
        </form>

        <p className={styles.footer}>
          Déjà un compte ? <Link to="/login" className={styles.link}>Se connecter</Link>
        </p>
      </div>
    </div>
  )
}
