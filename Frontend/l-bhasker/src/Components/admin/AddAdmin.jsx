import { useState } from "react"
import Buttons from "../utils/Buttons"
import { Navigate, useNavigate } from "react-router-dom"
import { useGlobal } from "../../hooks/useContext"
import { LuEye, LuEyeOff } from "react-icons/lu";
import MessageShow from "../utils/MessageShow";
import { useRef } from "react";

export default function AddAdmin() {

    const { devPhase, setUserCurrent, registerAdmin, loading } = useGlobal()

    if (devPhase) {
        const [tempData, setTempData] = useState({
            username: '',
            password: '',
            email: ''
        })
        const [showMessage, setShowMessage] = useState(false)
        const message = useRef("Something went wrong!")
        const [showPass, setShowPass] = useState(false)

        const navigate = useNavigate()

        async function handleSubmit(e) {
            e.preventDefault()
            if (!tempData.email.trim() || !tempData.password.trim()) {
                setShowMessage(true)
                message.current = 'Please provide valid details!'
                return;
            }

            try {
                let data = await registerAdmin({
                    username: tempData.username.trim(),
                    email: tempData.email.trim(), password: tempData.password.trim()
                })
                setUserCurrent(data)
                navigate('/media')
            } catch (err) {
                setShowMessage(true)
                message.current = 'Something Went wrong!'
            }
        }

        return (
            <>
                <MessageShow show={showMessage} setBack={setShowMessage} message={message.current} color="red" />
                <MessageShow instant={loading} message="Creating Account..." />
                <div className="w-full h-full flex flex-col justify-center items-center gap-5 mt-2">
                    <div className=" bg-cyan-200 p-5 w-fit border-20 border-green-200 rounded-md outline-2 outline-black">
                        <h2 className="text-zinc-700 font-bold text-[20px] text-center mb-3">Register Admin Account</h2>
                        <form onSubmit={handleSubmit} className="flex flex-col justify-center items-center gap-4">
                            <input type="text" placeholder='Username...'
                                onChange={(e) => {
                                    setTempData(prev => ({
                                        ...prev,
                                        username: e.target.value.toLowerCase()
                                    }))
                                }}
                                value={tempData.name}
                                required
                                className='border-2 border-gray-500 bg-white rounded-[10px] p-0.5 pl-2 w-[200px]' />
                            <input type="email" placeholder='Email...'
                                onChange={(e) => {
                                    setTempData(prev => ({
                                        ...prev,
                                        email: e.target.value.toLowerCase()
                                    }))
                                }}
                                value={tempData.name}
                                required
                                className='border-2 border-gray-500 bg-white rounded-[10px] p-0.5 pl-2 w-[200px]' />

                            <div className="relative">
                                <input type={`${showPass ? 'text' : 'password'}`} placeholder='Password...'
                                    onChange={(e) => {
                                        setTempData(prev => ({
                                            ...prev,
                                            password: e.target.value
                                        }))
                                    }}
                                    value={tempData.password}
                                    required
                                    className='border-2 border-gray-500 bg-white rounded-[10px] p-0.5 pl-2 w-[200px] pr-7' />
                                {showPass ? <LuEyeOff size={20} onClick={() => { setShowPass(false) }} className="absolute top-1.5 right-1 cursor-pointer" /> :
                                    <LuEye size={20} onClick={() => { setShowPass(true) }} className="absolute top-1.5 right-1 cursor-pointer" />}
                            </div>
                            <button type="submit"><Buttons texts={'Register'} /></button>
                        </form>
                        <div className="text-center mt-3 w-fit translate-x-[145%]">
                            <Buttons texts={"Home"} methods={() => {
                                navigate('/')
                            }} color={'purple'} />
                        </div>
                        <h2 className="mt-3 text-[17px] underline text-blue-800">Have a account? <span className="text-purple-700 cursor-pointer" onClick={() => { navigate('/login') }}>Login Account</span></h2>
                    </div>
                </div>
            </>
        )
    } else {
        <Navigate to={'/notfound'} replace />
    }
}
