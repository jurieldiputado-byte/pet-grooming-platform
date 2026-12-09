
import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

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

function GroomerProfile() {
    const { updateUser } = useAuth()

    const [profile, setProfile] = useState(null)

    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        specialization: '',
        bio: '',
    })

    const [selectedPhoto, setSelectedPhoto] = useState(null)
    const [previewUrl, setPreviewUrl] = useState('')

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [editing, setEditing] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    useEffect(() => {
        fetchProfile()
    }, [])

    // Clean up temporary image previews.
    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl)
            }
        }
    }, [previewUrl])

    const fetchProfile = async () => {
        try {
            const response = await api.get('/my-groomer-profile')
            const groomer = response.data.groomer

            setProfile(groomer)

            setForm({
                name: groomer.user?.name || '',
                email: groomer.user?.email || '',
                phone: groomer.phone || '',
                specialization: groomer.specialization || '',
                bio: groomer.bio || '',
            })

            setPreviewUrl(
                getPictureUrl(groomer.user?.profile_picture)
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load your profile.'
            )
        } finally {
            setLoading(false)
        }
    }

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
            setError('The profile photo must not exceed 2 MB.')
            e.target.value = ''
            return
        }

        setSelectedPhoto(file)
        setPreviewUrl(URL.createObjectURL(file))
    }

    const handleEdit = () => {
        setMessage('')
        setError('')
        setSelectedPhoto(null)

        setPreviewUrl(
            getPictureUrl(profile.user?.profile_picture)
        )

        setEditing(true)
    }

    const handleCancel = () => {
        setForm({
            name: profile.user?.name || '',
            email: profile.user?.email || '',
            phone: profile.phone || '',
            specialization: profile.specialization || '',
            bio: profile.bio || '',
        })

        setSelectedPhoto(null)

        setPreviewUrl(
            getPictureUrl(profile.user?.profile_picture)
        )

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

            formData.append('_method', 'PUT')
            formData.append('name', form.name)
            formData.append('email', form.email)
            formData.append('phone', form.phone)
            formData.append('specialization', form.specialization)
            formData.append('bio', form.bio)

            if (selectedPhoto) {
                formData.append('profile_picture', selectedPhoto)
            }

            // POST with _method=PUT allows Laravel to process the uploaded file.
            const response = await api.post(
                '/my-groomer-profile',
                formData
            )

            const updatedGroomer = response.data.groomer

            setProfile(updatedGroomer)

            setForm({
                name: updatedGroomer.user?.name || '',
                email: updatedGroomer.user?.email || '',
                phone: updatedGroomer.phone || '',
                specialization: updatedGroomer.specialization || '',
                bio: updatedGroomer.bio || '',
            })

            setSelectedPhoto(null)

            setPreviewUrl(
                getPictureUrl(updatedGroomer.user?.profile_picture)
            )

            // Update the logged-in user's information in AuthContext.
            if (updateUser && updatedGroomer.user) {
                updateUser(updatedGroomer.user)
            }

            setEditing(false)

            setMessage(
                response.data.message ||
                'Profile updated successfully!'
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

    const fieldStyle = {
        width: '100%',
        padding: '11px 12px',
        border: '1px solid #cbd5e1',
        borderRadius: '7px',
        fontSize: '14px',
        boxSizing: 'border-box',
        marginTop: '7px',
    }

    const labelStyle = {
        display: 'block',
        fontWeight: '600',
        color: '#334155',
        marginBottom: '18px',
    }

    const infoStyle = {
        padding: '12px 0',
        borderBottom: '1px solid #eee',
    }

    const photoStyle = {
        width: '110px',
        height: '110px',
        borderRadius: '50%',
        objectFit: 'cover',
        border: '4px solid #e2e8f0',
        background: '#3498db',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 15px',
    }

    if (loading) {
        return <p>Loading profile...</p>
    }

    if (!profile) {
        return (
            <div style={{ color: '#c0392b', padding: '20px' }}>
                {error || 'Your groomer profile could not be found.'}
            </div>
        )
    }

    return (
        <div style={{ padding: '20px' }}>
            <div style={{
                textAlign: 'center',
                marginBottom: '30px',
            }}>
                <h1 style={{ marginBottom: '8px' }}>My Profile</h1>

                <p style={{ color: '#64748b', margin: 0 }}>
                    View and manage your personal and professional information.
                </p>
            </div>

            <div style={{
                background: '#fff',
                padding: '35px',
                borderRadius: '14px',
                maxWidth: '750px',
                width: '100%',
                margin: '0 auto',
                boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
                border: '1px solid #e2e8f0',
                boxSizing: 'border-box',
            }}>
                <div style={{
                    textAlign: 'center',
                    marginBottom: '25px',
                }}>
                    {previewUrl ? (
                        <img
                            src={previewUrl}
                            alt="Groomer profile"
                            style={photoStyle}
                        />
                    ) : (
                        <div style={{
                            ...photoStyle,
                            color: 'white',
                            fontSize: '42px',
                        }}>
                            👤
                        </div>
                    )}

                    <h2 style={{ margin: '0 0 5px' }}>
                        {profile.user?.name || 'Groomer'}
                    </h2>

                    <p style={{ color: '#777', margin: 0 }}>
                        Groomer
                    </p>
                </div>

                {message && (
                    <div style={{
                        background: '#dcfce7',
                        color: '#166534',
                        padding: '12px',
                        borderRadius: '7px',
                        marginBottom: '18px',
                    }}>
                        {message}
                    </div>
                )}

                {error && (
                    <div style={{
                        background: '#fee2e2',
                        color: '#991b1b',
                        padding: '12px',
                        borderRadius: '7px',
                        marginBottom: '18px',
                    }}>
                        {error}
                    </div>
                )}

                {editing ? (
                    <form onSubmit={handleSubmit}>
                        <div style={labelStyle}>
                            <label htmlFor="profile_picture">
                                Profile Photo
                            </label>

                            <input
                                id="profile_picture"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handlePhotoChange}
                                style={{
                                    ...fieldStyle,
                                    background: '#f8fafc',
                                }}
                            />

                            <small style={{
                                display: 'block',
                                color: '#64748b',
                                marginTop: '6px',
                                fontWeight: 'normal',
                            }}>
                                JPG, PNG, or WEBP. Maximum size: 2 MB.
                            </small>

                            {selectedPhoto && (
                                <p style={{
                                    color: '#2563eb',
                                    fontSize: '13px',
                                    marginTop: '8px',
                                    fontWeight: 'normal',
                                }}>
                                    Selected: {selectedPhoto.name}
                                </p>
                            )}
                        </div>

                        <label style={labelStyle}>
                            Full Name
                            <input
                                style={fieldStyle}
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                maxLength={255}
                            />
                        </label>

                        <label style={labelStyle}>
                            Email Address
                            <input
                                style={fieldStyle}
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label style={labelStyle}>
                            Phone Number
                            <input
                                style={fieldStyle}
                                type="text"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="Enter your phone number"
                                maxLength={30}
                            />
                        </label>

                        <label style={labelStyle}>
                            Specialization
                            <input
                                style={fieldStyle}
                                type="text"
                                name="specialization"
                                value={form.specialization}
                                onChange={handleChange}
                                placeholder="Example: Dog grooming, Cat grooming"
                                maxLength={255}
                            />
                        </label>

                        <label style={labelStyle}>
                            Biography
                            <textarea
                                style={{
                                    ...fieldStyle,
                                    minHeight: '110px',
                                    resize: 'vertical',
                                }}
                                name="bio"
                                value={form.bio}
                                onChange={handleChange}
                                placeholder="Write something about yourself..."
                            />
                        </label>

                        <div style={{
                            display: 'flex',
                            gap: '10px',
                            flexWrap: 'wrap',
                        }}>
                            <button
                                type="submit"
                                disabled={saving}
                                style={{
                                    background: '#2563eb',
                                    color: 'white',
                                    padding: '12px 22px',
                                    border: 'none',
                                    borderRadius: '7px',
                                    cursor: saving ? 'not-allowed' : 'pointer',
                                    fontWeight: 'bold',
                                }}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>

                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={saving}
                                style={{
                                    background: '#e2e8f0',
                                    color: '#334155',
                                    padding: '12px 22px',
                                    border: 'none',
                                    borderRadius: '7px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        <div style={infoStyle}>
                            <strong>Email Address</strong>
                            <p>{profile.user?.email || 'Not provided'}</p>
                        </div>

                        <div style={infoStyle}>
                            <strong>Phone Number</strong>
                            <p>{profile.phone || 'Not provided'}</p>
                        </div>

                        <div style={infoStyle}>
                            <strong>Specialization</strong>
                            <p>{profile.specialization || 'Not specified'}</p>
                        </div>

                        <div style={infoStyle}>
                            <strong>Biography</strong>
                            <p style={{ whiteSpace: 'pre-wrap' }}>
                                {profile.bio || 'No biography available.'}
                            </p>
                        </div>

                        <div style={infoStyle}>
                            <strong>Availability</strong>
                            <p style={{
                                color: profile.is_available ? '#27ae60' : '#e74c3c',
                                fontWeight: 'bold',
                            }}>
                                {profile.is_available ? 'Available' : 'Unavailable'}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleEdit}
                            style={{
                                background: '#2563eb',
                                color: 'white',
                                padding: '12px 22px',
                                border: 'none',
                                borderRadius: '7px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                marginTop: '25px',
                            }}
                        >
                            Edit Profile
                        </button>
                    </>
                )}
            </div>
        </div>
    )
}

export default GroomerProfile
