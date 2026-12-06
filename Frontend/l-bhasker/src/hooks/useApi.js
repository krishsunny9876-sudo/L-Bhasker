import { useState } from "react"
import { api } from "../Api"

export function useApi() {
    const [loading, setLoading] = useState(false)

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
            const response = await api.get("/request/allRequest");
            setLoading(false)
            return response.data.data
        } catch (err) {
            setLoading(false)
            throw err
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

    async function getNews() {
        try {
            setLoading(true)
            const response = await api.get("/news/getNews");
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

    return {
        loading,
        globalAuth,
        loginUser,
        registerUser,
        logoutUser,
        checkdevAdmin,
        registerAdmin,
        getAllRegRequest,
        registerAdmin,
        addUser,
        getAllUsers,
        addNews,
        getNews,
        newsImageGet,
        newsCommentAdd
    }
}