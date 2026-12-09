import { Navigate, NavLink, Outlet } from 'react-router-dom'
import {
    LuClipboardList,
    LuUsers
} from "react-icons/lu";
import { useGlobal } from '../../hooks/useContext';

export default function AdminDashboard() {
    const { userCurrent } = useGlobal()
    if (userCurrent.role === 'admin') {
        return (
            <>
                <div className='flex flex-col w-full items-center'>
                    <div className='flex w-[50%] bg-red-300 text-[20px] rounded-md max-[800px]:w-[70%] max-[600px]:w-[80%]'>
                        <NavLink className={({ isActive }) => `${isActive ? 'rounded-md px-2 py-1 bg-gray-700 text-white' : 'text-red-900'} 
                        font-bold flex justify-center items-center gap-1 w-[50%]`} to={''} end>
                            <LuClipboardList size={20} /> Requests</NavLink>
                        <NavLink className={({ isActive }) => `${isActive ? 'rounded-md px-2 py-1 bg-gray-700 text-white' : 'text-red-900'} 
                        font-bold flex justify-center items-center gap-1 flex-1`} to={'users'} >
                            <LuUsers size={20} /> Users</NavLink>
                    </div>
                </div>
                <Outlet />
            </>
        )
    } else {
        return (
            <Navigate to={'/notFound'} replace />
        )
    }
}
