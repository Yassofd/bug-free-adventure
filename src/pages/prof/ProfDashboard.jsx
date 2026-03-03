import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { BookOpen, Brain, FileText, Users, ChevronRight, Plus, TrendingUp } from 'lucide-react'
import styles from './Prof.module.css'

const DEMO_STATS = {
  courses: 3, quizzes: 8, exams: 2, students: 24
}

const DEMO_RECENT = [
  { id: 1, type: 'submission', text: 'Ali Hassan a soumis l\'examen Réseaux TCP/IP',  time: 'il y a 2h'  },
  { id: 2, type: 'enroll',     text: 'Sara Morel s\'est inscrite au cours Linux',      time: 'il y a 4h'  },
  { id: 3, type: 'quiz',       text: 'Nouveau score : 95% sur Quiz OSI par Ahmed',     time: 'il y a 6h'  },
  { id: 4, type: 'enroll',     text: 'Karim B. s\'est inscrit au cours Cybersécurité', time: 'hier'       },
]

export default function ProfDashboard() {
  const { profile } = useAuth()

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Tableau de bord Professeur</h1>
          <p className={styles.sub}>Bonjour {profile?.full_name?.split(' ')[0]} 👋 — Voici l'activité récente</p>
        </div>
        <Link to="/prof/courses" className={styles.addBtn}>
          <Plus size={16} /> Nouveau cours
        </Link>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        {[
          { icon: BookOpen, label: 'Mes cours',    value: DEMO_STATS.courses,  color: 'var(--accent)',  to: '/prof/courses' },
          { icon: Users,    label: 'Étudiants',    value: DEMO_STATS.students, color: 'var(--green)',   to: '/prof/courses' },
          { icon: Brain,    label: 'Quiz créés',   value: DEMO_STATS.quizzes,  color: 'var(--purple)',  to: '/prof/quizzes' },
          { icon: FileText, label: 'Examens',      value: DEMO_STATS.exams,    color: 'var(--orange)',  to: '/prof/exams'   },
        ].map(({ icon: Icon, label, value, color, to }) => (
          <Link key={label} to={to} className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: color + '22' }}>
              <Icon size={20} color={color} />
            </div>
            <div className={styles.statVal}>{value}</div>
            <div className={styles.statLab}>{label}</div>
          </Link>
        ))}
      </div>

      <div className={styles.twoCol}>
        {/* Activité récente */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3>Activité récente</h3>
          </div>
          <div className={styles.activityList}>
            {DEMO_RECENT.map(item => (
              <div key={item.id} className={styles.actItem}>
                <div className={styles.actDot} />
                <div className={styles.actContent}>
                  <p>{item.text}</p>
                  <span>{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Accès rapides */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3>Actions rapides</h3>
          </div>
          <div className={styles.quickList}>
            {[
              { to: '/prof/courses', icon: BookOpen, label: 'Gérer mes cours',    color: 'var(--accent)'  },
              { to: '/prof/quizzes', icon: Brain,    label: 'Créer un quiz',      color: 'var(--purple)'  },
              { to: '/prof/exams',   icon: FileText, label: 'Créer un examen',    color: 'var(--orange)'  },
              { to: '/prof/grades',  icon: TrendingUp,label: 'Corriger les notes', color: 'var(--green)'  },
            ].map(({ to, icon: Icon, label, color }) => (
              <Link key={to} to={to} className={styles.quickItem}>
                <Icon size={18} color={color} />
                <span>{label}</span>
                <ChevronRight size={15} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
