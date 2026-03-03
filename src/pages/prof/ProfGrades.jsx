import { useState } from 'react'
import { BarChart2, CheckCircle, Clock, User } from 'lucide-react'
import styles from './Prof.module.css'
import toast from 'react-hot-toast'

const DEMO_SUBMISSIONS = [
  { id: 's1', student: 'Ali Hassan',   exam: 'Examen Final Réseaux',  submitted_at: '2026-03-14', status: 'submitted', score: null },
  { id: 's2', student: 'Sara Morel',   exam: 'Examen Final Réseaux',  submitted_at: '2026-03-14', status: 'submitted', score: null },
  { id: 's3', student: 'Karim B.',     exam: 'Examen Linux Midterm',  submitted_at: '2026-03-10', status: 'graded',    score: 78   },
  { id: 's4', student: 'Fatima Z.',    exam: 'Examen Linux Midterm',  submitted_at: '2026-03-10', status: 'graded',    score: 91   },
]

export default function ProfGrades() {
  const [submissions, setSubmissions] = useState(DEMO_SUBMISSIONS)
  const [grading, setGrading] = useState({})

  function setScore(id, val) {
    setGrading(prev => ({ ...prev, [id]: val }))
  }

  function submitGrade(id) {
    const score = grading[id]
    if (!score) return toast.error('Entre une note')
    setSubmissions(prev => prev.map(s =>
      s.id === id ? { ...s, status: 'graded', score: Number(score) } : s
    ))
    toast.success('Note enregistrée !')
  }

  const toGrade  = submissions.filter(s => s.status === 'submitted')
  const graded   = submissions.filter(s => s.status === 'graded')

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Gestion des Notes</h1>
          <p className={styles.sub}>{toGrade.length} soumission(s) à corriger</p>
        </div>
      </div>

      {/* À corriger */}
      {toGrade.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>⚠️ À corriger ({toGrade.length})</h2>
          <div className={styles.list}>
            {toGrade.map(s => (
              <div key={s.id} className={styles.gradeItem}>
                <div className={styles.gradeLeft}>
                  <div className={styles.gradeAvatar}>{s.student[0]}</div>
                  <div>
                    <p className={styles.gradeName}>{s.student}</p>
                    <p className={styles.gradeExam}>{s.exam}</p>
                    <p className={styles.gradeDate}><Clock size={11} /> Soumis le {new Date(s.submitted_at).toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>
                <div className={styles.gradeRight}>
                  <input
                    type="number"
                    min="0" max="100"
                    className={styles.scoreInput}
                    placeholder="Note /100"
                    value={grading[s.id] || ''}
                    onChange={e => setScore(s.id, e.target.value)}
                  />
                  <button className={styles.gradeBtn} onClick={() => submitGrade(s.id)}>
                    <CheckCircle size={14} /> Valider
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Déjà notés */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>✅ Déjà corrigés ({graded.length})</h2>
        <div className={styles.list}>
          {graded.map(s => (
            <div key={s.id} className={styles.gradeItem}>
              <div className={styles.gradeLeft}>
                <div className={styles.gradeAvatar}>{s.student[0]}</div>
                <div>
                  <p className={styles.gradeName}>{s.student}</p>
                  <p className={styles.gradeExam}>{s.exam}</p>
                </div>
              </div>
              <div className={styles.gradedScore} style={{
                color: s.score >= 50 ? 'var(--green)' : 'var(--red)'
              }}>
                {s.score}/100
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
