import { NavLink, Outlet } from 'react-router-dom'
import {
    FaFaceLaughSquint
} from "react-icons/fa6";

import {
    LuNewspaper
} from "react-icons/lu";

export default function Media() {
    return (
        <>
            <div className='flex flex-col w-full items-center'>
                <div className='flex w-[50%] bg-red-300 text-[20px] rounded-md max-[800px]:w-[70%] max-[600px]:w-[80%]'>
                    <NavLink className={({ isActive }) => `${isActive ? 'rounded-md px-2 py-1 bg-gray-700 text-white' : 'text-red-900'} 
                    font-bold flex justify-center items-center gap-1 w-[50%]`} to={''} end>
                        <LuNewspaper size={20} /> News</NavLink>
                    <NavLink className={({ isActive }) => `${isActive ? 'rounded-md px-2 py-1 bg-gray-700 text-white' : 'text-red-900'} 
                    font-bold flex justify-center items-center gap-1 flex-1`} to={'community'} >
                        <FaFaceLaughSquint size={20} /> Community</NavLink>
                </div>
            </div>
            <Outlet />
        </>
    )
}
