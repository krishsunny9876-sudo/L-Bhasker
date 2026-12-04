import { useEffect, useState } from "react"
import { UserContextProvider } from "./hooks/useContext"
import { data, Outlet } from 'react-router-dom'
import { useApi } from "./hooks/useApi"
import MainLoading from "./Components/utils/MainLoading"
import "./assets/style.css"
import Navbar from "./Components/Navbar"

function App() {
  const [userCurrent, setUserCurrent] = useState(null)
  const [mainLoading, setMainLoading] = useState(false)

  const {
    loading,
    globalAuth,
    loginUser,
    registerUser,
    logoutUser
  } = useApi()

  async function getGlobalAuth() {
    try {
      setMainLoading(true)
      const data = await globalAuth()
      setUserCurrent(data)
      setMainLoading(false)
    } catch (err) {
      setUserCurrent(null)
      setMainLoading(false)
    }
  }

  useEffect(() => {
    getGlobalAuth()
  }, [])

  return (
    <UserContextProvider value={{
      userCurrent,
      loading,
      setUserCurrent,
      loginUser,
      registerUser,
      logoutUser
    }}>
      {mainLoading ? <MainLoading /> :
        <>
          <Navbar />
          <Outlet />
        </>
      }
    </UserContextProvider>
  )
}

export default App
