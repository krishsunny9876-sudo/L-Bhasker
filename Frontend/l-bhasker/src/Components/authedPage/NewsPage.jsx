import Buttons from '../utils/Buttons'
import { useGlobal } from '../../hooks/useContext'
import { useState } from 'react'
import BlockTop from '../utils/BlockTop'
import MessageShow from '../utils/MessageShow'
import { useRef } from 'react'
import { useEffect } from 'react'

export default function NewsPage() {
  const { userCurrent, addNews, getNews, loading } = useGlobal()
  const [openForm, setOpenForm] = useState(false)
  const [image, setImage] = useState(null)
  const [objData, setObjData] = useState({
    title: '',
    desc: ''
  })
  const [showMessage, setShowMessage] = useState(false)
  const message = useRef("Something went wrong!")
  const [newsData, setNewsData] = useState([])

  async function getAllNews() {
    try {
      let data = await getNews()
      setNewsData(data)
    } catch (err) {
      message.current = 'Something went wrong! News Not fetched'
      console.log(err)
      setShowMessage(true)
    }
  }

  useEffect(() => {
    getAllNews()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    console.log("Form is Pressed!")
    if (objData.title.trim()) {
      try {
        const formData = new FormData()

        formData.append("title", objData.title)
        formData.append("desc", objData.desc)

        if (image) {
          formData.append("image", image)
        }

        let data = await addNews(formData)
        await getAllNews()
        setObjData({
          title: '',
          desc: ''
        })
        setImage(null)
        setOpenForm(false)
      } catch (err) {
        message.current = 'Something went wrong!'
        console.log(err)
        setShowMessage(true)
      }
    } else {
      message.current = 'Please provide valid details!'
      setShowMessage(true)
      console.log("Data is not there!")
    }
  }

  return (
    <div>
      <BlockTop enable={loading} />
      <MessageShow show={showMessage} setBack={setShowMessage} message={message.current} color="red" />
      {openForm && <div className="fixed top-0 left-0 bg-black/50 w-[100%] h-[100%] z-50">
        <div className="w-full h-full flex justify-center items-center">
          <div className="p-4 bg-gray-300 rounded-[10px] relative border-2 border-black rounded-md">
            <div className='text-center w-[250px]'>
              <h2 className='font-bold mb-5'>Creating News...</h2>
              <form
                className='flex flex-col justify-center items-center'
                onSubmit={!loading && handleSubmit}
                encType="multipart/form-data"
              >
                <input
                  type="text"
                  name="title"
                  placeholder="News title"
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
                  <label htmlFor="images" className="choose-image cursor-pointer rounded-md p-1 px-1.5 bg-gray-600 text-white">
                    Choose News Image
                  </label>
                </div>

                <div className='flex justify-between items-center w-[200px] mt-4'>
                  {!loading ?
                    <>
                      <button type="submit">
                        <Buttons texts='Add' />
                      </button>
                      <Buttons texts='Cancel' color={'red'} methods={() => {
                        setOpenForm(false);
                        setObjData({
                          title: '',
                          desc: ''
                        })
                        setImage(null)
                      }} />
                    </> : <h2>Adding Data...</h2>
                  }
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>}

      {userCurrent.role === 'admin' &&
        <div className='w-fit m-2'>
          <Buttons texts='Add News+' methods={() => { setOpenForm(true) }} />
        </div>}
      <div className='flex flex-col justify-center items-center w-full mt-4'>
        <h2 className='text-[20px] font-bold text-gray-800'>Total News({newsData.length})</h2>
        {newsData.length > 0 ? <>
          <div className='flex flex-wrap gap-5 w-full mt-1 justify-center'>
            {newsData.map(item => (
              <div key={item._id}
                className='bg-gray-300 p-2 cursor-pointer rounded-md border-2 border-gray-800 w-fit'>
                <h2 className='text-[14px] font-bold text-purple-900'>{item.createdAt.slice(0, 10)}</h2>
                <h2 className='text-[20px] font-bold text-gray-800 w-[250px]'>{item.title.slice(0, 22)}{item.title.length > 22 && '...'}</h2>

                <p className='mb-2 w-[250px]'>{item.desc.slice(0, 45)}{item.desc.length > 40 && '...'}</p>

                <img
                  src={item.image || '/ComingSoon.jpg'}
                  alt={item.title}
                  className="w-[250px] h-[150px] object-cover rounded-md"
                />
              </div>
            ))}
          </div>
        </> :
          <h2 className='text-[18px] text-gray-800'>Not News Yet!</h2>}
      </div>
    </div>
  )
}