import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Brain, Clock, Target, ChevronRight, CheckCircle } from 'lucide-react'
import styles from './QuizzesPage.module.css'

const DEMO_QUIZZES = [
  { id: 'q1', title: 'Quiz Modèle OSI',          description: 'Teste tes connaissances sur les 7 couches du modèle OSI.',          time_limit: 10, passing_score: 70, question_count: 10, courses: { title: 'Réseaux TCP/IP' },       attempted: false, best_score: null },
  { id: 'q2', title: 'Quiz TCP vs UDP',           description: 'Différences, cas d\'usage et caractéristiques des protocoles.',     time_limit: 8,  passing_score: 60, question_count: 8,  courses: { title: 'Réseaux TCP/IP' },       attempted: true,  best_score: 87.5 },
  { id: 'q3', title: 'Quiz HTML & CSS Bases',     description: 'Balises HTML essentielles et propriétés CSS fondamentales.',        time_limit: 15, passing_score: 60, question_count: 12, courses: { title: 'Développement Web' },    attempted: false, best_score: null },
  { id: 'q4', title: 'Quiz OWASP Top 10',         description: 'Les 10 vulnérabilités web les plus critiques selon OWASP.',         time_limit: 12, passing_score: 70, question_count: 10, courses: { title: 'Cybersécurité' },        attempted: true,  best_score: 60 },
  { id: 'q5', title: 'Quiz Commandes Linux',      description: 'Commandes shell essentielles : ls, grep, chmod, systemctl...',     time_limit: 10, passing_score: 65, question_count: 15, courses: { title: 'Linux & Systèmes' },     attempted: false, best_score: null },
  { id: 'q6', title: 'Quiz Adressage IPv4',       description: 'Calcul de sous-réseaux, masques CIDR et adresses broadcast.',     time_limit: 20, passing_score: 75, question_count: 12, courses: { title: 'Réseaux TCP/IP' },       attempted: false, best_score: null },
]

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState(DEMO_QUIZZES)
  const [filter,  setFilter]  = useState('all') // all | todo | done

  const filtered = quizzes.filter(q => {
    if (filter === 'todo') return !q.attempted
    if (filter === 'done') return q.attempted
    return true
  })

  const stats = {
    total:    quizzes.length,
    done:     quizzes.filter(q => q.attempted).length,
    avgScore: quizzes.filter(q => q.best_score).length
      ? Math.round(quizzes.filter(q => q.best_score).reduce((a,b) => a + b.best_score, 0) / quizzes.filter(q => q.best_score).length)
      : 0
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Quiz</h1>
          <p className={styles.sub}>Teste tes connaissances par domaine</p>
        </div>
      </div>

      {/* Mini stats */}
      <div className={styles.statsRow}>
        {[
          { label: 'Quiz disponibles', value: stats.total,    color: 'var(--accent)'  },
          { label: 'Complétés',        value: stats.done,     color: 'var(--green)'   },
          { label: 'Score moyen',      value: stats.avgScore + '%', color: 'var(--orange)' },
        ].map(s => (
          <div key={s.label} className={styles.statBox}>
            <span className={styles.statVal} style={{color: s.color}}>{s.value}</span>
            <span className={styles.statLab}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className={styles.filters}>
        {[
          { key: 'all',  label: 'Tous' },
          { key: 'todo', label: 'À faire' },
          { key: 'done', label: 'Complétés' },
        ].map(f => (
          <button key={f.key}
            className={`${styles.filterBtn} ${filter === f.key ? styles.active : ''}`}
            onClick={() => setFilter(f.key)}
          >{f.label}</button>
        ))}
      </div>

      {/* Grille quiz */}
      <div className={styles.grid}>
        {filtered.map(quiz => (
          <div key={quiz.id} className={styles.card}>
            <div className={styles.cardTop}>
              <div className={styles.cardIcon}>
                <Brain size={20} color="var(--purple)" />
              </div>
              {quiz.attempted && (
                <span className={styles.doneBadge}>
                  <CheckCircle size={12} /> Fait
                </span>
              )}
            </div>
            <div className={styles.cardBody}>
              <p className={styles.cardCourse}>{quiz.courses?.title}</p>
              <h3 className={styles.cardTitle}>{quiz.title}</h3>
              <p className={styles.cardDesc}>{quiz.description}</p>
            </div>
            <div className={styles.cardMeta}>
              <span><Clock size={12} /> {quiz.time_limit} min</span>
              <span><Target size={12} /> {quiz.passing_score}% requis</span>
              <span><Brain size={12} /> {quiz.question_count} questions</span>
            </div>
            {quiz.best_score !== null && (
              <div className={styles.scoreBar}>
                <span>Meilleur score</span>
                <span style={{color: quiz.best_score >= quiz.passing_score ? 'var(--green)' : 'var(--red)'}}>
                  {quiz.best_score}%
                </span>
              </div>
            )}
            <Link to={`/quizzes/${quiz.id}`} className={styles.startBtn}>
              {quiz.attempted ? 'Refaire le quiz' : 'Commencer'} <ChevronRight size={15} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
