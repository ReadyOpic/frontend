import { createBrowserRouter, Navigate } from 'react-router-dom'
import RequireAuth from '../component/common/RequireAuth.jsx'
import HomePage from '../pages/HomePage.jsx'
import ExamPage from '../pages/ExamPage.jsx'
import SentencePage from '../pages/SentencePage.jsx'
import SentenceDetailPage from '../pages/SentenceDetailPage.jsx'
import FeedbackPage from '../pages/FeedbackPage.jsx'
import MyPage from '../pages/MyPage.jsx'
import ExamDetailPage from '../pages/ExamDetailPage.jsx'
import MistakePage from '../pages/MistakePage.jsx'
import MistakeReviewPage from '../pages/MistakeReviewPage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import LoginCallbackPage from '../pages/LoginCallbackPage.jsx'

/** 화면 경로 모음. 회차 id 같은 값은 경로가 아니라 navigate의 state로 넘긴다. 로그인 화면 말고는 모두 로그인이 필요하다. */
const Router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/login/callback',
    element: <LoginCallbackPage />,
  },
  {
    path: '/',
    element: <RequireAuth><HomePage /></RequireAuth>,
  },
  {
    path: '/exam',
    element: <RequireAuth><ExamPage /></RequireAuth>,
  },
  {
    path: '/sentence',
    element: <RequireAuth><SentencePage /></RequireAuth>,
  },
  {
    path: '/sentence/history',
    element: <RequireAuth><SentenceDetailPage /></RequireAuth>,
  },
  {
    path: '/feedback',
    element: <RequireAuth><FeedbackPage /></RequireAuth>,
  },
  {
    path: '/mypage',
    element: <RequireAuth><MyPage /></RequireAuth>,
  },
  {
    path: '/history',
    element: <RequireAuth><ExamDetailPage /></RequireAuth>,
  },
  {
    path: '/mistake',
    element: <RequireAuth><MistakePage /></RequireAuth>,
  },
  {
    path: '/mistake/review',
    element: <RequireAuth><MistakeReviewPage /></RequireAuth>,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

export default Router
