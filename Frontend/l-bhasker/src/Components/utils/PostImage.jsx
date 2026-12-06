import { Navigate, useNavigate } from "react-router-dom"
import { useGlobal } from "../../hooks/useContext";
import Buttons from "./Buttons";
import { useEffect, useRef, useState } from "react";
import BlockTop from "./BlockTop";
import MessageShow from "./MessageShow";
import { LuThumbsUp } from "react-icons/lu";

export default function PostImage() {
    const { userCurrent, postCurrent, loading, newsImageGet, postImageGet } = useGlobal()
    const navigate = useNavigate()
    const [postImage, setPostImage] = useState(null)
    const [showMessage, setShowMessage] = useState(false)
    const message = useRef("Something went wrong!")
    const [like, setLike] = useState(false)

    async function getNewsImage() {
        try {
            let data = await newsImageGet(postCurrent.newsImageId)
            console.log(data)
            setPostImage(data)
        } catch (err) {
            message.current = "Image not fetched!"
            setShowMessage(true)
        }
    }

    async function getPostImage() {
        try {
            let data = await postImageGet()
            setPostImage(data)
        } catch (err) {
            message.current = "Image not fetched!"
            setShowMessage(true)
        }
    }

    useEffect(() => {
        if (postCurrent.type === 'news') {
            getNewsImage()
        }
        if (postCurrent.type === 'post') {
            getPostImage()
        }
    }, [])

    return (
        <div>
            <BlockTop enable={loading} />
            <MessageShow show={showMessage} setBack={setShowMessage} message={message.current} color="red" />

            {postCurrent !== null ? (
                <div className="m-3">
                    <div className="w-full flex-col flex justify-center items-center">
                        <img src={postImage?.image || '/ComingSoon.jpg'}
                            alt={postCurrent.title}
                            className="rounded-md border-2 border-black min-[600px]:w-[600px] max-[600px]:w-full" />
                        <div className="flex items-center mt-2 ml-5 min-[600px]:w-[600px] max-[600px]:w-full">
                            <h2 className="text-[25px] w-fit translate-y-[6px] mr-2 font-bold">{postCurrent.likes.length}</h2>
                            <LuThumbsUp size={40} className="cursor-pointer"
                                color={like ? 'red' : "black"}
                                fill={like ? "red" : 'white'}
                                onClick={() => { setLike((prev) => (!prev)) }} />
                        </div>
                    </div>
                    <div className="mt-5 bg-gray-200 p-1 rounded-md">
                        <h2 className="font-bold text-[18px]">{postCurrent?.title}</h2>
                        <div className="mt-2">
                            <h2 className="font-bold text-gray-700">Description:</h2>
                            <h2 className="text-[17px] bg-gray-300 rounded-md p-2">{postCurrent?.desc.length === 0 ? 'No Description' : postCurrent?.desc}</h2>
                        </div>
                        <div className="flex gap-2 mt-2">
                            <h2 className="font-bold text-gray-700">Posted Date:</h2>
                            <h2>{postCurrent?.createdAt.slice(0, 10)}</h2>
                        </div>
                    </div>
                </div>
            ) : (
                <Navigate to={`/media`} replace />
            )}
        </div>
    )
}
