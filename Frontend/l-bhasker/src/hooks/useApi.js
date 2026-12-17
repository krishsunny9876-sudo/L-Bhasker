import { useState } from "react"
import { api } from "../Api"

export function useApi() {
    const [loading, setLoading] = useState(false)

    async function checkUsername(username) {
        try {
            const response = await api.get(`/checkUsername/${username}`);
            return response.data.data
        } catch (err) {
            return err.response.data.data
        }
    }

    async function globalAuth() {
        try {
            setLoading(true)
            const response = await api.get("/landing");
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function loginUser(obj) {
        try {
            setLoading(true)
            const response = await api.post("/login",
                obj
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function registerUser(obj) {
        try {
            setLoading(true)
            const response = await api.post("/register",
                obj
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function logoutUser(obj) {
        try {
            setLoading(true)
            const response = await api.post("/logout");
            setLoading(false)
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function checkdevAdmin() {
        try {
            setLoading(true)
            const response = await api.get("/admin/checkDev");
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function registerAdmin(obj) {
        try {
            setLoading(true)
            const response = await api.post("/admin/addAdmin",
                obj
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function getAllRegRequest() {
        try {
            setLoading(true)
            const response = await api.get('/request/allRequest');
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function checkRegRequest(keys) {
        try {
            setLoading(true)
            const response = await api.get(`/request/checkRequest/${keys}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            return err.response.data.data
        }
    }


    async function addUser(obj) {
        try {
            setLoading(true)
            const response = await api.post("/admin/addUser",
                obj
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function getAllUsers() {
        try {
            setLoading(true)
            const response = await api.get("/admin/allUsers");
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function addNews(obj) {
        try {
            setLoading(true)
            const response = await api.post("/news/addNews",
                obj
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function editNews(obj, newsId) {
        try {
            setLoading(true)
            const response = await api.put(`/news/editNews/${newsId}`,
                obj
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function deleteNews(newsId) {
        try {
            setLoading(true)
            const response = await api.delete(`/news/deleteNews/${newsId}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function getNews(pageNo, limit) {
        try {
            setLoading(true)
            const response = await api.get(`/news/getNews/${pageNo}/${limit}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function newsImageGet(id) {
        try {
            setLoading(true)
            const response = await api.post(`/news/getNewsImage/${id}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function newsCommentAdd(postId, desc) {
        try {
            setLoading(true)
            const response = await api.post(`/news/addNewsComment/${postId}`,
                { desc }
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function newsLikeToggle(postId) {
        try {
            setLoading(true)
            const response = await api.post(`/news/addNewsLike/${postId}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function newsCommentEdit(postId, commentId, desc) {
        try {
            setLoading(true)
            const response = await api.put(`/news/editNewsComment/${postId}/${commentId}`,
                { desc }
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function newsCommentDelete(postId, commentId) {
        try {
            setLoading(true)
            const response = await api.delete(`/news/deleteNewsComment/${postId}/${commentId}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function addPost(obj) {
        try {
            setLoading(true)
            const response = await api.post("/post/addPost",
                obj
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function getPost(pageNo, limit) {
        try {
            setLoading(true)
            const response = await api.get(`/post/getPost/${pageNo}/${limit}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function postImageGet(id) {
        try {
            setLoading(true)
            const response = await api.post(`/post/getPostImage/${id}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function postLikeToggle(postId) {
        try {
            setLoading(true)
            const response = await api.post(`/post/addPostLike/${postId}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function postCommentAdd(postId, desc) {
        try {
            setLoading(true)
            const response = await api.post(`/post/addPostComment/${postId}`,
                { desc }
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function postCommentEdit(postId, commentId, desc) {
        try {
            setLoading(true)
            const response = await api.put(`/post/editPostComment/${postId}/${commentId}`,
                { desc }
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function postCommentDelete(postId, commentId) {
        try {
            setLoading(true)
            const response = await api.delete(`/post/deletePostComment/${postId}/${commentId}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function editPost(obj, postId) {
        try {
            setLoading(true)
            const response = await api.put(`/post/editPost/${postId}`,
                obj
            );
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    async function deletePost(postId) {
        try {
            setLoading(true)
            const response = await api.delete(`/post/deletePost/${postId}`);
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
        }
    }

    return {
        loading,
        checkUsername,
        globalAuth,
        loginUser,
        registerUser,
        logoutUser,
        checkdevAdmin,
        registerAdmin,
        getAllRegRequest,
        checkRegRequest,
        registerAdmin,
        addUser,
        getAllUsers,
        addNews,
        editNews,
        deleteNews,
        getNews,
        newsImageGet,
        newsCommentAdd,
        newsLikeToggle,
        newsCommentEdit,
        newsCommentDelete,
        addPost,
        getPost,
        postImageGet,
        postLikeToggle,
        postCommentAdd,
        postCommentEdit,
        postCommentDelete,
        editPost,
        deletePost
    }
}