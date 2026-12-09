import { useGlobal } from '../../hooks/useContext'
import { useState } from 'react'
import MessageShow from '../utils/MessageShow'
import BlockTop from '../utils/BlockTop'
import { Navigate } from 'react-router-dom'
import { useEffect } from 'react'

export default function RegRequest() {
    const { getAllRegRequest, loading, addUser } = useGlobal()

    const [allRequest, setAllRequest] = useState([])

    async function getRegRequests(params) {
        try {
            let data = await getAllRegRequest()
            setAllRequest(data)
        } catch (err) {
            setAllRequest(null)
        }
    }

    async function addNewUser(key) {
        try {
            await addUser({ key })
            let data = await getAllRegRequest()
            setAllRequest(data)
        } catch (err) {
            setAllRequest(null)
        }
    }

    useEffect(() => {
        getRegRequests()
    }, [])

    return (
        <>
            <BlockTop enable={loading} />
            <MessageShow instant={loading} message='Please Wait...' />
            {allRequest ? <div className='flex flex-col items-center w-full justify-center mt-2'>
                <h2 className='text-[20px] text-gray-700 font-extrabold'>Requests({allRequest.length})</h2>
                {allRequest.map((req) => {
                    return (
                        <div key={req.key} className='mt-2'>
                            <div className='flex justify-between p-0.5 w-[350px] bg-gray-600 text-white text-[14px] rounded-t-md max-[400px]:text-[12px] max-[400px]:w-[300px]'>
                                 <div className='text-center'>
                                    <h2 className='font-bold text-sky-200'>Username</h2>
                                    <h2>{req.username}</h2>
                                </div>
                                <div className='text-center'>
                                    <h2 className='font-bold text-sky-200'>Email</h2>
                                    <h2>{req.email}</h2>
                                </div>
                                <div className='text-center'>
                                    <h2 className='font-bold text-sky-200'>Status</h2>
                                    <h2>{req.status}</h2>
                                </div>
                            </div>
                            {req.status === 'pending' && <div className='flex justify-around w-[350px] py-0.5 bg-gray-300 text-[18px] rounded-b-md max-[400px]:w-[300px]'>
                                <h2 className='font-bold text-[18px] text-center p-0.5 px-2 bg-green-600
                                 text-white rounded-md cursor-pointer' onClick={() => {
                                        addNewUser(req.key)
                                    }}>Add</h2>
                            </div>}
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
