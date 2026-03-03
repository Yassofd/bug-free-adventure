import { useState } from 'react'
import { Users, BookOpen, Brain, TrendingUp, ShieldCheck } from 'lucide-react'
import styles from './Admin.module.css'

const DEMO_STATS = { students: 24, professors: 3, courses: 8, quizzes: 15, enrollments: 67 }

export default function AdminDashboard() {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard Admin</h1>
          <p className={styles.sub}>Vue globale de la plateforme</p>
        </div>
        <span className={styles.adminBadge}><ShieldCheck size={14} /> Administrateur</span>
      </div>

      <div className={styles.statsGrid}>
        {[
          { icon: Users,    label: 'Étudiants',    value: DEMO_STATS.students,    color: 'var(--accent)'  },
          { icon: Users,    label: 'Professeurs',  value: DEMO_STATS.professors,  color: 'var(--purple)'  },
          { icon: BookOpen, label: 'Cours',        value: DEMO_STATS.courses,     color: 'var(--green)'   },
          { icon: Brain,    label: 'Quiz',         value: DEMO_STATS.quizzes,     color: 'var(--orange)'  },
          { icon: TrendingUp,label: 'Inscriptions',value: DEMO_STATS.enrollments, color: 'var(--red)'     },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className={styles.statCard}>
            <div className={styles.statIcon} style={{background: color + '22'}}>
              <Icon size={20} color={color} />
            </div>
            <div className={styles.statVal}>{value}</div>
            <div className={styles.statLab}>{label}</div>
          </div>
        ))}
      </div>

      <div className={styles.infoCard}>
        <h3>🚧 Fonctionnalités Admin</h3>
        <p>Gestion complète des utilisateurs, des cours et des statistiques globales. Connecte Supabase pour activer toutes les fonctionnalités.</p>
      </div>
    </div>
  )
}
