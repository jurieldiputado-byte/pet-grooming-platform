import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('auth_user')
        return savedUser ? JSON.parse(savedUser) : null
    })

    const [loading, setLoading] = useState(false)

    const login = async (email, password) => {
        setLoading(true)

        try {
            const response = await api.post('/login', {
                email,
                password,
            })

            const { user, token } = response.data

            localStorage.setItem('auth_token', token)
            localStorage.setItem('auth_user', JSON.stringify(user))

            setUser(user)

            return user
        } finally {
            setLoading(false)
        }
    }

    const register = async (name, email, password, password_confirmation) => {
        setLoading(true)

        try {
            const response = await api.post('/register', {
                name,
                email,
                password,
                password_confirmation,
            })

            const { user, token } = response.data

            localStorage.setItem('auth_token', token)
            localStorage.setItem('auth_user', JSON.stringify(user))

            setUser(user)

            return user
        } finally {
            setLoading(false)
        }
    }

    const logout = async () => {
        try {
            await api.post('/logout')
        } finally {
            localStorage.removeItem('auth_token')
            localStorage.removeItem('auth_user')
            setUser(null)
        }
    }

    return (
        <AuthContext.Provider
            value={{ user, login, register, logout, loading }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}