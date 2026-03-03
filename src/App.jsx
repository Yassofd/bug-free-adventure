import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import CoursesPage from './pages/CoursesPage'
import CoursePage from './pages/CoursePage'
import LessonPage from './pages/LessonPage'
import QuizzesPage from './pages/QuizzesPage'
import QuizPage from './pages/QuizPage'
import ExamsPage from './pages/ExamsPage'
import ExamPage from './pages/ExamPage'
import GradesPage from './pages/GradesPage'
import ProfilePage from './pages/ProfilePage'

import ProfDashboard from './pages/prof/ProfDashboard'
import ProfCourses from './pages/prof/ProfCourses'
import ProfQuizzes from './pages/prof/ProfQuizzes'
import ProfExams from './pages/prof/ProfExams'
import ProfGrades from './pages/prof/ProfGrades'

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'

import AppLayout from './components/Layout/AppLayout'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loader-full" />
  return user ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loader-full" />
  return user ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <Routes>
      {/* Publiques */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Espace élève */}
      <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route path="dashboard"         element={<DashboardPage />} />
        <Route path="courses"           element={<CoursesPage />} />
        <Route path="courses/:courseId" element={<CoursePage />} />
        <Route path="lessons/:lessonId" element={<LessonPage />} />
        <Route path="quizzes"           element={<QuizzesPage />} />
        <Route path="quizzes/:quizId"   element={<QuizPage />} />
        <Route path="exams"             element={<ExamsPage />} />
        <Route path="exams/:examId"     element={<ExamPage />} />
        <Route path="grades"            element={<GradesPage />} />
        <Route path="profile"           element={<ProfilePage />} />
      </Route>

      {/* Espace professeur */}
      <Route path="/prof" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route path="dashboard" element={<ProfDashboard />} />
        <Route path="courses"   element={<ProfCourses />} />
        <Route path="quizzes"   element={<ProfQuizzes />} />
        <Route path="exams"     element={<ProfExams />} />
        <Route path="grades"    element={<ProfGrades />} />
      </Route>

      {/* Espace admin */}
      <Route path="/admin" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users"     element={<AdminUsers />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
