import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import pawcareLogo from '../assets/pawcare-logo.jpg'
import AlertBanner from '../components/AlertBanner'
import { ClockIcon, EyeIcon, EyeOffIcon } from '../components/Icons'

function Register() {
    const { register, loading } = useAuth()
    const navigate = useNavigate()

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [accountType, setAccountType] = useState('customer')
    const [password, setPassword] = useState('')
    const [passwordConfirmation, setPasswordConfirmation] = useState('')

    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmation, setShowConfirmation] = useState(false)

    const [error, setError] = useState('')
    const [nameError, setNameError] = useState('')
    const [emailError, setEmailError] = useState('')
    const [passwordError, setPasswordError] = useState('')

    // Tracks whether the user has interacted with Confirm Password.
    const [confirmTouched, setConfirmTouched] = useState(false)

    const [applicationSubmitted, setApplicationSubmitted] = useState(false)

    // Password confirmation error is calculated automatically.
    const confirmError = !confirmTouched
        ? ''
        : !passwordConfirmation
            ? 'Please confirm your password.'
            : passwordConfirmation !== password
                ? 'Passwords do not match.'
                : ''

    // Validate full name.
    const validateName = (value) => {
        const trimmed = value.trim()

        if (!trimmed) return 'Full name is required.'

        if (!/^[\p{L}\s.'-]+$/u.test(trimmed)) {
            return 'Name must contain letters only. Numbers and special characters are not allowed.'
        }

        if (trimmed.replace(/[^\p{L}]/gu, '').length < 2) {
            return 'Please enter a valid name.'
        }

        return ''
    }

    // Validate email.
    const validateEmail = (value) => {
        if (!value.trim()) return 'Email address is required.'

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (!emailPattern.test(value.trim())) {
            return 'Please enter a valid email address.'
        }

        return ''
    }

    // Validate password.
    const validatePassword = (value) => {
        if (!value) return 'Password is required.'

        if (value.length < 8) {
            return 'Password must be at least 8 characters.'
        }

        return ''
    }

    // Handle registration.
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setConfirmTouched(true)

        const nameValidation = validateName(name)
        const emailValidation = validateEmail(email)
        const passwordValidation = validatePassword(password)

        const confirmValidation = !passwordConfirmation
            ? 'Please confirm your password.'
            : password !== passwordConfirmation
                ? 'Passwords do not match.'
                : ''

        setNameError(nameValidation)
        setEmailError(emailValidation)
        setPasswordError(passwordValidation)

        if (
            nameValidation ||
            emailValidation ||
            passwordValidation ||
            confirmValidation
        ) {
            setError('Please correct the highlighted fields before continuing.')
            return
        }

        try {
            await register(
                name.trim(),
                email.trim(),
                password,
                passwordConfirmation,
                accountType
            )

            if (accountType === 'groomer') {
                setApplicationSubmitted(true)
                return
            }

            navigate('/customer/getting-started', { replace: true })

        } catch (err) {
            console.error('REGISTRATION ERROR:', err)
            console.error('SERVER RESPONSE:', err.response?.data)

            const errors = err.response?.data?.errors

            setError(
                errors
                    ? Object.values(errors).flat().join(' ')
                    : err.response?.data?.message ||
                      err.message ||
                      'Registration failed.'
            )
        }
    }

    const passwordFieldStyle = {
        position: 'relative',
        width: '100%'
    }

    const passwordInputStyle = {
        width: '100%',
        paddingRight: '46px',
        boxSizing: 'border-box'
    }

    const toggleButtonStyle = {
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
    }

    // Groomer application success screen.
    if (applicationSubmitted) {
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
                        <h2>Application Submitted!</h2>
                        <p>Your groomer application has been successfully submitted.</p>
                    </div>

                    <div style={{
                        backgroundColor: 'var(--pc-warning-bg)',
                        border: '1px solid var(--pc-warning-border)',
                        borderRadius: 'var(--pc-radius-md)',
                        padding: '22px 20px',
                        margin: '20px 0 24px',
                        textAlign: 'center'
                    }}>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            margin: '0 auto 12px',
                            borderRadius: '50%',
                            background: 'var(--pc-surface)',
                            border: '1px solid var(--pc-warning-border)',
                            color: 'var(--pc-warning-text)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <ClockIcon size={22} />
                        </div>

                        <h3 style={{ margin: '0 0 8px', fontSize: '17px', color: 'var(--pc-text)' }}>
                            Waiting for Admin Approval
                        </h3>

                        <p style={{ margin: '0 0 8px', fontSize: '13.5px', color: 'var(--pc-text-secondary)' }}>
                            Thank you for applying to become a PawCare groomer.
                            Our administrator will review your application.
                        </p>

                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--pc-text-muted)' }}>
                            You can log in after your application has been approved.
                        </p>
                    </div>

                    <Link
                        to="/login"
                        className="auth-submit"
                        style={{
                            display: 'block',
                            textAlign: 'center',
                            textDecoration: 'none'
                        }}
                    >
                        Back to Login
                    </Link>

                </div>
            </div>
        )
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
                    <h2>Create Account</h2>
                    <p>Register to get started with PawCare.</p>
                </div>

                {error && (
                    <div style={{ marginBottom: '18px' }}>
                        <AlertBanner variant="error">{error}</AlertBanner>
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate>

                    {/* FULL NAME */}
                    <div className="auth-form-group">
                        <label htmlFor="register-name">Full Name</label>

                        <input
                            id="register-name"
                            type="text"
                            placeholder="Enter your full name"
                            value={name}
                            maxLength={100}
                            onChange={(e) => {
                                setName(e.target.value)
                                setNameError(validateName(e.target.value))
                            }}
                            onBlur={() => setNameError(validateName(name))}
                            required
                        />

                        {nameError && (
                            <p className="pc-field-error">{nameError}</p>
                        )}
                    </div>

                    {/* EMAIL */}
                    <div className="auth-form-group">
                        <label htmlFor="register-email">Email Address</label>

                        <input
                            id="register-email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value)
                                setEmailError(validateEmail(e.target.value))
                            }}
                            onBlur={() => setEmailError(validateEmail(email))}
                            required
                        />

                        {emailError && (
                            <p className="pc-field-error">{emailError}</p>
                        )}
                    </div>

                    {/* ACCOUNT TYPE */}
                    <div className="auth-form-group">
                        <label htmlFor="register-account-type">Account Type</label>

                        <select
                            id="register-account-type"
                            value={accountType}
                            onChange={(e) => setAccountType(e.target.value)}
                            required
                        >
                            <option value="customer">Customer (Pet Owner)</option>
                            <option value="groomer">Groomer (Service Provider)</option>
                        </select>
                    </div>

                    {accountType === 'groomer' && (
                        <div style={{ marginBottom: '18px' }}>
                            <AlertBanner variant="warning">
                                <strong>Note:</strong> Groomer accounts require admin
                                approval before you can log in.
                            </AlertBanner>
                        </div>
                    )}

                    {/* PASSWORD */}
                    <div className="auth-form-group">
                        <label htmlFor="register-password">Password</label>

                        <div style={passwordFieldStyle}>
                            <input
                                id="register-password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="At least 8 characters"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value)
                                    setPasswordError(
                                        validatePassword(e.target.value)
                                    )
                                }}
                                minLength={8}
                                required
                                style={passwordInputStyle}
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword ? 'Hide password' : 'Show password'
                                }
                                style={toggleButtonStyle}
                            >
                                {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                            </button>
                        </div>

                        {passwordError && (
                            <p className="pc-field-error">{passwordError}</p>
                        )}
                    </div>

                    {/* CONFIRM PASSWORD */}
                    <div className="auth-form-group">
                        <label htmlFor="register-confirm-password">Confirm Password</label>

                        <div style={passwordFieldStyle}>
                            <input
                                id="register-confirm-password"
                                type={showConfirmation ? 'text' : 'password'}
                                placeholder="Confirm your password"
                                value={passwordConfirmation}
                                onChange={(e) => {
                                    setPasswordConfirmation(e.target.value)
                                    setConfirmTouched(true)
                                }}
                                onBlur={() => {
                                    if (passwordConfirmation) {
                                        setConfirmTouched(true)
                                    }
                                }}
                                minLength={8}
                                required
                                style={passwordInputStyle}
                            />

                            <button
                                type="button"
                                onClick={() => setShowConfirmation(!showConfirmation)}
                                aria-label={
                                    showConfirmation
                                        ? 'Hide confirmation password'
                                        : 'Show confirmation password'
                                }
                                style={toggleButtonStyle}
                            >
                                {showConfirmation ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                            </button>
                        </div>

                        {confirmError && (
                            <p className="pc-field-error">{confirmError}</p>
                        )}
                    </div>

                    {/* CREATE ACCOUNT */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="auth-submit"
                    >
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>

                </form>

                <p className="auth-footer">
                    Already have an account? <Link to="/login">Sign In</Link>
                </p>

            </div>
        </div>
    )
}

export default Register
