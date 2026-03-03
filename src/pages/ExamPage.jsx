import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Clock, FileText, ArrowLeft, CheckCircle, Send } from 'lucide-react'
import styles from './ExamPage.module.css'

const DEMO_EXAM = {
  id: 'e1',
  title: 'Examen Final — Réseaux TCP/IP',
  description: 'Évaluation complète sur les réseaux.',
  instructions: '- Lis bien chaque question\n- Justifie tes réponses\n- Tu ne peux pas revenir en arrière\n- La soumission est automatique à la fin du temps',
  time_limit: 90,
  total_points: 100,
  passing_score: 50,
  courses: { title: 'Réseaux TCP/IP' },
  questions: [
    { id: 'eq1', question_text: 'Expliquez la différence entre TCP et UDP. Donnez des exemples d\'utilisation pour chacun.', type: 'open', points: 20 },
    { id: 'eq2', question_text: 'Qu\'est-ce que le modèle OSI ? Décrivez les 7 couches.', type: 'open', points: 20 },
    { id: 'eq3', question_text: 'Quelle est l\'adresse de broadcast pour le réseau 192.168.1.0/24 ?', type: 'mcq', points: 10,
      answer_choices: [
        { id: 'ec1', choice_text: '192.168.1.1',   is_correct: false },
        { id: 'ec2', choice_text: '192.168.1.254', is_correct: false },
        { id: 'ec3', choice_text: '192.168.1.255', is_correct: true  },
        { id: 'ec4', choice_text: '192.168.0.255', is_correct: false },
      ]},
    { id: 'eq4', question_text: 'Décrivez le processus du three-way handshake TCP.', type: 'open', points: 20 },
    { id: 'eq5', question_text: 'Un VLAN permet de segmenter un réseau au niveau logique.', type: 'true_false', points: 10,
      answer_choices: [
        { id: 'ed1', choice_text: 'Vrai', is_correct: true  },
        { id: 'ed2', choice_text: 'Faux', is_correct: false },
      ]},
    { id: 'eq6', question_text: 'Qu\'est-ce que le NAT ? Pourquoi est-il utilisé ?', type: 'open', points: 20 },
  ]
}

export default function ExamPage() {
  const { examId }   = useParams()
  const [exam,       setExam]       = useState(DEMO_EXAM)
  const [phase,      setPhase]      = useState('intro')
  const [answers,    setAnswers]    = useState({})
  const [timeLeft,   setTimeLeft]   = useState(0)
  const [submitted,  setSubmitted]  = useState(false)

  // Timer
  useEffect(() => {
    if (phase !== 'playing') return
    setTimeLeft(exam.time_limit * 60)
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(t); handleSubmit(); return 0 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [phase])

  const handleSubmit = useCallback(() => {
    setSubmitted(true)
    setPhase('submitted')
  }, [])

  function setAnswer(qId, val) {
    setAnswers(prev => ({ ...prev, [qId]: val }))
  }

  const minutes  = Math.floor(timeLeft / 60)
  const seconds  = timeLeft % 60
  const timerWarn = timeLeft < 300 && timeLeft > 0
  const answered  = Object.keys(answers).length

  // ---- INTRO ----
  if (phase === 'intro') return (
    <div className={styles.centered}>
      <div className={styles.introCard}>
        <Link to="/exams" className={styles.back}><ArrowLeft size={15} /> Retour</Link>
        <div className={styles.introIcon}><FileText size={32} color="var(--orange)" /></div>
        <h1 className={styles.introTitle}>{exam.title}</h1>
        <p className={styles.introCourse}>{exam.courses?.title}</p>
        <div className={styles.introMeta}>
          <div className={styles.metaBox}>
            <span>{exam.time_limit} min</span>
            <span>Durée</span>
          </div>
          <div className={styles.metaBox}>
            <span>{exam.total_points} pts</span>
            <span>Total</span>
          </div>
          <div className={styles.metaBox}>
            <span>{exam.passing_score} pts</span>
            <span>Minimum</span>
          </div>
          <div className={styles.metaBox}>
            <span>{exam.questions.length}</span>
            <span>Questions</span>
          </div>
        </div>
        {exam.instructions && (
          <div className={styles.instructions}>
            <h4>📋 Consignes</h4>
            {exam.instructions.split('\n').map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}
        <button className={styles.startBtn} onClick={() => setPhase('playing')}>
          Commencer l'examen
        </button>
      </div>
    </div>
  )

  // ---- SOUMIS ----
  if (phase === 'submitted') return (
    <div className={styles.centered}>
      <div className={styles.doneCard}>
        <CheckCircle size={56} color="var(--green)" />
        <h1>Examen soumis !</h1>
        <p>Ton examen a été envoyé au professeur. Tu recevras ta note une fois la correction effectuée.</p>
        <div className={styles.doneMeta}>
          <span>{answered}/{exam.questions.length} questions répondues</span>
        </div>
        <Link to="/exams" className={styles.doneBtn}>Retour aux examens</Link>
      </div>
    </div>
  )

  // ---- PLAYING ----
  return (
    <div className={styles.page}>
      {/* Header fixe */}
      <div className={styles.examHeader}>
        <div className={styles.examTitle}>
          <FileText size={16} color="var(--orange)" />
          {exam.title}
        </div>
        <div className={styles.examProgress}>
          {answered}/{exam.questions.length} répondues
        </div>
        <div className={`${styles.timer} ${timerWarn ? styles.timerWarn : ''}`}>
          <Clock size={14} />
          {String(minutes).padStart(2,'0')}:{String(seconds).padStart(2,'0')}
        </div>
      </div>

      {/* Questions */}
      <div className={styles.questions}>
        {exam.questions.map((q, i) => (
          <div key={q.id} className={styles.qCard}>
            <div className={styles.qHeader}>
              <span className={styles.qNum}>Q{i + 1}</span>
              <span className={styles.qPoints}>{q.points} pts</span>
            </div>
            <p className={styles.qText}>{q.question_text}</p>

            {q.type === 'open' ? (
              <textarea
                className={styles.textarea}
                placeholder="Écris ta réponse ici..."
                rows={5}
                value={answers[q.id] || ''}
                onChange={e => setAnswer(q.id, e.target.value)}
              />
            ) : (
              <div className={styles.choices}>
                {q.answer_choices.map(c => (
                  <button
                    key={c.id}
                    className={`${styles.choice} ${answers[q.id] === c.id ? styles.chosen : ''}`}
                    onClick={() => setAnswer(q.id, c.id)}
                  >
                    <span className={styles.bullet} />
                    {c.choice_text}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Submit */}
      <div className={styles.submitWrap}>
        <p className={styles.submitInfo}>
          {exam.questions.length - answered} question(s) sans réponse
        </p>
        <button className={styles.submitBtn} onClick={handleSubmit}>
          <Send size={16} /> Soumettre l'examen
        </button>
      </div>
    </div>
  )
}
