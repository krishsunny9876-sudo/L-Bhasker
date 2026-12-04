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

    return {
        loading,
        globalAuth,
        loginUser,
        registerUser,
        logoutUser
    }
}