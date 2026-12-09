import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import pawcareLogo from '../assets/pawcare-logo.jpg'
import AlertBanner from '../components/AlertBanner'
import { EyeIcon, EyeOffIcon } from '../components/Icons'

function Login() {
    const { login, loading } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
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
                err.message ||
                'Login failed. Please check your email and password.'
            )
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-card">

                <div className="auth-brand">
                    <div className="auth-logo">
                        <img src={pawcareLogo} alt="PawCare Logo" />
                    </div>
                    <h1>PawCare</h1>
                    <p>Pet Grooming Appointment Platform</p>
                </div>

                <div className="auth-heading">
                    <h2>Welcome Back!</h2>
                    <p>Sign in to manage your pet grooming appointments.</p>
                </div>

                {error && (
                    <div style={{ marginBottom: '18px' }}>
                        <AlertBanner variant="error">{error}</AlertBanner>
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="auth-form-group">
                        <label htmlFor="login-email">Email Address</label>
                        <input
                            id="login-email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-form-group">
                        <label htmlFor="login-password">Password</label>

                        <div style={{
                            position: 'relative',
                            width: '100%'
                        }}>
                            <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={{
                                    width: '100%',
                                    paddingRight: '46px',
                                    boxSizing: 'border-box'
                                }}
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                style={{
                                    position: 'absolute',
                                    right: '10px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--pc-text-muted)',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '6px'
                                }}
                            >
                                {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                            </button>
                        </div>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            marginTop: '8px'
                        }}>
                            <Link
                                to="/forgot-password"
                                style={{
                                    color: 'var(--pc-forest)',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                }}
                            >
                                Forgot Password?
                            </Link>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="auth-submit"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>

                </form>

                <p className="auth-footer">
                    Don&apos;t have an account?{' '}
                    <Link to="/register">Create an account</Link>
                </p>

            </div>
        </div>
    )
}

export default Login
