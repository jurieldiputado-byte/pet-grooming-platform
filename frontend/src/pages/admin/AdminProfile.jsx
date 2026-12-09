import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import PageHeader from '../../components/PageHeader'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import { UploadIcon } from '../../components/Icons'

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
).replace(/\/api\/?$/, '')

function getPictureUrl(path) {
    if (!path) return ''

    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path
    }

    return `${API_BASE_URL}/storage/${path.replace(/^\/+/, '')}`
}

function AdminProfile() {
    const { user, updateUser } = useAuth()

    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        current_password: '',
        password: '',
        password_confirmation: '',
    })

    const [profilePicture, setProfilePicture] = useState(null)
    const [preview, setPreview] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        let active = true

        const loadProfile = async () => {
            try {
                const response = await api.get('/my-profile')
                if (!active) return
                const data = response.data.user || response.data.profile || response.data

                setForm({
                    name: data.name || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    current_password: '',
                    password: '',
                    password_confirmation: '',
                })

                setPreview(getPictureUrl(data.profile_picture))
            } catch (err) {
                if (!active) return
                setError(
                    err.response?.data?.message ||
                    'Unable to load your profile.'
                )
            } finally {
                if (active) setLoading(false)
            }
        }

        loadProfile()

        return () => {
            active = false
        }
    }, [])

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        })
    }

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0]

        if (!file) return

        setError('')
        setMessage('')

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ]

        if (!allowedTypes.includes(file.type)) {
            setError('Please select a JPG, PNG, or WEBP image.')
            e.target.value = ''
            return
        }

        if (file.size > 2 * 1024 * 1024) {
            setError('Profile photo must not exceed 2MB.')
            e.target.value = ''
            return
        }

        setProfilePicture(file)
        setPreview(URL.createObjectURL(file))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')
        setMessage('')

        if (form.password && !form.current_password) {
            setError('Enter your current password before changing it.')
            return
        }

        if (
            form.password &&
            form.password !== form.password_confirmation
        ) {
            setError('New password and confirmation do not match.')
            return
        }

        try {
            setSaving(true)

            const formData = new FormData()

            formData.append('name', form.name)
            formData.append('email', form.email)
            formData.append('phone', form.phone || '')

            if (profilePicture) {
                formData.append('profile_picture', profilePicture)
            }

            if (form.current_password) {
                formData.append('current_password', form.current_password)
            }

            if (form.password) {
                formData.append('password', form.password)
                formData.append(
                    'password_confirmation',
                    form.password_confirmation
                )
            }

            const response = await api.post('/my-profile', formData)

            const updatedUser =
                response.data.user ||
                response.data.profile ||
                response.data

            updateUser({
                ...user,
                ...updatedUser,
            })

            if (updatedUser.profile_picture !== undefined) {
                setPreview(getPictureUrl(updatedUser.profile_picture))
            }

            setProfilePicture(null)

            setForm((previous) => ({
                ...previous,
                current_password: '',
                password: '',
                password_confirmation: '',
            }))

            setMessage('Your profile has been updated successfully.')

        } catch (err) {
            const errors = err.response?.data?.errors

            if (errors) {
                setError(Object.values(errors).flat().join(' '))
            } else {
                setError(
                    err.response?.data?.message ||
                    'Unable to update your profile.'
                )
            }
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="pc-page" style={{ maxWidth: '1040px' }}>
                <LoadingState message="Loading profile..." />
            </div>
        )
    }

    return (
        <div className="pc-page" style={{ maxWidth: '1040px' }}>
            <PageHeader
                eyebrow="Account"
                title="My Profile"
                subtitle="Manage your administrator account information."
            />

            <AlertBanner variant="success" onClose={() => setMessage('')}>
                {message}
            </AlertBanner>

            <AlertBanner variant="error" onClose={() => setError('')}>
                {error}
            </AlertBanner>

            <form onSubmit={handleSubmit} className="pc-admin-profile-grid">
                {/* Summary / Avatar Card */}
                <div className="pc-card" style={{ textAlign: 'center', height: 'fit-content' }}>
                    <div style={{
                        width: '112px',
                        height: '112px',
                        borderRadius: '50%',
                        background: 'var(--pc-sage-soft)',
                        border: '4px solid var(--pc-sage-border)',
                        color: 'var(--pc-forest)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '38px',
                        fontWeight: '700',
                        overflow: 'hidden',
                        margin: '0 auto 14px',
                    }}>
                        {preview ? (
                            <img
                                src={preview}
                                alt="Profile"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        ) : (
                            <span>
                                {form.name?.charAt(0)?.toUpperCase() || 'A'}
                            </span>
                        )}
                    </div>

                    <h2 style={{ margin: '0 0 4px', fontSize: '19px' }}>
                        {form.name || 'Administrator'}
                    </h2>

                    <span className="pc-badge pc-badge--completed" style={{ marginTop: '4px' }}>
                        Administrator
                    </span>

                    <p style={{
                        color: 'var(--pc-text-muted)',
                        fontSize: '12.5px',
                        margin: '16px 0 12px',
                    }}>
                        JPG, PNG, or WEBP. Maximum size: 2MB.
                    </p>

                    <label className="pc-btn pc-btn-outline pc-btn-sm" style={{ cursor: 'pointer' }}>
                        <UploadIcon size={15} />
                        <span>Choose Photo</span>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePhotoChange}
                            style={{ display: 'none' }}
                        />
                    </label>
                </div>

                {/* Details & Password Card */}
                <div className="pc-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <h3 style={{ margin: '0 0 4px', fontSize: '17px' }}>Personal Information</h3>
                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--pc-text-muted)' }}>
                            Keep your administrator contact details up to date.
                        </p>
                    </div>

                    <div className="pc-grid-2">
                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="ap-name">Full Name</label>
                            <input
                                id="ap-name"
                                className="pc-input"
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                placeholder="Enter your name"
                            />
                        </div>

                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="ap-email">Email Address</label>
                            <input
                                id="ap-email"
                                className="pc-input"
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                                placeholder="Enter your email"
                            />
                        </div>

                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="ap-phone">Phone Number</label>
                            <input
                                id="ap-phone"
                                className="pc-input"
                                type="text"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="Enter your phone number"
                            />
                        </div>

                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="ap-role">Account Role</label>
                            <input
                                id="ap-role"
                                className="pc-input"
                                type="text"
                                value="Administrator"
                                disabled
                                style={{ background: 'var(--pc-cream)', color: 'var(--pc-text-muted)' }}
                            />
                        </div>
                    </div>

                    <hr style={{ border: 0, borderTop: '1px solid var(--pc-border)', margin: '4px 0' }} />

                    <div>
                        <h3 style={{ margin: '0 0 4px', fontSize: '17px' }}>Change Password</h3>
                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--pc-text-muted)' }}>
                            Leave these fields empty if you do not want to change your password.
                        </p>
                    </div>

                    <div className="pc-grid-2">
                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="ap-cur-pw">Current Password</label>
                            <input
                                id="ap-cur-pw"
                                className="pc-input"
                                type="password"
                                name="current_password"
                                value={form.current_password}
                                onChange={handleChange}
                                autoComplete="current-password"
                            />
                        </div>

                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="ap-pw">New Password</label>
                            <input
                                id="ap-pw"
                                className="pc-input"
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                            />
                        </div>

                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="ap-conf-pw">Confirm New Password</label>
                            <input
                                id="ap-conf-pw"
                                className="pc-input"
                                type="password"
                                name="password_confirmation"
                                value={form.password_confirmation}
                                onChange={handleChange}
                                autoComplete="new-password"
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '6px' }}>
                        <button
                            type="submit"
                            disabled={saving}
                            className="pc-btn pc-btn-forest"
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </form>

            <style>{`
                .pc-admin-profile-grid {
                    display: grid;
                    grid-template-columns: 290px minmax(0, 1fr);
                    gap: 20px;
                    align-items: start;
                }
                @media (max-width: 860px) {
                    .pc-admin-profile-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    )
}

export default AdminProfile
