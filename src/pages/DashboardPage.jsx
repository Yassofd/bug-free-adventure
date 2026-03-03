import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getStudentStats, getGrades } from '../lib/api'
import { BookOpen, Brain, FileText, BarChart2, TrendingUp, Award, ChevronRight } from 'lucide-react'
import styles from './DashboardPage.module.css'

export default function DashboardPage() {
  const { profile } = useAuth()
  const [stats,   setStats]   = useState({ courses: 0, quizzes: 0, avgScore: 0, passed: 0 })
  const [grades,  setGrades]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile) return
    async function load() {
      const [statsData, gradesData] = await Promise.all([
        getStudentStats(profile.id),
        getGrades(profile.id),
      ])
      setStats(statsData)
      setGrades((gradesData.data || []).slice(0, 5))
      setLoading(false)
    }
    load()
  }, [profile])

  const hour     = new Date().getHours()
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir'

  if (loading) return <div className="loader-full" />

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{greeting}, <span>{profile?.full_name?.split(' ')[0] ?? ''} 👋</span></h1>
          <p className={styles.sub}>Voici un résumé de ta progression</p>
        </div>
        <Link to="/courses" className={styles.ctaBtn}>
          <BookOpen size={16} /> Continuer à apprendre
        </Link>
      </div>

      <div className={styles.statsGrid}>
        {[
          { icon: BookOpen,   label: 'Cours inscrits', value: stats.courses,       color: 'blue',   to: '/courses' },
          { icon: Brain,      label: 'Quiz complétés', value: stats.quizzes,       color: 'purple', to: '/quizzes' },
          { icon: TrendingUp, label: 'Score moyen',    value: stats.avgScore + '%',color: 'green',  to: '/grades'  },
          { icon: Award,      label: 'Quiz réussis',   value: stats.passed,        color: 'orange', to: '/grades'  },
        ].map(({ icon: Icon, label, value, color, to }) => (
          <Link key={label} to={to} className={`${styles.statCard} ${styles[color]}`}>
            <div className={styles.statIcon}><Icon size={20} /></div>
            <div className={styles.statValue}>{value}</div>
            <div className={styles.statLabel}>{label}</div>
          </Link>
        ))}
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>Domaines disponibles</h2>
          <Link to="/courses" className={styles.seeAll}>Voir tous <ChevronRight size={14} /></Link>
        </div>
        <div className={styles.domainsGrid}>
          {[
            { label: 'Réseaux',       slug: 'reseaux',        icon: '🌐', color: '#3b82f6', desc: 'CCNA, TCP/IP, VLAN' },
            { label: 'Développement', slug: 'developpement',  icon: '💻', color: '#8b5cf6', desc: 'Web, Python, JS' },
            { label: 'Cybersécurité', slug: 'cybersecurite',  icon: '🔐', color: '#ef4444', desc: 'Pentest, OWASP, CTF' },
            { label: 'Linux & Sys',   slug: 'linux-systemes', icon: '🐧', color: '#10b981', desc: 'Shell, Docker, Admin' },
          ].map(d => (
            <Link key={d.slug} to={`/courses?cat=${d.slug}`} className={styles.domainCard} style={{'--c': d.color}}>
              <span className={styles.domainIcon}>{d.icon}</span>
              <div>
                <div className={styles.domainName}>{d.label}</div>
                <div className={styles.domainDesc}>{d.desc}</div>
              </div>
              <ChevronRight size={16} className={styles.domainArrow} />
            </Link>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>Dernières notes</h2>
          <Link to="/grades" className={styles.seeAll}>Tout voir <ChevronRight size={14} /></Link>
        </div>
        {grades.length === 0 ? (
          <div className={styles.empty}>
            <BarChart2 size={32} color="var(--text3)" />
            <p>Aucune note pour l'instant — commence un quiz !</p>
            <Link to="/quizzes" className={styles.emptyBtn}>Faire un quiz</Link>
          </div>
        ) : (
          <div className={styles.gradesList}>
            {grades.map(g => (
              <div key={g.id} className={styles.gradeItem}>
                <div className={styles.gradeInfo}>
                  <span className={styles.gradeTitle}>{g.title ?? 'Note'}</span>
                  <span className={styles.gradeCourse}>{g.courses?.title ?? '—'}</span>
                </div>
                <div className={styles.gradeScore} style={{
                  color: g.score >= 70 ? 'var(--green)' : g.score >= 50 ? 'var(--orange)' : 'var(--red)'
                }}>
                  {g.score}/{g.max_score}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.quickLinks}>
        {[
          { to: '/quizzes', icon: Brain,    label: 'Faire un quiz',    color: 'var(--purple)' },
          { to: '/exams',   icon: FileText, label: 'Mes examens',      color: 'var(--orange)' },
          { to: '/grades',  icon: BarChart2,label: 'Mes statistiques', color: 'var(--green)'  },
        ].map(({ to, icon: Icon, label, color }) => (
          <Link key={to} to={to} className={styles.quickLink}>
            <Icon size={18} color={color} />
            <span>{label}</span>
            <ChevronRight size={14} />
          </Link>
        ))}
      </div>
    </div>
  )
}
