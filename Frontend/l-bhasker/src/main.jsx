import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App.jsx'
import LandingPage from './Components/LandingPage.jsx'
import Logins from './Components/auth/Logins.jsx'
import Register from './Components/auth/Register.jsx'
import AuthCheck from './Components/auth/AuthCheck.jsx'
import NewsPage from './Components/authedPage/NewsPage.jsx'
import CommunityPage from './Components/authedPage/CommunityPage.jsx'
import NotFound from './Components/NotFound.jsx'
import AddAdmin from './Components/admin/AddAdmin.jsx'
import RegRequest from './Components/admin/RegRequest.jsx'
import Media from './Components/authedPage/Media.jsx'
import AdminDashboard from './Components/admin/AdminDashboard.jsx'
import Users from './Components/admin/Users.jsx'
import NewsImage from './Components/authedPage/NewsImage.jsx'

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
        path: 'addAdmin',
        element: <AddAdmin />
      },
      {
        path: '*',
        element: <NotFound />
      },
      {
        element: <AuthCheck />,
        children: [
          {
            path: 'media',
            element: <Media />,
            children: [
              {
                path: '',
                element: <NewsPage />
              },
              {
                path: 'community',
                element: <CommunityPage />
              },
              {
                path: 'newsImage',
                element: <NewsImage/>
              }
            ]
          },
          {
            path: 'adminDash',
            element: <AdminDashboard />,
            children: [
              {
                path: '',
                element: <RegRequest />
              },
              {
                path: 'users',
                element: <Users />
              }
            ]
          }
        ]
      }
    ]
  }
])

createRoot(document.getElementById('root')).render(
  <RouterProvider router={router} />
)
