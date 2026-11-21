import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

function GroomerProfile() {
    const { user } = useAuth()

    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        try {
            const response = await api.get('/groomers')

            const groomers = response.data.groomers || []

            const myProfile = groomers.find(
                groomer => Number(groomer.user_id) === Number(user?.id)
            )

            if (myProfile) {
                setProfile(myProfile)
            } else {
                setError('Your groomer profile was not found.')
            }
        } catch (err) {
            setError('Unable to load your profile.')
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return <p>Loading profile...</p>
    }

    return (
        <div>
    <div style={{
        textAlign: 'center',
        marginBottom: '30px',
    }}>
        <h1 style={{ marginBottom: '8px' }}>My Profile</h1>

        <p style={{ color: '#64748b', margin: 0 }}>
            View your personal and professional information.
        </p>
    </div>

            {error && (
                <p style={{
                    color: '#c0392b',
                    background: '#fdecea',
                    padding: '12px',
                    borderRadius: '6px',
                }}>
                    {error}
                </p>
            )}

            {profile && (
    <div style={{
        background: '#ffffff',
        padding: '35px',
        borderRadius: '14px',
        maxWidth: '750px',
        width: '100%',
        margin: '0 auto',
        boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
        border: '1px solid #e2e8f0',
    }}>
                    <div style={{
                        textAlign: 'center',
                        marginBottom: '25px',
                    }}>
                        <div style={{
                            width: '85px',
                            height: '85px',
                            background: '#3498db',
                            color: 'white',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '35px',
                            margin: '0 auto 15px',
                        }}>
                            👤
                        </div>

                        <h2 style={{ margin: '0 0 5px' }}>
                            {profile.user?.name || user?.name || 'Groomer'}
                        </h2>

                        <p style={{ color: '#777', margin: 0 }}>
                            Groomer
                        </p>
                    </div>

                    <hr style={{
                        border: 'none',
                        borderTop: '1px solid #eee',
                        marginBottom: '20px',
                    }} />

                    <div style={infoStyle}>
                        <strong>Email Address</strong>
                        <p>{profile.user?.email || user?.email || 'N/A'}</p>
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
                        <p>{profile.bio || 'No biography available.'}</p>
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

                    <p style={{
                        color: '#888',
                        fontSize: '13px',
                        marginTop: '20px',
                    }}>
                        Contact the administrator if you need to update your profile information.
                    </p>
                </div>
            )}
        </div>
    )
}

const infoStyle = {
    padding: '12px 0',
    borderBottom: '1px solid #eee',
}

export default GroomerProfile