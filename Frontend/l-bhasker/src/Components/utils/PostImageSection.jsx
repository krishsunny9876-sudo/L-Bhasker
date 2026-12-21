import { Navigate } from "react-router-dom"
import { useGlobal } from "../../hooks/useContext";
import { useEffect, useRef, useState } from "react";
import BlockTop from "./BlockTop";
import MessageShow from "./MessageShow";
import { LuThumbsUp } from "react-icons/lu";

export default function PostImage() {
    const { userCurrent, postCurrent,
        setPostCurrent, newsLikeToggle,
        loading, newsImageGet,
        postImageGet, postLikeToggle } = useGlobal()

    const [postImage, setPostImage] = useState(null)
    const likeLimit = useRef(false)
    const [showMessage, setShowMessage] = useState(false)
    const message = useRef("Something went wrong!")
    const color = useRef('red')

    function infoMessage(text, colors) {
        color.current = colors
        message.current = text
        setShowMessage(true)
    }

    async function getNewsImage() {
        try {
            let data = await newsImageGet(postCurrent.newsImageId)
            setPostImage(data)
        } catch (err) {
            infoMessage('Image Not There!', 'red')
        }
    }

    function filterDataComments(data) {
        let createrComment = data.comments.filter((comment) => (comment.user._id === postCurrent.user._id))
        let leftComments = data.comments.filter((comment) => (comment.user._id !== postCurrent.user._id))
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

    async function likeToggle() {
        if (likeLimit.current) return;
        try {
            let data;
            if (postCurrent?.type === 'news') {
                data = await newsLikeToggle(postCurrent._id)
            } else {
                data = await postLikeToggle(postCurrent._id)
            }
            if (postCurrent?.type === 'news') {
                setPostCurrent(data)
            } else {
                setPostCurrent(filterDataComments(data))
            }

            likeLimit.current = true;
            setTimeout(() => {
                likeLimit.current = false;
            }, 1000);
        } catch (err) {
            infoMessage('Something went wrong!', 'red')
        }
    }

    async function getPostImage() {
        try {
            let data = await postImageGet(postCurrent.postImageId)
            setPostImage(data)
        } catch (err) {
            infoMessage('Image Not There!', 'red')
        }
    }

    useEffect(() => {
        if (postCurrent?.type === 'news') {
            getNewsImage()
        }
        if (postCurrent?.type === 'post') {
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
                        <img src={postImage?.image || (postCurrent?.type === 'news' ? '/ComingSoon.jpg' : '/PostDefault.jpg')}
                            alt={postCurrent?.title}
                            className="rounded-md border-2 border-black min-[600px]:w-[600px] max-[600px]:w-full" />
                        <div className="flex items-center mt-2 ml-5 min-[600px]:w-[600px] max-[600px]:w-full">
                            <h2 className="text-[25px] w-fit translate-y-[6px] mr-2 font-bold">{postCurrent?.likes?.length}</h2>
                            <LuThumbsUp size={40} className="cursor-pointer"
                                color={postCurrent?.likes.includes(userCurrent._id) ? 'red' : "black"}
                                fill={postCurrent?.likes.includes(userCurrent._id) ? "red" : 'white'}
                                onClick={() => { likeToggle() }} />
                        </div>
                    </div>
                    <div className="mt-5 bg-gray-200 p-1 rounded-md">
                        <h2 className="font-bold text-[18px]">{postCurrent?.title}</h2>
                        <div className="mt-2">
                            <h2 className="font-bold text-gray-700">Description:</h2>
                            <h2 className="text-[17px] bg-gray-300 rounded-md p-2">{postCurrent?.desc?.length === 0 ? 'No Description' : postCurrent?.desc}</h2>
                        </div>
                        {postCurrent?.type === 'post' && <div className="flex gap-2 mt-2">
                            <h2 className="font-bold text-gray-700">Posted By:</h2>
                            <h2 className="wrap-break-word">{postCurrent?.user.username[0].toUpperCase() + postCurrent?.user.username.slice(1)}</h2>
                        </div>}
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
