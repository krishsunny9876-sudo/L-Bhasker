import { useGlobal } from '../../hooks/useContext'
import { useState } from 'react'
import MessageShow from '../utils/MessageShow'
import BlockTop from '../utils/BlockTop'
import { Navigate } from 'react-router-dom'
import { useEffect } from 'react'

export default function Users() {
    const { getAllUsers, loading, addUser } = useGlobal()

    const [allUsers, setAllUsers] = useState([])

    async function getUsersFunc(params) {
        try {
            let data = await getAllUsers()
            setAllUsers(data)
        } catch (err) {
            setAllUsers(null)
        }
    }

    async function addNewUser(key) {
        try {
            await addUser({ key })
            let data = await getAllUsers()
            setAllUsers(data)
        } catch (err) {
            setAllUsers(null)
        }
    }

    useEffect(() => {
        getUsersFunc()
    }, [])

    return (
        <>
            <BlockTop enable={loading} />
            <MessageShow instant={loading} message='Please Wait...' />
            {allUsers ? <div className='flex flex-col items-center w-full justify-center mt-2'>
                <h2 className='text-[20px] text-gray-700 font-extrabold'>Users({allUsers.length})</h2>
                {allUsers.map((req) => {
                    return (
                        <div key={req.key} className='mt-2'>
                            <div className='flex justify-around w-[300px] bg-gray-600 text-white text-[18px] rounded-t-md'>
                                <div className='text-center'>
                                    <h2 className='font-bold text-sky-200'>Username</h2>
                                    <h2>{req.username}</h2>
                                </div>
                                <div className='text-center'>
                                    <h2 className='font-bold text-sky-200'>Role</h2>
                                    <h2>{req.role}</h2>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div> :
                <>
                    <Navigate to={'/notFound'} replace />
                </>
            }
        </>
    )
}
