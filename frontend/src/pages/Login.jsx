import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {
    const { login, loading } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            const user = await login(email, password)

            if (user.role === 'admin') {
                navigate('/admin')
            } else if (user.role === 'groomer') {
                navigate('/groomer')
            } else {
                navigate('/customer')
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Login failed. Please check your email and password.'
            )
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-brand">
                    <div className="auth-logo">🐾</div>
                    <h1>PawCare</h1>
                    <p>Pet Grooming Appointment Platform</p>
                </div>

                <div className="auth-heading">
                    <h2>Welcome Back!</h2>
                    <p>Sign in to manage your pet grooming appointments.</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="auth-form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading} className="auth-submit">
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <p className="auth-footer">
                    Don't have an account? <Link to="/register">Create an account</Link>
                </p>
            </div>
        </div>
    )
}

export default Login