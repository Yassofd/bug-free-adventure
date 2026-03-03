import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, ArrowRight, CheckCircle, Clock, BookOpen, Play } from 'lucide-react'
import styles from './LessonPage.module.css'

const DEMO_LESSON = {
  id: 'l1',
  title: 'Introduction au modèle OSI',
  duration_min: 15,
  course_id: '1',
  content: `## Le modèle OSI

Le modèle OSI (**Open Systems Interconnection**) est un modèle conceptuel qui standardise les fonctions de communication d'un système informatique en **7 couches**.

### Les 7 couches du modèle OSI

| Couche | Nom | Rôle |
|--------|-----|------|
| 7 | Application | Interface avec l'utilisateur (HTTP, FTP) |
| 6 | Présentation | Encodage, chiffrement |
| 5 | Session | Gestion des sessions |
| 4 | Transport | TCP/UDP, ports |
| 3 | Réseau | Adressage IP, routage |
| 2 | Liaison | MAC, Ethernet, switches |
| 1 | Physique | Câbles, signaux électriques |

### Astuce pour mémoriser

> **"All People Seem To Need Data Processing"**
> Application · Présentation · Session · Transport · Réseau · Liaison · Physique

### Pourquoi c'est important ?

Le modèle OSI permet de :
- **Diagnostiquer** les problèmes réseau couche par couche
- **Comprendre** comment les protocoles interagissent
- **Préparer** les certifications CCNA, CompTIA Network+

---

## TCP/IP vs OSI

En pratique, on utilise le modèle **TCP/IP** qui fusionne certaines couches OSI en 4 couches : Application, Transport, Internet, Accès réseau.`,
  video_url: null,
  courses: { id: '1', title: 'Introduction aux Réseaux TCP/IP' },
  prev_lesson: null,
  next_lesson: { id: 'l2', title: 'La couche Transport : TCP vs UDP' }
}

export default function LessonPage() {
  const { lessonId } = useParams()
  const { profile }  = useAuth()
  const navigate     = useNavigate()
  const [lesson,    setLesson]    = useState(null)
  const [completed, setCompleted] = useState(false)
  const [siblings,  setSiblings]  = useState({ prev: null, next: null })
  const [loading,   setLoading]   = useState(true)
  const [marking,   setMarking]   = useState(false)

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('lessons')
        .select('*, courses(id, title)')
        .eq('id', lessonId)
        .single()

      if (error || !data) {
        setLesson(DEMO_LESSON)
        setLoading(false)
        return
      }
      setLesson(data)

      // Leçons adjacentes
      const { data: all } = await supabase
        .from('lessons')
        .select('id, title, position')
        .eq('course_id', data.course_id)
        .order('position')
      if (all) {
        const idx  = all.findIndex(l => l.id === lessonId)
        setSiblings({ prev: all[idx - 1] || null, next: all[idx + 1] || null })
      }

      // Progression
      if (profile) {
        const { data: prog } = await supabase
          .from('lesson_progress')
          .select('is_completed')
          .eq('student_id', profile.id)
          .eq('lesson_id', lessonId)
          .single()
        setCompleted(prog?.is_completed || false)
      }
      setLoading(false)
    }
    load()
  }, [lessonId, profile])

  async function markComplete() {
    if (!profile) { setCompleted(true); return }
    setMarking(true)
    await supabase.from('lesson_progress').upsert({
      student_id:   profile.id,
      lesson_id:    lessonId,
      is_completed: true,
      completed_at: new Date().toISOString()
    }, { onConflict: 'student_id,lesson_id' })
    setCompleted(true)
    setMarking(false)
    if (siblings.next) navigate(`/lessons/${siblings.next.id}`)
  }

  if (loading) return <div className="loader-full" />
  if (!lesson)  return <div style={{padding:40}}>Leçon introuvable</div>

  return (
    <div className={styles.page}>
      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <Link to="/courses" className={styles.breadLink}>Cours</Link>
        <span>/</span>
        <Link to={`/courses/${lesson.courses?.id}`} className={styles.breadLink}>
          {lesson.courses?.title}
        </Link>
        <span>/</span>
        <span className={styles.breadCurrent}>{lesson.title}</span>
      </div>

      <div className={styles.layout}>
        {/* Contenu principal */}
        <div className={styles.main}>
          {/* Header leçon */}
          <div className={styles.lessonHeader}>
            <div className={styles.lessonMeta}>
              <span><Clock size={13} /> {lesson.duration_min} min</span>
              {completed && (
                <span className={styles.completedBadge}>
                  <CheckCircle size={13} /> Complétée
                </span>
              )}
            </div>
            <h1 className={styles.title}>{lesson.title}</h1>
          </div>

          {/* Vidéo */}
          {lesson.video_url && (
            <div className={styles.videoWrap}>
              {lesson.video_url.includes('youtube') ? (
                <iframe
                  src={lesson.video_url.replace('watch?v=', 'embed/')}
                  allowFullScreen
                  className={styles.video}
                  title={lesson.title}
                />
              ) : (
                <video controls className={styles.video} src={lesson.video_url} />
              )}
            </div>
          )}

          {/* Contenu Markdown rendu simplement */}
          <div className={styles.content}>
            {lesson.content ? (
              <SimpleMarkdown content={lesson.content} />
            ) : (
              <p style={{color:'var(--text2)'}}>Contenu à venir...</p>
            )}
          </div>

          {/* Actions navigation */}
          <div className={styles.actions}>
            {siblings.prev ? (
              <Link to={`/lessons/${siblings.prev.id}`} className={styles.navBtn}>
                <ArrowLeft size={15} /> Précédent
              </Link>
            ) : <div />}

            <button
              className={`${styles.completeBtn} ${completed ? styles.completed : ''}`}
              onClick={markComplete}
              disabled={marking || completed}
            >
              <CheckCircle size={16} />
              {completed ? 'Leçon complétée !' : marking ? 'Enregistrement...' : 'Marquer comme terminée'}
            </button>

            {siblings.next && (
              <Link to={`/lessons/${siblings.next.id}`} className={styles.navBtn}>
                Suivant <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>

        {/* Sidebar info */}
        <div className={styles.sidebar}>
          <div className={styles.sideCard}>
            <h3 className={styles.sideTitle}><BookOpen size={15} /> À propos</h3>
            <div className={styles.sideItem}>
              <span>Cours</span>
              <span>{lesson.courses?.title}</span>
            </div>
            <div className={styles.sideItem}>
              <span>Durée</span>
              <span>{lesson.duration_min} min</span>
            </div>
            <div className={styles.sideItem}>
              <span>Statut</span>
              <span style={{color: completed ? 'var(--green)' : 'var(--text2)'}}>
                {completed ? '✅ Complétée' : '⏳ En cours'}
              </span>
            </div>
          </div>

          {siblings.next && (
            <div className={styles.sideCard}>
              <h3 className={styles.sideTitle}>Prochaine leçon</h3>
              <p className={styles.nextTitle}>{siblings.next.title}</p>
              <Link to={`/lessons/${siblings.next.id}`} className={styles.nextBtn}>
                <Play size={13} /> Continuer
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Rendu Markdown simplifié sans dépendance
function SimpleMarkdown({ content }) {
  const lines = content.split('\n')
  return (
    <div className={styles.markdown}>
      {lines.map((line, i) => {
        if (line.startsWith('### ')) return <h3 key={i}>{line.slice(4)}</h3>
        if (line.startsWith('## '))  return <h2 key={i}>{line.slice(3)}</h2>
        if (line.startsWith('# '))   return <h1 key={i}>{line.slice(2)}</h1>
        if (line.startsWith('> '))   return <blockquote key={i}>{line.slice(2)}</blockquote>
        if (line.startsWith('- '))   return <li key={i}>{line.slice(2)}</li>
        if (line.startsWith('| '))   return null // tables ignorées pour simplifier
        if (line.startsWith('---'))  return <hr key={i} />
        if (line === '')             return <br key={i} />
        return <p key={i} dangerouslySetInnerHTML={{__html: line
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')
          .replace(/`(.*?)`/g, '<code>$1</code>')
        }} />
      })}
    </div>
  )
}
