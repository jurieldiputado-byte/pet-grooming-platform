import { useEffect, useState } from 'react'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import { EditIcon, UserIcon } from '../../components/Icons'

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
).replace(/\/api\/?$/, '')

function CustomerProfile() {
    const [profile, setProfile] = useState(null)

    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
    })

    const [selectedPicture, setSelectedPicture] = useState(null)
    const [preview, setPreview] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [editing, setEditing] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const getPictureUrl = (path) => {
        if (!path) return ''

        if (path.startsWith('http')) {
            return path
        }

        return `${API_BASE_URL}/storage/${path}`
    }

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/my-profile')
                const user = response.data.user

                setProfile(user)

                setForm({
                    name: user.name || '',
                    email: user.email || '',
                    phone: user.phone || '',
                    current_password: '',
                    new_password: '',
                    new_password_confirmation: '',
                })

                setPreview(getPictureUrl(user.profile_picture))
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load your profile.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchProfile()
    }, [])

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        })
    }

    const handlePictureChange = (e) => {
        const file = e.target.files?.[0]

        if (!file) return

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ]

        if (!allowedTypes.includes(file.type)) {
            setError('Please select a JPG, JPEG, PNG, or WEBP image.')
            e.target.value = ''
            return
        }

        if (file.size > 2 * 1024 * 1024) {
            setError('Profile picture must not exceed 2 MB.')
            e.target.value = ''
            return
        }

        setError('')
        setSelectedPicture(file)
        setPreview(URL.createObjectURL(file))
    }

    const handleEdit = () => {
        setMessage('')
        setError('')
        setEditing(true)
    }

    const handleCancel = () => {
        setForm({
            name: profile.name || '',
            email: profile.email || '',
            phone: profile.phone || '',
            current_password: '',
            new_password: '',
            new_password_confirmation: '',
        })

        setSelectedPicture(null)
        setPreview(getPictureUrl(profile.profile_picture))
        setEditing(false)
        setError('')
        setMessage('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setSaving(true)
        setError('')
        setMessage('')

        try {
            const formData = new FormData()

            formData.append('name', form.name)
            formData.append('email', form.email)
            formData.append('phone', form.phone)

            if (selectedPicture) {
                formData.append('profile_picture', selectedPicture)
            }

            if (form.current_password || form.new_password) {
                formData.append(
                    'current_password',
                    form.current_password
                )

                formData.append(
                    'new_password',
                    form.new_password
                )

                formData.append(
                    'new_password_confirmation',
                    form.new_password_confirmation
                )
            }

            const response = await api.post('/my-profile', formData)

            const updatedUser = response.data.user

            setProfile(updatedUser)

            setForm({
                name: updatedUser.name || '',
                email: updatedUser.email || '',
                phone: updatedUser.phone || '',
                current_password: '',
                new_password: '',
                new_password_confirmation: '',
            })

            setSelectedPicture(null)
            setPreview(getPictureUrl(updatedUser.profile_picture))
            setEditing(false)

            setMessage(
                response.data.message ||
                'Your profile has been updated successfully!'
            )
        } catch (err) {
            const validationErrors = err.response?.data?.errors

            if (validationErrors) {
                setError(
                    Object.values(validationErrors).flat().join(' ')
                )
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
            <div className="pc-page">
                <LoadingState message="Loading your profile..." />
            </div>
        )
    }

    if (!profile) {
        return (
            <div className="pc-page">
                <AlertBanner variant="error">
                    {error || 'Your profile could not be found.'}
                </AlertBanner>
            </div>
        )
    }

    return (
        <div className="pc-page" style={{ maxWidth: '1040px' }}>
            <PageHeader
                eyebrow="Account"
                title="My Profile"
                subtitle="View and manage your personal account information."
                actions={
                    !editing && (
                        <button
                            type="button"
                            onClick={handleEdit}
                            className="pc-btn pc-btn-forest"
                        >
                            <EditIcon size={16} />
                            <span>Edit Profile</span>
                        </button>
                    )
                }
            />

            <AlertBanner variant="success" onClose={() => setMessage('')}>
                {message}
            </AlertBanner>

            <AlertBanner variant="error" onClose={() => setError('')}>
                {error}
            </AlertBanner>

            <div className="pc-profile-grid">
                {/* Summary Card */}
                <div className="pc-card" style={{ textAlign: 'center', height: 'fit-content' }}>
                    {preview ? (
                        <img
                            src={preview}
                            alt="Profile"
                            style={{
                                width: '112px',
                                height: '112px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '4px solid var(--pc-sage-soft)',
                                boxShadow: 'var(--pc-shadow-xs)',
                                marginBottom: '14px',
                            }}
                        />
                    ) : (
                        <div style={{
                            width: '112px',
                            height: '112px',
                            borderRadius: '50%',
                            background: 'var(--pc-sage-soft)',
                            border: '2px solid var(--pc-sage-border)',
                            color: 'var(--pc-forest)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 14px',
                        }}>
                            <UserIcon size={44} />
                        </div>
                    )}

                    <h2 style={{ margin: '0 0 4px', fontSize: '20px' }}>
                        {profile.name}
                    </h2>

                    <span className="pc-badge pc-badge--confirmed" style={{ marginTop: '6px' }}>
                        Customer Account
                    </span>

                    <div style={{
                        marginTop: '20px',
                        paddingTop: '16px',
                        borderTop: '1px solid var(--pc-border)',
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                        fontSize: '13.5px',
                    }}>
                        <div>
                            <span style={{ color: 'var(--pc-text-muted)', display: 'block', fontSize: '12px' }}>
                                Email
                            </span>
                            <strong style={{ overflowWrap: 'anywhere' }}>
                                {profile.email || 'Not provided'}
                            </strong>
                        </div>
                        <div>
                            <span style={{ color: 'var(--pc-text-muted)', display: 'block', fontSize: '12px' }}>
                                Phone
                            </span>
                            <strong>{profile.phone || 'Not provided'}</strong>
                        </div>
                    </div>
                </div>

                {/* Details / Edit Form */}
                <div className="pc-card">
                    {editing ? (
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                            <div>
                                <h3 style={{ margin: '0 0 4px', fontSize: '17px' }}>
                                    Personal Information
                                </h3>
                                <p style={{ margin: 0, fontSize: '13px', color: 'var(--pc-text-muted)' }}>
                                    Update your contact details and profile photo.
                                </p>
                            </div>

                            <div className="pc-form-group">
                                <label className="pc-label" htmlFor="cp-name">Full Name</label>
                                <input
                                    id="cp-name"
                                    className="pc-input"
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    maxLength={255}
                                />
                            </div>

                            <div className="pc-grid-2">
                                <div className="pc-form-group">
                                    <label className="pc-label" htmlFor="cp-email">Email Address</label>
                                    <input
                                        id="cp-email"
                                        className="pc-input"
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="pc-form-group">
                                    <label className="pc-label" htmlFor="cp-phone">Phone Number</label>
                                    <input
                                        id="cp-phone"
                                        className="pc-input"
                                        type="text"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="Enter your phone number"
                                        maxLength={30}
                                    />
                                </div>
                            </div>

                            <div className="pc-form-group">
                                <label className="pc-label" htmlFor="cp-pic">Profile Picture</label>
                                <input
                                    id="cp-pic"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handlePictureChange}
                                    style={{
                                        padding: '9px 12px',
                                        border: '1px solid var(--pc-border-strong)',
                                        borderRadius: 'var(--pc-radius-sm)',
                                        background: 'var(--pc-bg)',
                                    }}
                                />
                                <p className="pc-field-hint">
                                    JPG, PNG, or WEBP. Maximum size: 2 MB.
                                </p>
                            </div>

                            <hr style={{ border: 0, borderTop: '1px solid var(--pc-border)', margin: '4px 0' }} />

                            <div>
                                <h3 style={{ margin: '0 0 4px', fontSize: '17px' }}>
                                    Change Password
                                </h3>
                                <p style={{ margin: 0, fontSize: '13px', color: 'var(--pc-text-muted)' }}>
                                    Leave these fields empty if you do not want to change your password.
                                </p>
                            </div>

                            <div className="pc-form-group">
                                <label className="pc-label" htmlFor="cp-cur-pw">Current Password</label>
                                <input
                                    id="cp-cur-pw"
                                    className="pc-input"
                                    type="password"
                                    name="current_password"
                                    value={form.current_password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                />
                            </div>

                            <div className="pc-grid-2">
                                <div className="pc-form-group">
                                    <label className="pc-label" htmlFor="cp-new-pw">New Password</label>
                                    <input
                                        id="cp-new-pw"
                                        className="pc-input"
                                        type="password"
                                        name="new_password"
                                        value={form.new_password}
                                        onChange={handleChange}
                                        minLength={8}
                                        autoComplete="new-password"
                                    />
                                </div>

                                <div className="pc-form-group">
                                    <label className="pc-label" htmlFor="cp-conf-pw">Confirm New Password</label>
                                    <input
                                        id="cp-conf-pw"
                                        className="pc-input"
                                        type="password"
                                        name="new_password_confirmation"
                                        value={form.new_password_confirmation}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', paddingTop: '6px' }}>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="pc-btn pc-btn-forest"
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={saving}
                                    className="pc-btn pc-btn-secondary"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div>
                            <h3 style={{ margin: '0 0 16px', fontSize: '17px' }}>
                                Account Details
                            </h3>

                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <div style={{ padding: '14px 0', borderBottom: '1px solid var(--pc-border)' }}>
                                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--pc-text-muted)', display: 'block', marginBottom: '4px' }}>
                                        Full Name
                                    </span>
                                    <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--pc-text)' }}>
                                        {profile.name || 'Not provided'}
                                    </span>
                                </div>

                                <div style={{ padding: '14px 0', borderBottom: '1px solid var(--pc-border)' }}>
                                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--pc-text-muted)', display: 'block', marginBottom: '4px' }}>
                                        Email Address
                                    </span>
                                    <span style={{ fontSize: '15px', color: 'var(--pc-text)' }}>
                                        {profile.email || 'Not provided'}
                                    </span>
                                </div>

                                <div style={{ padding: '14px 0' }}>
                                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--pc-text-muted)', display: 'block', marginBottom: '4px' }}>
                                        Phone Number
                                    </span>
                                    <span style={{ fontSize: '15px', color: 'var(--pc-text)' }}>
                                        {profile.phone || 'Not provided'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .pc-profile-grid {
                    display: grid;
                    grid-template-columns: 300px minmax(0, 1fr);
                    gap: 20px;
                    align-items: start;
                }
                @media (max-width: 860px) {
                    .pc-profile-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    )
}

export default CustomerProfile
