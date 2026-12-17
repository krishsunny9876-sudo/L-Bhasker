import { useEffect, useState } from "react"
import { UserContextProvider } from "./hooks/useContext"
import { data, Outlet } from 'react-router-dom'
import { useApi } from "./hooks/useApi"
import MainLoading from "./Components/utils/MainLoading"
import "./assets/style.css"
import Navbar from "./Components/Navbar"

function App() {
  const [userCurrent, setUserCurrent] = useState(null)
  const [postCurrent, setPostCurrent] = useState(null)
  const [mainLoading, setMainLoading] = useState(false)
  const [devPhase, setDevPhase] = useState(false)

  const {
    loading,
    checkUsername,
    globalAuth,
    loginUser,
    registerUser,
    logoutUser,
    checkdevAdmin,
    registerAdmin,
    getAllRegRequest,
    addUser,
    getAllUsers,
    checkRegRequest,
    addNews,
    editNews,
    deleteNews,
    getNews,
    newsImageGet,
    newsCommentAdd,
    newsCommentEdit,
    newsCommentDelete,
    newsLikeToggle,
    addPost,
    getPost,
    postImageGet,
    postLikeToggle,
    postCommentAdd,
    postCommentEdit,
    postCommentDelete,
    editPost,
    deletePost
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

  async function devPhaseSetting() {
    try {
      let data = await checkdevAdmin()
      setDevPhase(data)
    } catch (err) {
      setDevPhase(false)
    }
  }

  useEffect(() => {
    getGlobalAuth()
    devPhaseSetting()
  }, [])

  return (
    <UserContextProvider value={{
      userCurrent,
      loading,
      checkUsername,
      setUserCurrent,
      loginUser,
      registerUser,
      logoutUser,
      devPhase,
      registerAdmin,
      getAllRegRequest,
      checkRegRequest,
      addUser,
      getAllUsers,
      addNews,
      editNews,
      deleteNews,
      getNews,
      postCurrent,
      setPostCurrent,
      newsImageGet,
      newsCommentAdd,
      newsCommentEdit,
      newsCommentDelete,
      newsLikeToggle,
      addPost,
      getPost,
      postImageGet,
      postLikeToggle,
      postCommentAdd,
      postCommentEdit,
      postCommentDelete,
      editPost,
      deletePost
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
