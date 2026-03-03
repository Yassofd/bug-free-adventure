import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { BookOpen, Clock, ChevronRight, Search, Filter } from 'lucide-react'
import styles from './CoursesPage.module.css'

const CATEGORIES = [
  { slug: 'all',           label: 'Tous',          icon: '📚' },
  { slug: 'reseaux',       label: 'Réseaux',        icon: '🌐' },
  { slug: 'developpement', label: 'Développement',  icon: '💻' },
  { slug: 'cybersecurite', label: 'Cybersécurité',  icon: '🔐' },
  { slug: 'linux-systemes',label: 'Linux & Sys',    icon: '🐧' },
]

const LEVELS = { beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Avancé' }
const LEVEL_COLORS = { beginner: 'var(--green)', intermediate: 'var(--orange)', advanced: 'var(--red)' }

// Cours de démo si Supabase vide
const DEMO_COURSES = [
  { id: '1', title: 'Introduction aux Réseaux TCP/IP', description: 'Apprends les fondamentaux des réseaux : modèle OSI, TCP/IP, adressage IP et sous-réseaux.', level: 'beginner',     duration_min: 120, categories: { name: 'Réseaux',       slug: 'reseaux',       color: '#3b82f6' } },
  { id: '2', title: 'Développement Web Full Stack',    description: 'HTML, CSS, JavaScript, React et Node.js — construis des applications web modernes.',         level: 'intermediate', duration_min: 300, categories: { name: 'Développement',  slug: 'developpement', color: '#8b5cf6' } },
  { id: '3', title: 'Cybersécurité & Ethical Hacking', description: 'Pentest, OWASP Top 10, Metasploit, Burp Suite — apprends à sécuriser les systèmes.',          level: 'advanced',     duration_min: 240, categories: { name: 'Cybersécurité',  slug: 'cybersecurite', color: '#ef4444' } },
  { id: '4', title: 'Linux Administration Système',    description: 'Shell Bash, gestion des services, Docker, SSH et automatisation système.',                    level: 'beginner',     duration_min: 180, categories: { name: 'Linux & Sys',    slug: 'linux-systemes',color: '#10b981' } },
  { id: '5', title: 'Switching & Routing CCNA',        description: 'VLANs, STP, OSPF, BGP — prépare-toi à la certification Cisco CCNA.',                         level: 'intermediate', duration_min: 360, categories: { name: 'Réseaux',       slug: 'reseaux',       color: '#3b82f6' } },
  { id: '6', title: 'Python pour la Cybersécurité',   description: 'Scripts d\'exploitation, automatisation, analyse de malwares avec Python.',                   level: 'advanced',     duration_min: 200, categories: { name: 'Cybersécurité',  slug: 'cybersecurite', color: '#ef4444' } },
]

export default function CoursesPage() {
  const [courses, setCourses]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [search,  setSearch]    = useState('')
  const [searchParams]          = useSearchParams()
  const [activeCat, setActiveCat] = useState(searchParams.get('cat') || 'all')

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('courses')
        .select('*, categories(name, slug, color)')
        .eq('is_published', true)
      if (error || !data?.length) {
        setCourses(DEMO_COURSES)
      } else {
        setCourses(data)
      }
      setLoading(false)
    }
    load()
  }, [])

  const filtered = courses.filter(c => {
    const matchCat    = activeCat === 'all' || c.categories?.slug === activeCat
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  if (loading) return <div className="loader-full" />

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Catalogue des cours</h1>
          <p className={styles.sub}>{courses.length} cours disponibles dans 4 domaines</p>
        </div>
      </div>

      {/* Recherche */}
      <div className={styles.searchWrap}>
        <Search size={16} className={styles.searchIcon} />
        <input
          className={styles.searchInput}
          placeholder="Rechercher un cours..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Filtres catégories */}
      <div className={styles.filters}>
        {CATEGORIES.map(c => (
          <button
            key={c.slug}
            className={`${styles.filterBtn} ${activeCat === c.slug ? styles.filterActive : ''}`}
            onClick={() => setActiveCat(c.slug)}
          >
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      {/* Grille cours */}
      {filtered.length === 0 ? (
        <div className={styles.empty}>
          <BookOpen size={32} color="var(--text3)" />
          <p>Aucun cours trouvé</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map(course => (
            <Link key={course.id} to={`/courses/${course.id}`} className={styles.card}>
              {/* Banner */}
              <div className={styles.cardBanner} style={{ background: course.categories?.color + '22', borderBottom: `2px solid ${course.categories?.color}40` }}>
                <span className={styles.cardCat} style={{ color: course.categories?.color }}>
                  {course.categories?.name}
                </span>
                <span className={styles.cardLevel} style={{ color: LEVEL_COLORS[course.level] }}>
                  {LEVELS[course.level]}
                </span>
              </div>

              {/* Contenu */}
              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{course.title}</h3>
                <p className={styles.cardDesc}>{course.description}</p>
              </div>

              {/* Footer */}
              <div className={styles.cardFooter}>
                <span className={styles.cardDuration}>
                  <Clock size={13} /> {course.duration_min} min
                </span>
                <span className={styles.cardCta}>
                  Voir le cours <ChevronRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
