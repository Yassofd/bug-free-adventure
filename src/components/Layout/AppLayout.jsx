import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import {
  LayoutDashboard, BookOpen, Brain, FileText,
  BarChart2, User, LogOut, Menu, X,
  GraduationCap, Users, ShieldCheck
} from 'lucide-react'
import styles from './AppLayout.module.css'

// Navigation selon le rôle
const studentNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/courses',   icon: BookOpen,         label: 'Cours' },
  { to: '/quizzes',   icon: Brain,            label: 'Quiz' },
  { to: '/exams',     icon: FileText,         label: 'Examens' },
  { to: '/grades',    icon: BarChart2,        label: 'Notes & Stats' },
]

const profNav = [
  { to: '/prof/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/prof/courses',   icon: BookOpen,         label: 'Mes cours' },
  { to: '/prof/quizzes',   icon: Brain,            label: 'Mes quiz' },
  { to: '/prof/exams',     icon: FileText,         label: 'Mes examens' },
  { to: '/prof/grades',    icon: BarChart2,        label: 'Notes' },
]

const adminNav = [
  { to: '/admin/dashboard', icon: ShieldCheck,     label: 'Dashboard Admin' },
  { to: '/admin/users',     icon: Users,           label: 'Utilisateurs' },
  { to: '/courses',         icon: BookOpen,        label: 'Tous les cours' },
]

// Couleur par catégorie
const categoryColors = {
  reseaux:       '#3b82f6',
  developpement: '#8b5cf6',
  cybersecurite: '#ef4444',
  'linux-systemes': '#10b981',
}

export default function AppLayout() {
  const { profile, role, signOut } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const nav = role === 'admin' ? adminNav
            : role === 'professor' ? profNav
            : studentNav

  async function handleLogout() {
    await signOut()
    toast.success('Déconnexion réussie')
    navigate('/')
  }

  const roleLabel = role === 'admin' ? 'Administrateur'
                  : role === 'professor' ? 'Professeur'
                  : 'Étudiant'

  const roleBadgeClass = role === 'admin' ? styles.badgeAdmin
                       : role === 'professor' ? styles.badgeProf
                       : styles.badgeStudent

  return (
    <div className={styles.layout}>

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />
      )}

      {/* SIDEBAR */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : ''}`}>

        {/* Logo */}
        <div className={styles.logo}>
          <GraduationCap size={22} color="var(--accent)" />
          <span className={styles.logoText}>EduTech</span>
          <button className={styles.closeBtn} onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* Profil mini */}
        <div className={styles.profileMini}>
          <div className={styles.avatar}>
            {profile?.avatar_url
              ? <img src={profile.avatar_url} alt="avatar" />
              : profile?.full_name?.[0]?.toUpperCase() ?? '?'
            }
          </div>
          <div className={styles.profileInfo}>
            <span className={styles.profileName}>{profile?.full_name ?? 'Utilisateur'}</span>
            <span className={`${styles.roleBadge} ${roleBadgeClass}`}>{roleLabel}</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className={styles.nav}>
          <span className={styles.navSection}>NAVIGATION</span>
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.active : ''}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bas de sidebar */}
        <div className={styles.sidebarBottom}>
          <NavLink to="/profile" className={styles.navItem} onClick={() => setSidebarOpen(false)}>
            <User size={18} />
            <span>Profil</span>
          </NavLink>
          <button className={`${styles.navItem} ${styles.logoutBtn}`} onClick={handleLogout}>
            <LogOut size={18} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <div className={styles.main}>
        {/* Header mobile */}
        <header className={styles.mobileHeader}>
          <button className={styles.menuBtn} onClick={() => setSidebarOpen(true)}>
            <Menu size={22} />
          </button>
          <span className={styles.mobileTitle}>EduTech</span>
          <div className={styles.mobileAvatar}>
            {profile?.full_name?.[0]?.toUpperCase() ?? '?'}
          </div>
        </header>

        {/* Page */}
        <div className={styles.page}>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
