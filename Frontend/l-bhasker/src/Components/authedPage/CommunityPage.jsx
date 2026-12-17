import Buttons from '../utils/Buttons'
import { useGlobal } from '../../hooks/useContext'
import { useState } from 'react'
import BlockTop from '../utils/BlockTop'
import MessageShow from '../utils/MessageShow'
import { useRef } from 'react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LuMessageCircle } from "react-icons/lu"
import PageFooter from '../utils/PageFooter'

export default function CommunityPage() {
  const { userCurrent, addPost, editPost, deletePost, getPost, loading, setPostCurrent } = useGlobal()
  const [openForm, setOpenForm] = useState(false)
  const [image, setImage] = useState(null)
  const [objData, setObjData] = useState({
    title: '',
    desc: ''
  })
  const [editNewsId, setEditNewsId] = useState(null)
  const [showMessage, setShowMessage] = useState(false)
  const message = useRef("Something went wrong!")
  const [newsData, setNewsData] = useState([])
  const navigate = useNavigate()
  const [pageNo, setPageNo] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const limit = 6;
  const targetDiv = useRef(null);

  function handleFocus() {
    targetDiv.current.scrollIntoView({
      behavior: 'smooth',
      block: 'end'
    });
  }

  const increasePage = () => {
    if (pageNo >= totalPage) return;
    setPageNo((prev) => (prev + 1))
  }

  function setSpecificPage(num) {
    setPageNo(num)
  }

  const decreasePage = () => {
    if (pageNo <= 1) return;
    setPageNo((prev) => (prev - 1))
  }

  async function getAllNews() {
    try {
      let data = await getPost(pageNo, limit)
      setTotalPage(data.total)
      setNewsData(data.data)
    } catch (err) {
      message.current = 'Something went wrong! Posts Not fetched'
      setShowMessage(true)
    }
  }

  async function deletePostById(id) {
    try {
      let data = await deletePost(id)
      getAllNews()
    } catch (err) {
      message.current = 'Something went wrong! Posts Not fetched'
      console.log(err)
      setShowMessage(true)
    }
  }

  useEffect(() => {
    getAllNews()
    handleFocus()
  }, [pageNo])

  function setEditData(title, desc, newsId) {
    setObjData({
      title,
      desc
    })
    setEditNewsId(newsId)
    setOpenForm(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (objData.title.trim()) {
      try {
        const formData = new FormData()

        formData.append("title", objData.title)
        formData.append("desc", objData.desc)
        if (image) {
          formData.append("image", image);
        }
        let data;
        if (editNewsId) {
          data = await editPost(formData, editNewsId)
        } else {
          data = await addPost(formData)
        }
        await getAllNews()
        setObjData({
          title: '',
          desc: ''
        })
        setEditNewsId(null)
        setImage(null)
        setOpenForm(false)
      } catch (err) {
        message.current = 'Something went wrong!'
        setShowMessage(true)
      }
    } else {
      message.current = 'Please provide valid details!'
      setShowMessage(true)
    }
  }

  function filterDataComments(data) {
    let createrComment = data.comments.filter((comment) => (comment.user._id === data.user._id))
    let leftComments = data.comments.filter((comment) => (comment.user._id !== data.user._id))
    let filterComment = [
      ...createrComment,
      ...leftComments
    ]
    let tempData = {
      ...data,
      comments: filterComment
    }

    return tempData
  }

  return (
    <div>
      <BlockTop enable={loading} />
      <MessageShow show={showMessage} setBack={setShowMessage} message={message.current} color="red" />
      {openForm && <div className="fixed top-0 left-0 bg-black/50 w-[100%] h-[100%] z-50">
        <div className="w-full h-full flex justify-center items-center">
          <div className="p-4 bg-gray-300 rounded-[10px] relative border-2 border-black rounded-md">
            <div className='text-center w-[250px]'>
              <h2 className='font-bold mb-5'>{`${editNewsId ? 'Editing Posts...' : 'Creating Posts...'}`}</h2>
              <form
                className='flex flex-col justify-center items-center'
                onSubmit={!loading ? handleSubmit : undefined}
                encType="multipart/form-data"
              >
                <input
                  type="text"
                  name="title"
                  placeholder="Post title"
                  onChange={(e) => {
                    setObjData((prev) => ({
                      ...prev,
                      title: e.target.value
                    }))
                  }}
                  value={objData.title}
                  required
                  className='border-2 border-gray-800 rounded-md p-0.5 pl-1 w-[250px] mb-1 bg-white'
                />
                <textarea
                  className='border-2 border-gray-800 rounded-md p-0.5 pl-1 w-[250px] resize-none h-[70px] bg-white'
                  name="desc"
                  placeholder="Description"
                  required
                  value={objData.desc}
                  onChange={(e) => {
                    setObjData((prev) => ({
                      ...prev,
                      desc: e.target.value
                    }))
                  }}
                />

                <div className='mt-1'>
                  <input
                    type="file"
                    id="images"
                    accept="image/*"
                    hidden
                    onChange={(e) => setImage(e.target.files[0])}
                  />
                  <div className='mb-1.5'>
                    {image?.name}
                  </div>
                  <h2 className={`text-red-600 text-[14px] mb-2 ${image?.size > (500 * 1024) ? 'block' : 'hidden'}`}>image size must be below 500kb</h2>
                  <label htmlFor="images" className="choose-image cursor-pointer rounded-md p-1 px-1.5 bg-gray-600 text-white">
                    Choose Post Image
                  </label>
                </div>

                <div className='flex justify-between items-center w-[200px] mt-4'>
                  {!loading ?
                    <>
                      <button type="submit">
                        <Buttons texts={`${editNewsId ? 'Edit' : 'Add'}`} />
                      </button>
                      <Buttons texts='Cancel' color={'red'} methods={() => {
                        setOpenForm(false);
                        setObjData({
                          title: '',
                          desc: ''
                        })
                        setEditNewsId(null)
                        setImage(null)
                      }} />
                    </> : <h2>Processing Data...</h2>
                  }
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>}

      <div className='w-full bg-black/70 fixed bottom-0 py-2 pb-7 rounded-t-[30px] translate-y-[30%] flex justify-center z-30'>
        <div className='w-fit'>
          <Buttons texts='Create Post' color={'red'} methods={() => { setOpenForm(true) }} />
        </div>
      </div>

      <div className='flex flex-col justify-center items-center w-full mt-2'>
        <h2 className='text-[20px] font-bold text-gray-800 mb-2' ref={targetDiv}>Latest Posts</h2>
        {newsData.length > 0 ? <>
          <div className='flex flex-wrap gap-5 w-full mt-1 justify-center'>
            {newsData.map(item => (
              <div key={item._id}>
                <div
                  onClick={() => {
                    setPostCurrent(filterDataComments(item));
                    navigate('/media/postImage')
                  }}
                  className='bg-gray-300 p-2 cursor-pointer rounded-md border-2 border-gray-800 w-fit'>
                  <div className='flex justify-between items-center'>
                    <h2 className='text-[15px] font-bold text-purple-900'><span className='text-[12px]'>Posted By:-</span>
                      <span className='bg-yellow-300 p-0.5 px-1 ml-0.5 rounded-md'>
                        {(item.user.username[0].toUpperCase() + item.user.username.slice(1).slice(0, 9))}{item.user.username.length>10 && '...'}</span></h2>
                    <h2 className='text-[13px] font-bold text-purple-900'>{item.createdAt.slice(0, 10)}</h2>
                  </div>
                  <h2 className='text-[20px] font-bold text-gray-800 w-[250px]'>{item.title.slice(0, 22)}{item.title.length > 22 && '...'}</h2>

                  <p className='mb-2 w-[250px]'>{item.desc.slice(0, 45)}{item.desc.length > 40 && '...'}</p>

                  <img
                    loading='lazy'
                    src={'/PostDefault.jpg'}
                    alt={item.title}
                    className="w-[250px] h-[150px] object-cover rounded-md blur-[1px] outline-2 outline-black"
                  />
                  <div className='flex w-full justify-between items-center mt-2'>
                    <h2 className='bg-pink-600 p-0.5 px-1 rounded-md text-white'>Likes: {item.likes.length}</h2>
                    <div className='flex bg-blue-600 gap-1 p-0.5 px-1.5 rounded-md text-white'>
                      <LuMessageCircle size={20} className='translate-y-[3px]' />
                      <h2>{item.comments.length}</h2>
                    </div>
                  </div>
                </div>
                {(userCurrent.role === 'admin' || item.user._id === userCurrent._id) &&
                  <div className='flex w-full justify-around py-1 items-center rounded-b-md bg-gray-200'>
                    <h2 className='bg-yellow-600 p-0.5 px-1 rounded-md text-white cursor-pointer' onClick={() => {
                      setEditData(item.title, item.desc, item._id)
                    }}>Edit</h2>
                    <h2 className='bg-red-600 p-0.5 px-1 rounded-md text-white cursor-pointer'
                      onClick={() => {
                        deletePostById(item._id)
                      }}>Delete</h2>
                  </div>
                }
              </div>
            ))}
          </div>
        </> :
          <h2 className='text-[18px] text-gray-800'>No Posts Yet!</h2>}
      </div>
      <div className='mb-20 mt-8'>
        <PageFooter increasePage={increasePage} decreasePage={decreasePage} pageNo={pageNo} totalPage={totalPage} setSpecificPage={setSpecificPage} />
      </div>
    </div>
  )
}