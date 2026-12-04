import { useNavigate } from 'react-router-dom'
import { useGlobal } from '../hooks/useContext'

export default function LandingPage() {
  const { userCurrent } = useGlobal()
  const navigate = useNavigate()

  function destination() {
    if (!userCurrent) {
      navigate('/login')
    } else {
      navigate('/media')
    }
  }

  return (
    <>
      <div className='w-full h-full flex justify-center'>
        <div className='w-[500px] flex flex-col justify-center items-center gap-2 text-center'>
          <h2 className='text-gray-900 text-[30px]'>Welcome to <span className='font-bold'>L-वाटी भास्कर!</span></h2>
          <h2 className='text-gray-900 text-[20px]'>Discover the wildest news, laugh at the craziest memes, and drop your own daily dose of madness!</h2>
          <h2 className='cursor-pointer w-fit text-center p-1 px-2 bg-red-300 border-4 border-black rounded-md text-[25px] font-bold outline-2 outline-gray-400'
            onClick={() => { destination() }}>Start &rarr;</h2>
        </div>
      </div>
    </>
  )
}
