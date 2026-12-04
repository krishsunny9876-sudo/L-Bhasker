import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App.jsx'
import LandingPage from './Components/LandingPage.jsx'
import Logins from './Components/auth/Logins.jsx'
import Register from './Components/auth/Register.jsx'
import AuthCheck from './Components/auth/AuthCheck.jsx'
import NewsPage from './Components/authedPage/NewsPage.jsx'
import CommunityPage from './Components/authedPage/CommunityPage.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        path: '',
        element: <LandingPage />
      },
      {
        path: 'login',
        element: <Logins />
      },
      {
        path: 'register',
        element: <Register />
      },
      {
        element: <AuthCheck />,
        children: [
          {
            path: 'news',
            element: <NewsPage />
          },
          {
            path: 'community',
            element: <CommunityPage />
          }
        ]
      }
    ]
  }
])

createRoot(document.getElementById('root')).render(
  <RouterProvider router={router} />
)
