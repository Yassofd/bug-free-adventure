import { useState } from 'react'
import { BarChart2, TrendingUp, Award, BookOpen, Brain, FileText, ChevronDown } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts'
import styles from './GradesPage.module.css'

const DEMO_GRADES = [
  { id: 1, title: 'Quiz Modèle OSI',          source_type: 'quiz',  score: 90,  max_score: 100, graded_at: '2026-03-01', courses: { title: 'Réseaux TCP/IP' } },
  { id: 2, title: 'Examen Midterm Dev Web',    source_type: 'exam',  score: 68,  max_score: 80,  graded_at: '2026-03-05', courses: { title: 'Développement Web' } },
  { id: 3, title: 'Quiz TCP vs UDP',           source_type: 'quiz',  score: 87,  max_score: 100, graded_at: '2026-03-08', courses: { title: 'Réseaux TCP/IP' } },
  { id: 4, title: 'Quiz OWASP Top 10',         source_type: 'quiz',  score: 60,  max_score: 100, graded_at: '2026-03-10', courses: { title: 'Cybersécurité' } },
  { id: 5, title: 'Quiz Commandes Linux',      source_type: 'quiz',  score: 80,  max_score: 100, graded_at: '2026-03-12', courses: { title: 'Linux & Systèmes' } },
  { id: 6, title: 'Examen Final Réseaux',      source_type: 'exam',  score: 78,  max_score: 100, graded_at: '2026-03-15', courses: { title: 'Réseaux TCP/IP' } },
]

const CHART_DATA = [
  { name: 'Réseaux',   moyenne: 85 },
  { name: 'Dev Web',   moyenne: 85 },
  { name: 'Cyber',     moyenne: 60 },
  { name: 'Linux',     moyenne: 80 },
]

const PROGRESS_DATA = [
  { date: '01/03', score: 90 },
  { date: '05/03', score: 85 },
  { date: '08/03', score: 87 },
  { date: '10/03', score: 60 },
  { date: '12/03', score: 80 },
  { date: '15/03', score: 78 },
]

const TYPE_ICON = { quiz: Brain, exam: FileText, manual: BookOpen }
const TYPE_COLOR = { quiz: 'var(--purple)', exam: 'var(--orange)', manual: 'var(--accent)' }

export default function GradesPage() {
  const [filter, setFilter] = useState('all')

  const filtered = DEMO_GRADES.filter(g => filter === 'all' || g.source_type === filter)

  const avg     = Math.round(DEMO_GRADES.reduce((a, g) => a + (g.score / g.max_score * 100), 0) / DEMO_GRADES.length)
  const best    = Math.max(...DEMO_GRADES.map(g => Math.round(g.score / g.max_score * 100)))
  const passed  = DEMO_GRADES.filter(g => (g.score / g.max_score * 100) >= 60).length

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Notes & Statistiques</h1>
        <p className={styles.sub}>Suivi de ta progression globale</p>
      </div>

      {/* Stats globales */}
      <div className={styles.statsGrid}>
        {[
          { icon: TrendingUp, label: 'Moyenne générale', value: avg + '%',         color: avg >= 70 ? 'var(--green)' : avg >= 50 ? 'var(--orange)' : 'var(--red)' },
          { icon: Award,      label: 'Meilleur score',   value: best + '%',        color: 'var(--accent)' },
          { icon: BarChart2,  label: 'Évaluations',      value: DEMO_GRADES.length, color: 'var(--purple)' },
          { icon: BookOpen,   label: 'Réussies (≥60%)',  value: passed,            color: 'var(--green)' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: color + '22' }}>
              <Icon size={20} color={color} />
            </div>
            <div className={styles.statVal} style={{ color }}>{value}</div>
            <div className={styles.statLab}>{label}</div>
          </div>
        ))}
      </div>

      {/* Graphiques */}
      <div className={styles.chartsGrid}>
        {/* Bar chart par domaine */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Moyenne par domaine</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={CHART_DATA} barSize={32}>
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8, color: '#e2e8f0' }}
                formatter={v => [v + '%', 'Moyenne']}
              />
              <Bar dataKey="moyenne" fill="#00c8ff" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line chart progression */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Progression dans le temps</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={PROGRESS_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8, color: '#e2e8f0' }}
                formatter={v => [v + '%', 'Score']}
              />
              <Line type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={2} dot={{ fill: '#7c3aed', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tableau des notes */}
      <div className={styles.tableSection}>
        <div className={styles.tableHeader}>
          <h2 className={styles.tableTitle}>Détail des notes</h2>
          <div className={styles.filters}>
            {[
              { key: 'all',  label: 'Tout' },
              { key: 'quiz', label: 'Quiz' },
              { key: 'exam', label: 'Examens' },
            ].map(f => (
              <button key={f.key}
                className={`${styles.filterBtn} ${filter === f.key ? styles.active : ''}`}
                onClick={() => setFilter(f.key)}
              >{f.label}</button>
            ))}
          </div>
        </div>

        <div className={styles.table}>
          {/* Header */}
          <div className={styles.tableRow + ' ' + styles.tableHead}>
            <span>Évaluation</span>
            <span>Cours</span>
            <span>Type</span>
            <span>Note</span>
            <span>Date</span>
          </div>
          {filtered.map(g => {
            const pct     = Math.round(g.score / g.max_score * 100)
            const Icon    = TYPE_ICON[g.source_type] || BookOpen
            const color   = TYPE_COLOR[g.source_type]
            const noteColor = pct >= 70 ? 'var(--green)' : pct >= 50 ? 'var(--orange)' : 'var(--red)'
            return (
              <div key={g.id} className={styles.tableRow}>
                <span className={styles.gradeTitle}>{g.title}</span>
                <span className={styles.gradeCourse}>{g.courses?.title}</span>
                <span className={styles.gradeType} style={{ color, background: color + '15' }}>
                  <Icon size={12} /> {g.source_type}
                </span>
                <span className={styles.gradeScore} style={{ color: noteColor }}>
                  {g.score}/{g.max_score}
                  <small> ({pct}%)</small>
                </span>
                <span className={styles.gradeDate}>
                  {new Date(g.graded_at).toLocaleDateString('fr-FR')}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
