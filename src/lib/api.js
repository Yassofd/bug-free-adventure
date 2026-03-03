import { supabase } from './supabase'

// ============================================================
// COURS
// ============================================================

export async function getCourses(categorySlug = null) {
  let query = supabase
    .from('courses')
    .select('*, categories(name, slug, color)')
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  if (categorySlug && categorySlug !== 'all') {
    const { data: cat } = await supabase
      .from('categories').select('id').eq('slug', categorySlug).single()
    if (cat) query = query.eq('category_id', cat.id)
  }

  const { data, error } = await query
  return { data, error }
}

export async function getCourse(courseId) {
  const { data, error } = await supabase
    .from('courses')
    .select('*, categories(name, color), lessons(id, title, duration_min, position, is_published)')
    .eq('id', courseId)
    .single()
  if (data?.lessons) data.lessons.sort((a, b) => a.position - b.position)
  return { data, error }
}

export async function getLesson(lessonId) {
  const { data, error } = await supabase
    .from('lessons')
    .select('*, courses(id, title)')
    .eq('id', lessonId)
    .single()
  return { data, error }
}

export async function getLessonSiblings(courseId, lessonId) {
  const { data: all } = await supabase
    .from('lessons')
    .select('id, title, position')
    .eq('course_id', courseId)
    .eq('is_published', true)
    .order('position')
  if (!all) return { prev: null, next: null }
  const idx = all.findIndex(l => l.id === lessonId)
  return { prev: all[idx - 1] || null, next: all[idx + 1] || null }
}

// ============================================================
// INSCRIPTIONS & PROGRESSION
// ============================================================

export async function enrollStudent(studentId, courseId) {
  const { data, error } = await supabase
    .from('enrollments')
    .insert({ student_id: studentId, course_id: courseId })
  return { data, error }
}

export async function isEnrolled(studentId, courseId) {
  const { data } = await supabase
    .from('enrollments')
    .select('id')
    .eq('student_id', studentId)
    .eq('course_id', courseId)
    .single()
  return !!data
}

export async function markLessonComplete(studentId, lessonId) {
  const { data, error } = await supabase
    .from('lesson_progress')
    .upsert({
      student_id:   studentId,
      lesson_id:    lessonId,
      is_completed: true,
      completed_at: new Date().toISOString()
    }, { onConflict: 'student_id,lesson_id' })
  return { data, error }
}

export async function getLessonProgress(studentId) {
  const { data } = await supabase
    .from('lesson_progress')
    .select('lesson_id')
    .eq('student_id', studentId)
    .eq('is_completed', true)
  return (data || []).map(p => p.lesson_id)
}

export async function getCourseProgress(studentId, courseId) {
  const { data: lessons } = await supabase
    .from('lessons')
    .select('id')
    .eq('course_id', courseId)
  const { data: progress } = await supabase
    .from('lesson_progress')
    .select('lesson_id')
    .eq('student_id', studentId)
    .eq('is_completed', true)
  const total     = lessons?.length || 0
  const completed = (progress || []).filter(p =>
    lessons?.find(l => l.id === p.lesson_id)
  ).length
  return { total, completed, pct: total ? Math.round((completed / total) * 100) : 0 }
}

// ============================================================
// QUIZ
// ============================================================

export async function getQuizzes(studentId = null) {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*, courses(title), questions(id)')
    .eq('is_published', true)
    .order('created_at', { ascending: false })
  if (!data) return { data: [], error }

  // Enrichir avec les tentatives de l'élève
  if (studentId) {
    const { data: attempts } = await supabase
      .from('quiz_attempts')
      .select('quiz_id, score, is_passed')
      .eq('student_id', studentId)
      .not('submitted_at', 'is', null)

    return {
      data: data.map(q => {
        const qAttempts = (attempts || []).filter(a => a.quiz_id === q.id)
        const best      = qAttempts.length
          ? Math.max(...qAttempts.map(a => a.score || 0))
          : null
        return {
          ...q,
          question_count: q.questions?.length || 0,
          attempted:      qAttempts.length > 0,
          best_score:     best,
        }
      }),
      error
    }
  }
  return { data: data.map(q => ({ ...q, question_count: q.questions?.length || 0 })), error }
}

export async function getQuiz(quizId) {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*, questions(*, answer_choices(*))')
    .eq('id', quizId)
    .single()
  return { data, error }
}

export async function submitQuizAttempt(quizId, studentId, answers, score, isPassed) {
  // Créer la tentative
  const { data: attempt, error } = await supabase
    .from('quiz_attempts')
    .insert({
      quiz_id:      quizId,
      student_id:   studentId,
      score,
      is_passed:    isPassed,
      submitted_at: new Date().toISOString(),
    })
    .select()
    .single()
  if (error) return { error }

  // Enregistrer les réponses
  const answerRows = Object.entries(answers).map(([questionId, choiceId]) => ({
    attempt_id:    attempt.id,
    question_id:   questionId,
    chosen_choice: choiceId,
  }))
  await supabase.from('student_answers').insert(answerRows)

  // Enregistrer la note dans grades
  await supabase.from('grades').insert({
    student_id:  studentId,
    source_type: 'quiz',
    source_id:   attempt.id,
    title:       `Quiz`,
    score,
    max_score:   100,
  })

  return { data: attempt }
}

// ============================================================
// EXAMENS
// ============================================================

export async function getExams(studentId = null) {
  const { data, error } = await supabase
    .from('exams')
    .select('*, courses(title)')
    .eq('is_published', true)
    .order('created_at', { ascending: false })
  if (!data) return { data: [], error }

  if (studentId) {
    const { data: subs } = await supabase
      .from('exam_submissions')
      .select('exam_id, score, grade, status')
      .eq('student_id', studentId)

    return {
      data: data.map(e => {
        const sub = (subs || []).find(s => s.exam_id === e.id)
        const now = new Date()
        const from = e.available_from ? new Date(e.available_from) : null
        const to   = e.available_to   ? new Date(e.available_to)   : null
        let status = 'available'
        if (from && now < from) status = 'locked'
        if (to   && now > to)   status = 'locked'
        if (sub)                status = sub.status
        return { ...e, status, submission: sub || null }
      }),
      error
    }
  }
  return { data, error }
}

export async function submitExam(examId, studentId, answers) {
  const { data, error } = await supabase
    .from('exam_submissions')
    .insert({
      exam_id:      examId,
      student_id:   studentId,
      answers_text: JSON.stringify(answers),
      status:       'submitted',
      submitted_at: new Date().toISOString(),
    })
    .select()
    .single()
  return { data, error }
}

// ============================================================
// NOTES
// ============================================================

export async function getGrades(studentId) {
  const { data, error } = await supabase
    .from('grades')
    .select('*, courses(title)')
    .eq('student_id', studentId)
    .order('graded_at', { ascending: false })
  return { data: data || [], error }
}

export async function getStudentStats(studentId) {
  const [enrollRes, quizRes, gradeRes] = await Promise.all([
    supabase.from('enrollments').select('id').eq('student_id', studentId),
    supabase.from('quiz_attempts').select('score, is_passed').eq('student_id', studentId).not('submitted_at', 'is', null),
    supabase.from('grades').select('score, max_score').eq('student_id', studentId),
  ])

  const scores  = (quizRes.data  || []).map(q => q.score).filter(Boolean)
  const grades  = (gradeRes.data || [])
  const avgScore = grades.length
    ? Math.round(grades.reduce((a, g) => a + (g.score / g.max_score * 100), 0) / grades.length)
    : 0

  return {
    courses:   enrollRes.data?.length ?? 0,
    quizzes:   quizRes.data?.length   ?? 0,
    avgScore,
    passed:    (quizRes.data || []).filter(q => q.is_passed).length,
  }
}

// ============================================================
// PROF — Gestion de contenu
// ============================================================

export async function getProfCourses(professorId) {
  const { data, error } = await supabase
    .from('courses')
    .select('*, categories(name), enrollments(id), lessons(id)')
    .eq('professor_id', professorId)
    .order('created_at', { ascending: false })
  return {
    data: (data || []).map(c => ({
      ...c,
      students: c.enrollments?.length || 0,
      lessons:  c.lessons?.length     || 0,
    })),
    error
  }
}

export async function createCourse(courseData) {
  const { data, error } = await supabase
    .from('courses')
    .insert(courseData)
    .select()
    .single()
  return { data, error }
}

export async function toggleCoursePublish(courseId, isPublished) {
  const { data, error } = await supabase
    .from('courses')
    .update({ is_published: isPublished })
    .eq('id', courseId)
  return { data, error }
}

export async function getProfQuizzes(professorId) {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*, courses(title), questions(id), quiz_attempts(score)')
    .eq('professor_id', professorId)
    .order('created_at', { ascending: false })
  return {
    data: (data || []).map(q => ({
      ...q,
      question_count: q.questions?.length || 0,
      attempts:       q.quiz_attempts?.length || 0,
      avg_score:      q.quiz_attempts?.length
        ? Math.round(q.quiz_attempts.reduce((a, b) => a + (b.score || 0), 0) / q.quiz_attempts.length)
        : 0,
    })),
    error
  }
}

export async function getSubmissionsToGrade(professorId) {
  const { data, error } = await supabase
    .from('exam_submissions')
    .select('*, profiles(full_name), exams(title, professor_id)')
    .eq('exams.professor_id', professorId)
    .order('submitted_at', { ascending: true })
  return { data: data || [], error }
}

export async function gradeSubmission(submissionId, score, grade, feedback) {
  const { data, error } = await supabase
    .from('exam_submissions')
    .update({
      score,
      grade,
      feedback,
      status:    'graded',
      graded_at: new Date().toISOString(),
    })
    .eq('id', submissionId)
  return { data, error }
}

// ============================================================
// ADMIN
// ============================================================

export async function getAdminStats() {
  const [students, professors, courses, quizzes, enrollments] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact' }).eq('role_id', 3),
    supabase.from('profiles').select('id', { count: 'exact' }).eq('role_id', 2),
    supabase.from('courses').select('id',  { count: 'exact' }).eq('is_published', true),
    supabase.from('quizzes').select('id',  { count: 'exact' }),
    supabase.from('enrollments').select('id', { count: 'exact' }),
  ])
  return {
    students:    students.count    || 0,
    professors:  professors.count  || 0,
    courses:     courses.count     || 0,
    quizzes:     quizzes.count     || 0,
    enrollments: enrollments.count || 0,
  }
}

export async function getAllUsers() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*, roles(name)')
    .order('created_at', { ascending: false })
  return { data: data || [], error }
}
