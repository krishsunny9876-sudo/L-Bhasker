import { useRef, useState } from "react"
import { useGlobal } from "../../hooks/useContext";
import Buttons from "./Buttons";
import MessageShow from "./MessageShow";

export default function PostComments() {
    const { userCurrent, postCurrent,
        setPostCurrent, newsCommentEdit,
        newsCommentAdd, newsCommentDelete,
        postCommentAdd, postCommentEdit,
        postCommentDelete } = useGlobal()
    const [commentText, setCommentText] = useState(null)
    const [openForm, setOpenForm] = useState(false)
    const [editData, setEditData] = useState({
        desc: '',
        _id: ''
    })
    const [showMessage, setShowMessage] = useState(false)
    const message = useRef("Something went wrong!")
    const color = useRef('red')

    function infoMessage(text, colors) {
        color.current = colors
        message.current = text
        setShowMessage(true)
    }

    async function deleteComment(commentId) {
        try {
            let postUpdated
            if (postCurrent?.type === 'news') {
                postUpdated = await newsCommentDelete(postCurrent._id, commentId)
            } else {
                postUpdated = await postCommentDelete(postCurrent._id, commentId)
            }
            if (postCurrent?.type === 'news') {
                setPostCurrent(postUpdated)
            } else {
                setPostCurrent(filterDataComments(postUpdated))
            }
            infoMessage('Comment Deleted!', 'green')
        } catch (err) {
            infoMessage('Something went wrong!', 'red')
        }
    }

    function setEdit(desc, _id) {
        setEditData({
            desc,
            _id
        })
        setOpenForm(true)
    }

    async function editComment(commentId, desc) {
        try {
            let postUpdated
            if (postCurrent?.type === 'news') {
                postUpdated = await newsCommentEdit(postCurrent._id, commentId, desc)
            } else {
                postUpdated = await postCommentEdit(postCurrent._id, commentId, desc)
            }
            if (postCurrent?.type === 'news') {
                setPostCurrent(postUpdated)
            } else {
                setPostCurrent(filterDataComments(postUpdated))
            }
            setOpenForm(false)
            infoMessage('Comment Updated!', 'green')
        } catch (err) {
            infoMessage('Something went wrong!', 'red')
        }
    }

    function getDateTime(raw) {
        const date = new Date(raw);

        const formattedDate = date.toLocaleDateString("en-CA", {
            timeZone: "Asia/Kolkata"
        });

        const formattedTime = date.toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });

        return `${formattedTime} ${formattedDate}`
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

    async function addComment() {
        if (commentText?.trim()) {
            try {
                let postUpdated
                if (postCurrent?.type === 'news') {
                    postUpdated = await newsCommentAdd(postCurrent._id, commentText)
                } else {
                    postUpdated = await postCommentAdd(postCurrent._id, commentText)
                }
                if (postCurrent?.type === 'news') {
                    setPostCurrent(postUpdated)
                } else {
                    setPostCurrent(filterDataComments(postUpdated))
                }
                setCommentText(null)
                infoMessage('Comment Added!', 'green')
            } catch (err) {
                infoMessage('Something went wrong!', 'red')
            }
        } else {
            infoMessage('Please provide valid details!', 'red')
        }
    }

    return (
        <div>
            <MessageShow show={showMessage} setBack={setShowMessage} message={message.current} color={color.current} />
            {openForm && <div className="fixed top-0 left-0 bg-black/50 w-[100%] h-[100%] z-50">
                <div className="w-full h-full flex justify-center items-center">
                    <div className="p-4 bg-blue-300 rounded-[10px] relative">
                        <div className='text-center'>
                            <h2 className="mb-1 border-0 border-b-[1px] border-black">Update Comment</h2>
                            <textarea placeholder='Comment...'
                                defaultValue={editData.desc ?? ""}
                                onChange={(e) => {
                                    setEditData((prev) => ({
                                        ...prev,
                                        desc: e.target.value
                                    }))
                                }}
                                required
                                className="border-2 border-gray-800 rounded-[5px] p-1 w-[250px] h-[60px] bg-white pl-1 resize-none"></textarea>

                            <div className="w-full flex justify-around mt-3">
                                <Buttons texts={"Update"} methods={() => {
                                    editComment(editData._id, editData.desc)
                                }} />
                                <Buttons color={'red'} texts={'Cancel'} methods={() => {
                                    setEditData({
                                        desc: '',
                                        _id: ''
                                    })
                                    setOpenForm(false)
                                }} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>}

            {postCurrent !== null && (
                <div className="m-3">
                    <div>
                        <h2 className="text-[17px] mt-4 text-gray-700 font-bold">Comments({postCurrent?.comments?.length}):</h2>
                        <div className="flex">
                            <textarea type="text" placeholder="Add Comment..."
                                className="bg-gray-100 w-full p-2 border-b-2 outline-none resize-none h-[40px] overflow-hidden overflow-y-auto"
                                onChange={(e) => (setCommentText(e.target.value))} value={commentText || ''} >
                            </textarea>
                            <Buttons texts="Comment" color={'yellow'} methods={addComment} />
                        </div>
                        <div className="mt-4 flex flex-col gap-3">
                            {
                                postCurrent?.comments?.map((obj) => (
                                    <div key={obj._id}>
                                        <div className={`p-2 bg-red-50 border-2 rounded-md ${(obj.user._id === postCurrent?.user?._id) ? 'border-blue-400' : 'border-red-400'} w-[600px] max-[600px]:w-[100%]`}>
                                            <div className="flex justify-between mb-2">
                                                <h2 className={`text-[16px] text-white rounded-md pb-0.5 pt-0 px-1 wrap-break-word ${(obj.user._id === postCurrent?.user?._id) ? 'bg-blue-600' : ((obj.user.role === 'admin') ? 'bg-green-600' : 'bg-pink-600')}`}>{obj.user.username.slice(0, 16)}</h2>
                                                <h2 className="text-gray-700 text-[14px] max-[350px]:text-[12px]">{getDateTime(obj.createdAt)}</h2>
                                            </div>
                                            <h2 className="mt-1 wrap-break-word">{obj.desc}</h2>
                                        </div>
                                        {
                                            obj.user._id === userCurrent._id && (
                                                <div className="flex gap-5 bg-red-100 rounded-b-md w-[600px] max-[600px]:w-[100%]">
                                                    <div className="rounded-md h-fit cursor-pointer px-1 font-bold text-white bg-yellow-500 w-fit" onClick={() => { setEdit(obj.desc, obj._id) }}>
                                                        Edit
                                                    </div>
                                                    <div className="rounded-md h-fit cursor-pointer px-1 font-bold text-white bg-red-500 w-fit" onClick={() => { deleteComment(obj._id) }}>
                                                        Delete
                                                    </div>
                                                </div>
                                            )
                                        }
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
