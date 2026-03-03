import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Clock, Calendar, ChevronRight, Lock, CheckCircle, AlertCircle } from 'lucide-react'
import styles from './ExamsPage.module.css'

const DEMO_EXAMS = [
  { id: 'e1', title: 'Examen Final — Réseaux TCP/IP',      description: 'Évaluation complète sur les réseaux : OSI, TCP/IP, routage, VLAN.',    time_limit: 90,  total_points: 100, passing_score: 50, available_from: '2026-03-01', available_to: '2026-03-31', status: 'available', courses: { title: 'Réseaux TCP/IP' },    submission: null },
  { id: 'e2', title: 'Examen Midterm — Développement Web', description: 'HTML, CSS, JavaScript et bases de React.',                               time_limit: 60,  total_points: 80,  passing_score: 40, available_from: '2026-03-05', available_to: '2026-03-20', status: 'submitted', courses: { title: 'Développement Web' }, submission: { score: 68, grade: '17/20', status: 'graded' } },
  { id: 'e3', title: 'Examen Cybersécurité Offensive',     description: 'Pentest, OWASP Top 10, exploitation de vulnérabilités.',                 time_limit: 120, total_points: 100, passing_score: 60, available_from: '2026-04-01', available_to: '2026-04-15', status: 'locked',    courses: { title: 'Cybersécurité' },     submission: null },
  { id: 'e4', title: 'Examen Linux Administration',        description: 'Commandes shell, gestion des services, scripts bash, Docker.',           time_limit: 75,  total_points: 100, passing_score: 50, available_from: '2026-03-10', available_to: '2026-03-25', status: 'available', courses: { title: 'Linux & Systèmes' },  submission: null },
]

const STATUS = {
  available: { label: 'Disponible',  color: 'var(--green)',  bg: 'var(--green-dim)',  icon: CheckCircle },
  submitted:  { label: 'Soumis',     color: 'var(--accent)', bg: 'var(--accent-dim)', icon: CheckCircle },
  locked:     { label: 'Verrouillé', color: 'var(--text3)',  bg: 'var(--surface2)',   icon: Lock },
  graded:     { label: 'Noté',       color: 'var(--orange)', bg: 'var(--orange-dim)', icon: AlertCircle },
}

export default function ExamsPage() {
  const [filter, setFilter] = useState('all')

  const filtered = DEMO_EXAMS.filter(e => {
    if (filter === 'available') return e.status === 'available'
    if (filter === 'done')      return e.status === 'submitted' || e.submission
    return true
  })

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Examens</h1>
          <p className={styles.sub}>Évaluations officielles avec notation par le professeur</p>
        </div>
      </div>

      {/* Filtres */}
      <div className={styles.filters}>
        {[
          { key: 'all',       label: 'Tous' },
          { key: 'available', label: 'Disponibles' },
          { key: 'done',      label: 'Soumis' },
        ].map(f => (
          <button key={f.key}
            className={`${styles.filterBtn} ${filter === f.key ? styles.active : ''}`}
            onClick={() => setFilter(f.key)}
          >{f.label}</button>
        ))}
      </div>

      {/* Liste examens */}
      <div className={styles.list}>
        {filtered.map(exam => {
          const st     = STATUS[exam.submission?.status || exam.status] || STATUS.available
          const Icon   = st.icon
          const locked = exam.status === 'locked'
          return (
            <div key={exam.id} className={`${styles.card} ${locked ? styles.locked : ''}`}>
              <div className={styles.cardLeft}>
                <div className={styles.cardIcon}>
                  <FileText size={22} color="var(--orange)" />
                </div>
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardTop}>
                  <span className={styles.cardCourse}>{exam.courses?.title}</span>
                  <span className={styles.statusBadge} style={{ color: st.color, background: st.bg }}>
                    <Icon size={12} /> {st.label}
                  </span>
                </div>
                <h3 className={styles.cardTitle}>{exam.title}</h3>
                <p className={styles.cardDesc}>{exam.description}</p>
                <div className={styles.cardMeta}>
                  <span><Clock size={13} /> {exam.time_limit} min</span>
                  <span><FileText size={13} /> {exam.total_points} pts</span>
                  <span><Calendar size={13} /> Jusqu'au {new Date(exam.available_to).toLocaleDateString('fr-FR')}</span>
                </div>
                {exam.submission?.score !== undefined && (
                  <div className={styles.gradeRow}>
                    <span>Note obtenue :</span>
                    <span className={styles.gradeVal} style={{
                      color: exam.submission.score >= exam.passing_score ? 'var(--green)' : 'var(--red)'
                    }}>
                      {exam.submission.grade || exam.submission.score + '%'}
                    </span>
                  </div>
                )}
              </div>
              <div className={styles.cardAction}>
                {!locked && exam.status === 'available' && (
                  <Link to={`/exams/${exam.id}`} className={styles.actionBtn}>
                    Commencer <ChevronRight size={15} />
                  </Link>
                )}
                {exam.submission && (
                  <Link to={`/exams/${exam.id}`} className={styles.viewBtn}>
                    Voir résultat
                  </Link>
                )}
                {locked && (
                  <span className={styles.lockedMsg}><Lock size={13} /> Bientôt disponible</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
