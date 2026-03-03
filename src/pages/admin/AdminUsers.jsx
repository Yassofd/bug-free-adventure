import { useState } from 'react'
import { Users, Shield, Search, UserCheck, UserX } from 'lucide-react'
import styles from './Admin.module.css'

const DEMO_USERS = [
  { id: '1', full_name: 'Ali Hassan',    email: 'ali@test.com',   role: 'student',   created_at: '2026-01-10', active: true  },
  { id: '2', full_name: 'Sara Morel',    email: 'sara@test.com',  role: 'student',   created_at: '2026-01-15', active: true  },
  { id: '3', full_name: 'Prof Dupont',   email: 'prof@test.com',  role: 'professor', created_at: '2026-01-05', active: true  },
  { id: '4', full_name: 'Karim B.',      email: 'karim@test.com', role: 'student',   created_at: '2026-02-01', active: false },
  { id: '5', full_name: 'Admin Root',    email: 'admin@test.com', role: 'admin',     created_at: '2026-01-01', active: true  },
]

const ROLE_COLORS = { admin: 'var(--orange)', professor: 'var(--purple)', student: 'var(--accent)' }

export default function AdminUsers() {
  const [users, setUsers] = useState(DEMO_USERS)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filtered = users.filter(u => {
    const matchSearch = u.full_name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || u.role === filter
    return matchSearch && matchFilter
  })

  function toggleActive(id) {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, active: !u.active } : u))
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Gestion des Utilisateurs</h1>
          <p className={styles.sub}>{users.length} utilisateurs enregistrés</p>
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.searchWrap}>
          <Search size={15} className={styles.searchIcon} />
          <input className={styles.searchInput} placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className={styles.filters}>
          {['all','student','professor','admin'].map(f => (
            <button key={f} className={`${styles.filterBtn} ${filter === f ? styles.active : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'Tous' : f}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.userList}>
        {filtered.map(u => (
          <div key={u.id} className={`${styles.userItem} ${!u.active ? styles.inactive : ''}`}>
            <div className={styles.userAvatar}>{u.full_name[0]}</div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{u.full_name}</span>
              <span className={styles.userEmail}>{u.email}</span>
            </div>
            <span className={styles.userRole} style={{color: ROLE_COLORS[u.role], background: ROLE_COLORS[u.role] + '15'}}>
              {u.role}
            </span>
            <span className={styles.userDate}>{new Date(u.created_at).toLocaleDateString('fr-FR')}</span>
            <button className={`${styles.toggleBtn} ${u.active ? styles.activeBtn : styles.inactiveBtn}`} onClick={() => toggleActive(u.id)}>
              {u.active ? <><UserCheck size={13} /> Actif</> : <><UserX size={13} /> Inactif</>}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
