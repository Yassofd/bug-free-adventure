import { useState } from 'react'
import { BookOpen, Plus, Edit, Trash2, Eye, Users, ChevronDown } from 'lucide-react'
import styles from './Prof.module.css'

const DEMO_COURSES = [
  { id: '1', title: 'Introduction aux Réseaux TCP/IP', category: 'Réseaux',       level: 'beginner',     students: 12, lessons: 5, is_published: true  },
  { id: '2', title: 'Linux Administration Système',    category: 'Linux & Sys',   level: 'beginner',     students: 8,  lessons: 7, is_published: true  },
  { id: '3', title: 'Cybersécurité Offensive',         category: 'Cybersécurité', level: 'advanced',     students: 4,  lessons: 3, is_published: false },
]

export default function ProfCourses() {
  const [courses, setCourses] = useState(DEMO_COURSES)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', category: 'Réseaux', level: 'beginner', description: '' })

  function handleAdd() {
    if (!form.title) return
    const newCourse = { id: Date.now().toString(), ...form, students: 0, lessons: 0, is_published: false }
    setCourses(prev => [...prev, newCourse])
    setForm({ title: '', category: 'Réseaux', level: 'beginner', description: '' })
    setShowForm(false)
  }

  function togglePublish(id) {
    setCourses(prev => prev.map(c => c.id === id ? { ...c, is_published: !c.is_published } : c))
  }

  function deleteCourse(id) {
    if (confirm('Supprimer ce cours ?')) setCourses(prev => prev.filter(c => c.id !== id))
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Mes Cours</h1>
          <p className={styles.sub}>{courses.length} cours créés</p>
        </div>
        <button className={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          <Plus size={16} /> Nouveau cours
        </button>
      </div>

      {/* Formulaire création */}
      {showForm && (
        <div className={styles.formCard}>
          <h3>Créer un nouveau cours</h3>
          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label>Titre du cours</label>
              <input className={styles.input} placeholder="Ex: Introduction à Python" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} />
            </div>
            <div className={styles.field}>
              <label>Catégorie</label>
              <select className={styles.input} value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>
                <option>Réseaux</option>
                <option>Développement</option>
                <option>Cybersécurité</option>
                <option>Linux & Sys</option>
              </select>
            </div>
            <div className={styles.field}>
              <label>Niveau</label>
              <select className={styles.input} value={form.level} onChange={e => setForm(f => ({...f, level: e.target.value}))}>
                <option value="beginner">Débutant</option>
                <option value="intermediate">Intermédiaire</option>
                <option value="advanced">Avancé</option>
              </select>
            </div>
            <div className={styles.field} style={{gridColumn:'1/-1'}}>
              <label>Description</label>
              <textarea className={styles.textarea} rows={3} placeholder="Description du cours..." value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} />
            </div>
          </div>
          <div className={styles.formActions}>
            <button className={styles.cancelBtn} onClick={() => setShowForm(false)}>Annuler</button>
            <button className={styles.saveBtn} onClick={handleAdd}>Créer le cours</button>
          </div>
        </div>
      )}

      {/* Liste cours */}
      <div className={styles.list}>
        {courses.map(course => (
          <div key={course.id} className={styles.courseItem}>
            <div className={styles.courseIcon}>
              <BookOpen size={20} color="var(--accent)" />
            </div>
            <div className={styles.courseInfo}>
              <div className={styles.courseTop}>
                <h3>{course.title}</h3>
                <span className={`${styles.pubBadge} ${course.is_published ? styles.published : styles.draft}`}>
                  {course.is_published ? 'Publié' : 'Brouillon'}
                </span>
              </div>
              <div className={styles.courseMeta}>
                <span>{course.category}</span>
                <span>{course.level}</span>
                <span><Users size={12} /> {course.students} étudiants</span>
                <span><BookOpen size={12} /> {course.lessons} leçons</span>
              </div>
            </div>
            <div className={styles.courseActions}>
              <button className={styles.iconBtn} title="Voir" onClick={() => window.open(`/courses/${course.id}`, '_blank')}>
                <Eye size={16} />
              </button>
              <button className={styles.iconBtn} title="Éditer">
                <Edit size={16} />
              </button>
              <button className={`${styles.iconBtn} ${styles.publishBtn}`} onClick={() => togglePublish(course.id)}>
                {course.is_published ? 'Dépublier' : 'Publier'}
              </button>
              <button className={`${styles.iconBtn} ${styles.deleteBtn}`} onClick={() => deleteCourse(course.id)}>
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
