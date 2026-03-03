import { useState } from 'react'
import { Brain, Plus, Edit, Trash2, Eye } from 'lucide-react'
import styles from './Prof.module.css'

const DEMO_QUIZZES = [
  { id: 'q1', title: 'Quiz Modèle OSI',    course: 'Réseaux TCP/IP',   questions: 10, attempts: 18, avg_score: 74, is_published: true  },
  { id: 'q2', title: 'Quiz TCP vs UDP',    course: 'Réseaux TCP/IP',   questions: 8,  attempts: 12, avg_score: 81, is_published: true  },
  { id: 'q3', title: 'Quiz OWASP Top 10',  course: 'Cybersécurité',    questions: 10, attempts: 5,  avg_score: 62, is_published: false },
]

export default function ProfQuizzes() {
  const [quizzes, setQuizzes] = useState(DEMO_QUIZZES)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', course: '', time_limit: 10, passing_score: 70 })

  function handleAdd() {
    if (!form.title) return
    setQuizzes(prev => [...prev, { id: Date.now().toString(), ...form, questions: 0, attempts: 0, avg_score: 0, is_published: false }])
    setForm({ title: '', course: '', time_limit: 10, passing_score: 70 })
    setShowForm(false)
  }

  function deleteQuiz(id) {
    if (confirm('Supprimer ce quiz ?')) setQuizzes(prev => prev.filter(q => q.id !== id))
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Mes Quiz</h1>
          <p className={styles.sub}>{quizzes.length} quiz créés</p>
        </div>
        <button className={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          <Plus size={16} /> Nouveau quiz
        </button>
      </div>

      {showForm && (
        <div className={styles.formCard}>
          <h3>Créer un quiz</h3>
          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label>Titre</label>
              <input className={styles.input} placeholder="Titre du quiz" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} />
            </div>
            <div className={styles.field}>
              <label>Cours associé</label>
              <select className={styles.input} value={form.course} onChange={e => setForm(f => ({...f, course: e.target.value}))}>
                <option value="">Sélectionner...</option>
                <option>Réseaux TCP/IP</option>
                <option>Développement Web</option>
                <option>Cybersécurité</option>
                <option>Linux & Sys</option>
              </select>
            </div>
            <div className={styles.field}>
              <label>Durée (min)</label>
              <input type="number" className={styles.input} value={form.time_limit} onChange={e => setForm(f => ({...f, time_limit: e.target.value}))} />
            </div>
            <div className={styles.field}>
              <label>Score minimum (%)</label>
              <input type="number" className={styles.input} value={form.passing_score} onChange={e => setForm(f => ({...f, passing_score: e.target.value}))} />
            </div>
          </div>
          <div className={styles.formActions}>
            <button className={styles.cancelBtn} onClick={() => setShowForm(false)}>Annuler</button>
            <button className={styles.saveBtn} onClick={handleAdd}>Créer</button>
          </div>
        </div>
      )}

      <div className={styles.list}>
        {quizzes.map(q => (
          <div key={q.id} className={styles.courseItem}>
            <div className={styles.courseIcon} style={{background:'var(--purple-dim)'}}>
              <Brain size={20} color="var(--purple)" />
            </div>
            <div className={styles.courseInfo}>
              <div className={styles.courseTop}>
                <h3>{q.title}</h3>
                <span className={`${styles.pubBadge} ${q.is_published ? styles.published : styles.draft}`}>
                  {q.is_published ? 'Publié' : 'Brouillon'}
                </span>
              </div>
              <div className={styles.courseMeta}>
                <span>{q.course || 'Sans cours'}</span>
                <span>{q.questions} questions</span>
                <span>{q.attempts} tentatives</span>
                <span style={{color: q.avg_score >= 70 ? 'var(--green)' : 'var(--orange)'}}>Moy: {q.avg_score}%</span>
              </div>
            </div>
            <div className={styles.courseActions}>
              <button className={styles.iconBtn}><Edit size={16} /></button>
              <button className={`${styles.iconBtn} ${styles.deleteBtn}`} onClick={() => deleteQuiz(q.id)}><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
