import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { BookOpen, Clock, ChevronRight, Play, Lock, CheckCircle, ArrowLeft } from 'lucide-react'
import styles from './CoursePage.module.css'

const DEMO_COURSE = {
  id: '1', title: 'Introduction aux Réseaux TCP/IP',
  description: 'Apprends les fondamentaux des réseaux : modèle OSI, TCP/IP, adressage IP et sous-réseaux. Ce cours te prépare aux certifications réseau.',
  level: 'beginner', duration_min: 120,
  categories: { name: 'Réseaux', color: '#3b82f6' },
  lessons: [
    { id: 'l1', title: 'Introduction au modèle OSI',       duration_min: 15, position: 1 },
    { id: 'l2', title: 'La couche Transport : TCP vs UDP',  duration_min: 20, position: 2 },
    { id: 'l3', title: 'Adressage IPv4 et masques',         duration_min: 25, position: 3 },
    { id: 'l4', title: 'Le routage statique',               duration_min: 30, position: 4 },
    { id: 'l5', title: 'Introduction au VLAN',              duration_min: 30, position: 5 },
  ]
}

export default function CoursePage() {
  const { courseId } = useParams()
  const { profile }  = useAuth()
  const [course,    setCourse]    = useState(null)
  const [enrolled,  setEnrolled]  = useState(false)
  const [progress,  setProgress]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [enrolling, setEnrolling] = useState(false)

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('courses')
        .select('*, categories(name, color), lessons(id, title, duration_min, position)')
        .eq('id', courseId)
        .single()

      if (error || !data) {
        setCourse(DEMO_COURSE)
      } else {
        data.lessons?.sort((a, b) => a.position - b.position)
        setCourse(data)
      }

      if (profile) {
        const { data: enroll } = await supabase
          .from('enrollments')
          .select('id')
          .eq('student_id', profile.id)
          .eq('course_id', courseId)
          .single()
        setEnrolled(!!enroll)

        const { data: prog } = await supabase
          .from('lesson_progress')
          .select('lesson_id')
          .eq('student_id', profile.id)
          .eq('is_completed', true)
        setProgress((prog || []).map(p => p.lesson_id))
      }
      setLoading(false)
    }
    load()
  }, [courseId, profile])

  async function handleEnroll() {
    if (!profile) return
    setEnrolling(true)
    await supabase.from('enrollments').insert({ student_id: profile.id, course_id: courseId })
    setEnrolled(true)
    setEnrolling(false)
  }

  if (loading) return <div className="loader-full" />
  if (!course)  return <div style={{padding:40}}>Cours introuvable</div>

  const lessons      = course.lessons || []
  const completedPct = lessons.length
    ? Math.round((progress.filter(id => lessons.find(l => l.id === id)).length / lessons.length) * 100)
    : 0

  return (
    <div className={styles.page}>
      {/* Retour */}
      <Link to="/courses" className={styles.back}>
        <ArrowLeft size={16} /> Retour aux cours
      </Link>

      {/* Hero */}
      <div className={styles.hero} style={{ '--cat-color': course.categories?.color || 'var(--accent)' }}>
        <div className={styles.heroContent}>
          <span className={styles.catBadge} style={{ color: course.categories?.color }}>
            {course.categories?.name}
          </span>
          <h1 className={styles.title}>{course.title}</h1>
          <p className={styles.desc}>{course.description}</p>
          <div className={styles.meta}>
            <span><Clock size={14} /> {course.duration_min} min</span>
            <span><BookOpen size={14} /> {lessons.length} leçons</span>
            <span className={styles.level}>{course.level}</span>
          </div>
        </div>

        {/* Card action */}
        <div className={styles.actionCard}>
          {enrolled ? (
            <>
              <div className={styles.progressWrap}>
                <div className={styles.progressLabel}>
                  <span>Progression</span>
                  <span>{completedPct}%</span>
                </div>
                <div className={styles.progressBar}>
                  <div className={styles.progressFill} style={{ width: completedPct + '%' }} />
                </div>
              </div>
              {lessons[0] && (
                <Link to={`/lessons/${lessons[0].id}`} className={styles.startBtn}>
                  <Play size={16} />
                  {completedPct > 0 ? 'Continuer le cours' : 'Commencer le cours'}
                </Link>
              )}
            </>
          ) : (
            <>
              <p className={styles.enrollText}>Inscris-toi pour accéder à toutes les leçons</p>
              <button className={styles.startBtn} onClick={handleEnroll} disabled={enrolling}>
                {enrolling ? 'Inscription...' : "S'inscrire gratuitement"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Liste leçons */}
      <div className={styles.lessonsSection}>
        <h2 className={styles.sectionTitle}>
          Programme du cours
          <span>{lessons.length} leçons</span>
        </h2>
        <div className={styles.lessonsList}>
          {lessons.map((lesson, i) => {
            const done   = progress.includes(lesson.id)
            const locked = !enrolled
            return (
              <div key={lesson.id} className={`${styles.lessonItem} ${locked ? styles.locked : ''}`}>
                <div className={styles.lessonNum}>{i + 1}</div>
                <div className={styles.lessonInfo}>
                  <span className={styles.lessonTitle}>{lesson.title}</span>
                  <span className={styles.lessonDur}><Clock size={12} /> {lesson.duration_min} min</span>
                </div>
                <div className={styles.lessonStatus}>
                  {locked ? (
                    <Lock size={15} color="var(--text3)" />
                  ) : done ? (
                    <CheckCircle size={18} color="var(--green)" />
                  ) : (
                    <Link to={`/lessons/${lesson.id}`} className={styles.lessonBtn}>
                      <Play size={13} /> Commencer
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
