import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { Clock, CheckCircle, XCircle, ArrowRight, Brain } from 'lucide-react'
import styles from './QuizPage.module.css'

const DEMO_QUIZ = {
  id: 'q1', title: 'Quiz Modèle OSI', time_limit: 10, passing_score: 70,
  questions: [
    { id: 'qu1', question_text: 'Combien de couches comporte le modèle OSI ?', type: 'mcq', points: 1, explanation: 'Le modèle OSI comporte exactement 7 couches, de la couche Physique à la couche Application.',
      answer_choices: [
        { id: 'a1', choice_text: '4 couches',  is_correct: false },
        { id: 'a2', choice_text: '5 couches',  is_correct: false },
        { id: 'a3', choice_text: '7 couches',  is_correct: true  },
        { id: 'a4', choice_text: '9 couches',  is_correct: false },
      ]},
    { id: 'qu2', question_text: 'Quelle couche OSI est responsable du routage des paquets ?', type: 'mcq', points: 1, explanation: 'La couche Réseau (couche 3) gère l\'adressage logique et le routage des paquets.',
      answer_choices: [
        { id: 'b1', choice_text: 'Couche Transport (4)',  is_correct: false },
        { id: 'b2', choice_text: 'Couche Réseau (3)',     is_correct: true  },
        { id: 'b3', choice_text: 'Couche Liaison (2)',    is_correct: false },
        { id: 'b4', choice_text: 'Couche Session (5)',    is_correct: false },
      ]},
    { id: 'qu3', question_text: 'TCP est un protocole orienté connexion.', type: 'true_false', points: 1, explanation: 'Vrai — TCP établit une connexion via le three-way handshake avant d\'envoyer des données.',
      answer_choices: [
        { id: 'c1', choice_text: 'Vrai',  is_correct: true  },
        { id: 'c2', choice_text: 'Faux',  is_correct: false },
      ]},
    { id: 'qu4', question_text: 'Quel protocole fonctionne à la couche Application du modèle OSI ?', type: 'mcq', points: 1, explanation: 'HTTP fonctionne à la couche 7 (Application). IP est couche 3, TCP est couche 4, Ethernet est couche 2.',
      answer_choices: [
        { id: 'd1', choice_text: 'IP',       is_correct: false },
        { id: 'd2', choice_text: 'TCP',      is_correct: false },
        { id: 'd3', choice_text: 'HTTP',     is_correct: true  },
        { id: 'd4', choice_text: 'Ethernet', is_correct: false },
      ]},
    { id: 'qu5', question_text: 'UDP garantit la livraison des paquets.', type: 'true_false', points: 1, explanation: 'Faux — UDP est non fiable et ne garantit pas la livraison. C\'est TCP qui le fait.',
      answer_choices: [
        { id: 'e1', choice_text: 'Vrai', is_correct: false },
        { id: 'e2', choice_text: 'Faux', is_correct: true  },
      ]},
  ]
}

export default function QuizPage() {
  const { quizId }   = useParams()
  const { profile }  = useAuth()
  const navigate     = useNavigate()

  const [quiz,     setQuiz]     = useState(null)
  const [phase,    setPhase]    = useState('intro')   // intro | playing | result
  const [current,  setCurrent]  = useState(0)
  const [answers,  setAnswers]  = useState({})        // { questionId: choiceId }
  const [results,  setResults]  = useState(null)
  const [timeLeft, setTimeLeft] = useState(0)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*, questions(*, answer_choices(*))')
        .eq('id', quizId)
        .single()
      setQuiz(error || !data ? DEMO_QUIZ : data)
      setLoading(false)
    }
    load()
  }, [quizId])

  // Timer
  useEffect(() => {
    if (phase !== 'playing' || !quiz?.time_limit) return
    setTimeLeft(quiz.time_limit * 60)
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(t); submitQuiz(); return 0 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [phase])

  const submitQuiz = useCallback(() => {
    if (!quiz) return
    let correct = 0, total = 0
    const details = quiz.questions.map(q => {
      const chosen    = q.answer_choices.find(c => c.id === answers[q.id])
      const isCorrect = chosen?.is_correct || false
      if (isCorrect) correct++
      total += q.points
      return { question: q, chosen, isCorrect }
    })
    const score = Math.round((correct / quiz.questions.length) * 100)
    const passed = score >= quiz.passing_score
    setResults({ score, correct, total: quiz.questions.length, passed, details })
    setPhase('result')
  }, [quiz, answers])

  function selectAnswer(questionId, choiceId) {
    setAnswers(prev => ({ ...prev, [questionId]: choiceId }))
  }

  function next() {
    if (current < quiz.questions.length - 1) setCurrent(c => c + 1)
    else submitQuiz()
  }

  if (loading) return <div className="loader-full" />
  if (!quiz)   return <div style={{padding:40}}>Quiz introuvable</div>

  const q         = quiz.questions?.[current]
  const answered  = answers[q?.id]
  const minutes   = Math.floor(timeLeft / 60)
  const seconds   = timeLeft % 60
  const timerWarn = timeLeft < 60 && timeLeft > 0

  // ---- INTRO ----
  if (phase === 'intro') return (
    <div className={styles.centered}>
      <div className={styles.introCard}>
        <div className={styles.introIcon}><Brain size={36} color="var(--purple)" /></div>
        <h1 className={styles.introTitle}>{quiz.title}</h1>
        <div className={styles.introMeta}>
          <span><Clock size={14} /> {quiz.time_limit} min</span>
          <span><Brain size={14} /> {quiz.questions?.length} questions</span>
          <span><CheckCircle size={14} /> {quiz.passing_score}% pour valider</span>
        </div>
        <p className={styles.introTip}>💡 Lis bien chaque question avant de répondre. Tu ne peux pas revenir en arrière.</p>
        <button className={styles.startBtn} onClick={() => setPhase('playing')}>
          Démarrer le quiz
        </button>
        <Link to="/quizzes" className={styles.backLink}>← Retour aux quiz</Link>
      </div>
    </div>
  )

  // ---- RÉSULTAT ----
  if (phase === 'result') return (
    <div className={styles.centered}>
      <div className={styles.resultCard}>
        <div className={`${styles.resultScore} ${results.passed ? styles.passed : styles.failed}`}>
          {results.passed ? <CheckCircle size={40} /> : <XCircle size={40} />}
          <span className={styles.scoreNum}>{results.score}%</span>
          <span className={styles.scoreLabel}>{results.passed ? '🎉 Réussi !' : '😞 Échoué'}</span>
        </div>
        <div className={styles.resultMeta}>
          <div className={styles.resultStat}>
            <span>{results.correct}/{results.total}</span>
            <span>Bonnes réponses</span>
          </div>
          <div className={styles.resultStat}>
            <span>{quiz.passing_score}%</span>
            <span>Score requis</span>
          </div>
        </div>

        {/* Correction détaillée */}
        <div className={styles.corrections}>
          <h3>Correction détaillée</h3>
          {results.details.map(({ question, chosen, isCorrect }, i) => (
            <div key={question.id} className={`${styles.corrItem} ${isCorrect ? styles.corrOk : styles.corrKo}`}>
              <div className={styles.corrQ}>
                {isCorrect ? <CheckCircle size={16} color="var(--green)" /> : <XCircle size={16} color="var(--red)" />}
                <span>{i + 1}. {question.question_text}</span>
              </div>
              <div className={styles.corrA}>
                <span>Ta réponse : <strong style={{color: isCorrect ? 'var(--green)' : 'var(--red)'}}>{chosen?.choice_text ?? 'Sans réponse'}</strong></span>
                {!isCorrect && <span>Bonne réponse : <strong style={{color:'var(--green)'}}>{question.answer_choices.find(c => c.is_correct)?.choice_text}</strong></span>}
              </div>
              {question.explanation && (
                <div className={styles.corrExp}>💡 {question.explanation}</div>
              )}
            </div>
          ))}
        </div>

        <div className={styles.resultActions}>
          <button className={styles.retryBtn} onClick={() => { setAnswers({}); setCurrent(0); setPhase('intro') }}>
            Recommencer
          </button>
          <Link to="/quizzes" className={styles.backBtn}>Tous les quiz</Link>
        </div>
      </div>
    </div>
  )

  // ---- PLAYING ----
  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.quizHeader}>
        <div className={styles.quizTitle}>{quiz.title}</div>
        <div className={styles.progress}>
          {quiz.questions.map((_, i) => (
            <div key={i} className={`${styles.dot} ${i < current ? styles.dotDone : i === current ? styles.dotCurrent : ''}`} />
          ))}
        </div>
        {quiz.time_limit > 0 && (
          <div className={`${styles.timer} ${timerWarn ? styles.timerWarn : ''}`}>
            <Clock size={14} />
            {String(minutes).padStart(2,'0')}:{String(seconds).padStart(2,'0')}
          </div>
        )}
      </div>

      {/* Question */}
      <div className={styles.questionCard}>
        <div className={styles.questionNum}>Question {current + 1} / {quiz.questions.length}</div>
        <h2 className={styles.questionText}>{q.question_text}</h2>

        <div className={styles.choices}>
          {q.answer_choices.map(choice => (
            <button
              key={choice.id}
              className={`${styles.choice} ${answered === choice.id ? styles.choiceSelected : ''}`}
              onClick={() => selectAnswer(q.id, choice.id)}
            >
              <span className={styles.choiceBullet} />
              {choice.choice_text}
            </button>
          ))}
        </div>

        <div className={styles.questionFooter}>
          <span className={styles.questionHint}>{answered ? '✅ Réponse sélectionnée' : 'Sélectionne une réponse'}</span>
          <button
            className={styles.nextBtn}
            onClick={next}
            disabled={!answered}
          >
            {current < quiz.questions.length - 1 ? 'Suivant' : 'Terminer'}
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
