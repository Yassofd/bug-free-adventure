import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'
import { User, Mail, Shield, BookOpen, Brain, Award, Save } from 'lucide-react'
import styles from './ProfilePage.module.css'

export default function ProfilePage() {
  const { profile, role } = useAuth()
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    bio:       profile?.bio       || '',
  })
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!profile) return
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: form.full_name, bio: form.bio })
      .eq('id', profile.id)
    if (error) toast.error('Erreur lors de la sauvegarde')
    else       toast.success('Profil mis à jour !')
    setSaving(false)
  }

  const roleLabel = role === 'admin' ? 'Administrateur' : role === 'professor' ? 'Professeur' : 'Étudiant'
  const roleColor = role === 'admin' ? 'var(--orange)' : role === 'professor' ? 'var(--purple)' : 'var(--accent)'

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Mon Profil</h1>

      <div className={styles.grid}>
        {/* Carte profil */}
        <div className={styles.profileCard}>
          <div className={styles.avatarBig}>
            {profile?.avatar_url
              ? <img src={profile.avatar_url} alt="avatar" />
              : profile?.full_name?.[0]?.toUpperCase() ?? '?'
            }
          </div>
          <h2 className={styles.profileName}>{profile?.full_name}</h2>
          <span className={styles.roleBadge} style={{ color: roleColor, borderColor: roleColor + '44', background: roleColor + '15' }}>
            {roleLabel}
          </span>
          <p className={styles.profileEmail}><Mail size={13} /> {profile?.email}</p>

          {/* Stats rapides */}
          <div className={styles.profileStats}>
            {[
              { icon: BookOpen, label: 'Cours',   value: 3, color: 'var(--accent)'  },
              { icon: Brain,    label: 'Quiz',     value: 8, color: 'var(--purple)'  },
              { icon: Award,    label: 'Certifs',  value: 1, color: 'var(--orange)'  },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className={styles.profileStat}>
                <Icon size={16} color={color} />
                <span className={styles.statVal}>{value}</span>
                <span className={styles.statLab}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Formulaire édition */}
        <div className={styles.editCard}>
          <h3 className={styles.editTitle}>Modifier mes informations</h3>

          <div className={styles.field}>
            <label><User size={13} /> Nom complet</label>
            <input
              type="text"
              value={form.full_name}
              onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
              className={styles.input}
              placeholder="Ton nom complet"
            />
          </div>

          <div className={styles.field}>
            <label><Mail size={13} /> Email</label>
            <input
              type="email"
              value={profile?.email || ''}
              className={styles.input}
              disabled
            />
            <span className={styles.hint}>L'email ne peut pas être modifié</span>
          </div>

          <div className={styles.field}>
            <label><Shield size={13} /> Rôle</label>
            <input value={roleLabel} className={styles.input} disabled />
          </div>

          <div className={styles.field}>
            <label>Biographie</label>
            <textarea
              value={form.bio}
              onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              className={styles.textarea}
              placeholder="Décris-toi en quelques mots..."
              rows={4}
            />
          </div>

          <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
            <Save size={16} />
            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
        </div>
      </div>
    </div>
  )
}
