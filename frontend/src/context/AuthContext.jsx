
import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('auth_user')

        try {
            return savedUser ? JSON.parse(savedUser) : null
        } catch {
            localStorage.removeItem('auth_user')
            return null
        }
    })

    const [loading, setLoading] = useState(false)

    // Update the logged-in user's information everywhere in the application.
    const updateUser = (updatedUser) => {
        if (!updatedUser) return

        setUser(updatedUser)

        localStorage.setItem(
            'auth_user',
            JSON.stringify(updatedUser)
        )
    }

    const login = async (email, password) => {
        setLoading(true)

        try {
            const response = await api.post('/login', {
                email,
                password,
            })

            const { user, token } = response.data

            localStorage.setItem('auth_token', token)
            updateUser(user)

            return user
        } finally {
            setLoading(false)
        }
    }

    const register = async (
        name,
        email,
        password,
        password_confirmation,
        role
    ) => {
        setLoading(true)

        try {
            const response = await api.post('/register', {
                name,
                email,
                password,
                password_confirmation,
                role,
            })

            // Groomer applications do not receive a login token.
            if (role === 'groomer') {
                return response.data
            }

            // Customers are logged in immediately.
            const { user, token } = response.data

            localStorage.setItem('auth_token', token)
            updateUser(user)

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
            value={{
                user,
                login,
                register,
                logout,
                loading,
                updateUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}
