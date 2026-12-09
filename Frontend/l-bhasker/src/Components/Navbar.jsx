import React from 'react'
import image from "../assets/images/navbar-img.png"
import { NavLink } from 'react-router-dom'
import { useGlobal } from '../hooks/useContext'
import {
    FaHouse,
    FaUserPlus,
    FaRightToBracket,
    FaRightFromBracket
} from "react-icons/fa6";

import {
    LuShieldCheck,
    LuRss
} from "react-icons/lu";
import MessageShow from './utils/MessageShow';
import { useState } from 'react';
import Buttons from './utils/Buttons';

export default function Navbar() {
    const { setUserCurrent, userCurrent, logoutUser, loading } = useGlobal()
    const [showMessage, setShowMessage] = useState(false)
    const [openForm, setOpenForm] = useState(false)

    async function logOut() {
        try {
            await logoutUser()
            setUserCurrent(null)
        } catch (err) {
            setShowMessage(true)
        }
    }

    return (
        <>
            {openForm && <div className="fixed top-0 left-0 bg-black/50 w-[100%] h-[100%] z-50">
                <div className="w-full h-full flex justify-center items-center">
                    <div className="p-4 bg-gray-300 rounded-[10px] relative border-2 border-black rounded-md">
                        <div className='text-center w-[200px]'>
                            <h2 className='font-bold mb-5'>Are you sure to Logout</h2>
                            <div className='flex justify-between items-center'>
                                <Buttons texts='Logout' methods={() => {
                                    logOut();
                                    setOpenForm(false)
                                }} />
                                <Buttons texts='Cancel' color={'red'} methods={() => { setOpenForm(false) }} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>}

            <div>
                <MessageShow instant={loading} message='Please wait...' />
                <MessageShow show={showMessage} setBack={setShowMessage} message='Something went wrong!' />
                <div className="navbar w-[100vw] border-0 border-b-6 border-black flex items-center justify-between flex-wrap max-[1000px]:justify-center">
                    <img src={image} alt="navbar-Image" className='w-[450px]' />
                    <div className={`flex justify-around items-center ${!userCurrent ? 'w-[450px]' : 'w-[550px]'} text-[20px] max-[1000px]:mt-2 ${userCurrent?.role === 'admin' && 'max-[450px]:text-[14px]'}`}>
                        <NavLink className={({ isActive }) => `${isActive ? 'rounded-md p-0.5 px-2 bg-gray-700 text-white' : 'text-red-900'} font-bold flex justify-center items-center gap-1`} to={''} end>
                            <FaHouse size={20} /> Home</NavLink>
                        {!userCurrent ?
                            <>
                                <NavLink className={({ isActive }) => `${isActive ? 'rounded-md p-0.5 px-2 bg-gray-700 text-white' : 'text-red-900'} font-bold flex justify-center items-center gap-1`} to={'register'}>
                                    <FaUserPlus size={20} /> Register</NavLink>
                                <NavLink className={({ isActive }) => `${isActive ? 'rounded-md p-0.5 px-2 bg-gray-700 text-white' : 'text-red-900'} font-bold flex justify-center items-center gap-1`} to={'login'} >
                                    <FaRightToBracket size={20} /> Login</NavLink>
                            </> :
                            <>
                                {userCurrent.role === 'admin' && <NavLink className={({ isActive }) => `${isActive ? 'rounded-md p-0.5 px-2 bg-gray-700 text-white' : 'text-red-900'} font-bold flex justify-center items-center gap-1`} to={'adminDash'} >
                                    <LuShieldCheck size={20} /> Admin</NavLink>}
                                <NavLink className={({ isActive }) => `${isActive ? 'rounded-md p-0.5 px-2 bg-gray-700 text-white' : 'text-red-900'} font-bold flex justify-center items-center gap-1`} to={'media'} >
                                    <LuRss size={20} /> Media</NavLink>
                                <h2 className={`text-red-900 font-bold flex justify-center items-center gap-1 cursor-pointer`} to={'login'}
                                    onClick={() => { setOpenForm(true) }}>
                                    <FaRightFromBracket size={20} /> LogOut</h2>
                            </>
                        }
                    </div>
                </div>
                <hr className="h-[2px] border-0 bg-black mt-0.5" />
            </div>
        </>
    )
}
