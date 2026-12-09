import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import pawcareLogo from '../assets/pawcare-logo.jpg'
import AlertBanner from '../components/AlertBanner'

function ForgotPassword() {
    const navigate = useNavigate()

    const [step, setStep] = useState(1)
    const [email, setEmail] = useState('')
    const [otp, setOtp] = useState('')
    const [resetToken, setResetToken] = useState('')
    const [password, setPassword] = useState('')
    const [passwordConfirmation, setPasswordConfirmation] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const requestOtp = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setMessage('')

        try {
            const response = await api.post('/forgot-password', { email })
            setMessage(response.data.message)
            setStep(2)
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to send verification code.')
        } finally {
            setLoading(false)
        }
    }

    const verifyOtp = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setMessage('')

        try {
            const response = await api.post('/verify-otp', { email, otp })
            setResetToken(response.data.reset_token)
            setMessage(response.data.message)
            setStep(3)
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid verification code.')
        } finally {
            setLoading(false)
        }
    }

    const resetPassword = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setMessage('')

        if (password !== passwordConfirmation) {
            setError('Passwords do not match.')
            setLoading(false)
            return
        }

        try {
            const response = await api.post('/reset-password', {
                email,
                reset_token: resetToken,
                password,
                password_confirmation: passwordConfirmation,
            })

            setMessage(response.data.message)

            setTimeout(() => {
                navigate('/login')
            }, 2000)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to reset password. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    const stepLabels = [
        { num: 1, label: 'Email' },
        { num: 2, label: 'Verify' },
        { num: 3, label: 'Reset' },
    ]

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

                {/* Step progress pills */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '8px',
                    marginBottom: '22px',
                }}>
                    {stepLabels.map((item) => {
                        const isActive = step === item.num
                        const isComplete = step > item.num

                        return (
                            <div
                                key={item.num}
                                style={{
                                    padding: '7px 10px',
                                    borderRadius: 'var(--pc-radius-pill)',
                                    textAlign: 'center',
                                    fontSize: '12px',
                                    fontWeight: isActive || isComplete ? 700 : 500,
                                    background: isActive
                                        ? 'var(--pc-sage-soft)'
                                        : isComplete
                                            ? 'var(--pc-forest)'
                                            : 'var(--pc-cream)',
                                    color: isActive
                                        ? 'var(--pc-forest)'
                                        : isComplete
                                            ? '#ffffff'
                                            : 'var(--pc-text-muted)',
                                    border: `1px solid ${
                                        isActive
                                            ? 'var(--pc-sage-border)'
                                            : isComplete
                                                ? 'var(--pc-forest)'
                                                : 'var(--pc-border)'
                                    }`,
                                }}
                            >
                                {item.num}. {item.label}
                            </div>
                        )
                    })}
                </div>

                <div className="auth-heading">
                    <h2>
                        {step === 1 && 'Forgot Password?'}
                        {step === 2 && 'Verify Your Email'}
                        {step === 3 && 'Create New Password'}
                    </h2>

                    <p>
                        {step === 1 && 'Enter your registered email to receive a verification code.'}
                        {step === 2 && 'Enter the 6-digit verification code sent to your email.'}
                        {step === 3 && 'Enter and confirm your new password.'}
                    </p>
                </div>

                {message && (
                    <div style={{ marginBottom: '16px' }}>
                        <AlertBanner variant="success">{message}</AlertBanner>
                    </div>
                )}

                {error && (
                    <div style={{ marginBottom: '16px' }}>
                        <AlertBanner variant="error">{error}</AlertBanner>
                    </div>
                )}

                {step === 1 && (
                    <form onSubmit={requestOtp}>
                        <div className="auth-form-group">
                            <label htmlFor="fp-email">Registered Email Address</label>
                            <input
                                id="fp-email"
                                type="email"
                                placeholder="Enter your registered email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="auth-submit"
                        >
                            {loading ? 'Sending...' : 'Send Verification Code'}
                        </button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={verifyOtp}>
                        <div className="auth-form-group">
                            <label htmlFor="fp-otp">6-Digit Verification Code</label>
                            <input
                                id="fp-otp"
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                value={otp}
                                onChange={(e) =>
                                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                                }
                                placeholder="000000"
                                required
                                style={{
                                    textAlign: 'center',
                                    letterSpacing: '8px',
                                    fontSize: '22px',
                                    fontWeight: 700,
                                }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                            className="auth-submit"
                        >
                            {loading ? 'Verifying...' : 'Verify Code'}
                        </button>

                        <button
                            type="button"
                            className="pc-btn pc-btn-ghost"
                            onClick={() => {
                                setStep(1)
                                setOtp('')
                                setError('')
                                setMessage('')
                            }}
                            style={{
                                width: '100%',
                                marginTop: '10px',
                                color: 'var(--pc-forest)',
                            }}
                        >
                            Change email address
                        </button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={resetPassword}>
                        <div className="auth-form-group">
                            <label htmlFor="fp-password">New Password</label>
                            <input
                                id="fp-password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter new password"
                                minLength={8}
                                required
                            />
                        </div>

                        <div className="auth-form-group">
                            <label htmlFor="fp-confirm">Confirm New Password</label>
                            <input
                                id="fp-confirm"
                                type="password"
                                value={passwordConfirmation}
                                onChange={(e) => setPasswordConfirmation(e.target.value)}
                                placeholder="Confirm new password"
                                minLength={8}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="auth-submit"
                        >
                            {loading ? 'Updating...' : 'Reset Password'}
                        </button>
                    </form>
                )}

                <p className="auth-footer">
                    <Link to="/login">Back to Login</Link>
                </p>

            </div>
        </div>
    )
}

export default ForgotPassword
