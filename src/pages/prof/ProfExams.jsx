import { useState } from 'react'
import { FileText, Plus, Edit, Trash2, Users } from 'lucide-react'
import styles from './Prof.module.css'

const DEMO_EXAMS = [
  { id: 'e1', title: 'Examen Final Réseaux',   course: 'Réseaux TCP/IP',  submissions: 8, to_grade: 3, is_published: true  },
  { id: 'e2', title: 'Examen Linux Midterm',   course: 'Linux & Sys',     submissions: 4, to_grade: 0, is_published: true  },
  { id: 'e3', title: 'Examen Cyber Offensive', course: 'Cybersécurité',   submissions: 0, to_grade: 0, is_published: false },
]

export default function ProfExams() {
  const [exams, setExams] = useState(DEMO_EXAMS)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', course: '', time_limit: 90, total_points: 100 })

  function handleAdd() {
    if (!form.title) return
    setExams(prev => [...prev, { id: Date.now().toString(), ...form, submissions: 0, to_grade: 0, is_published: false }])
    setForm({ title: '', course: '', time_limit: 90, total_points: 100 })
    setShowForm(false)
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Mes Examens</h1>
          <p className={styles.sub}>{exams.length} examens créés</p>
        </div>
        <button className={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          <Plus size={16} /> Nouvel examen
        </button>
      </div>

      {showForm && (
        <div className={styles.formCard}>
          <h3>Créer un examen</h3>
          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label>Titre</label>
              <input className={styles.input} placeholder="Titre de l'examen" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} />
            </div>
            <div className={styles.field}>
              <label>Cours</label>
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
              <label>Points total</label>
              <input type="number" className={styles.input} value={form.total_points} onChange={e => setForm(f => ({...f, total_points: e.target.value}))} />
            </div>
          </div>
          <div className={styles.formActions}>
            <button className={styles.cancelBtn} onClick={() => setShowForm(false)}>Annuler</button>
            <button className={styles.saveBtn} onClick={handleAdd}>Créer</button>
          </div>
        </div>
      )}

      <div className={styles.list}>
        {exams.map(exam => (
          <div key={exam.id} className={styles.courseItem}>
            <div className={styles.courseIcon} style={{background:'var(--orange-dim)'}}>
              <FileText size={20} color="var(--orange)" />
            </div>
            <div className={styles.courseInfo}>
              <div className={styles.courseTop}>
                <h3>{exam.title}</h3>
                <span className={`${styles.pubBadge} ${exam.is_published ? styles.published : styles.draft}`}>
                  {exam.is_published ? 'Publié' : 'Brouillon'}
                </span>
                {exam.to_grade > 0 && (
                  <span className={styles.urgentBadge}>⚠️ {exam.to_grade} à corriger</span>
                )}
              </div>
              <div className={styles.courseMeta}>
                <span>{exam.course}</span>
                <span>{exam.time_limit} min</span>
                <span><Users size={12} /> {exam.submissions} soumissions</span>
              </div>
            </div>
            <div className={styles.courseActions}>
              <button className={styles.iconBtn}><Edit size={16} /></button>
              <button className={`${styles.iconBtn} ${styles.deleteBtn}`}><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
