import { useEffect, useState } from 'react'
import api from '../../api/axios'

function Inquiries() {
    const [inquiries, setInquiries] = useState([])
    const [subject, setSubject] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const fetchInquiries = async () => {
        try {
            const response = await api.get('/inquiries')
            setInquiries(response.data.inquiries || [])
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load inquiries.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchInquiries()
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')
        setSubmitting(true)

        try {
            await api.post('/inquiries', { subject, message })
            setSubject('')
            setMessage('')
            setSuccess('Your inquiry was submitted successfully!')
            await fetchInquiries()
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit inquiry.')
        } finally {
            setSubmitting(false)
        }
    }

    const getStatusStyle = (status) => {
        if (status === 'answered') {
            return {
                background: '#dcfce7',
                color: '#15803d',
            }
        }

        return {
            background: '#fef3c7',
            color: '#b45309',
        }
    }

    return (
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

            {/* Page Header */}
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ color: '#243447', marginBottom: '8px' }}>
                    💬 Customer Inquiries
                </h1>
                <p style={{ color: '#64748b', margin: 0 }}>
                    Send questions or concerns to the PawCare admin.
                </p>
            </div>

            {/* Inquiry Form */}
            <div style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                marginBottom: '30px',
            }}>
                <h2 style={{ color: '#243447', marginTop: 0 }}>
                    ✉️ Send an Inquiry
                </h2>

                <form onSubmit={handleSubmit}>

                    <div style={{ marginBottom: '18px' }}>
                        <label style={{
                            display: 'block',
                            fontWeight: '600',
                            marginBottom: '8px',
                        }}>
                            Subject
                        </label>

                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="Enter your inquiry subject"
                            required
                            maxLength={255}
                            style={{
                                width: '100%',
                                padding: '12px',
                                border: '1px solid #cbd5e1',
                                borderRadius: '8px',
                                boxSizing: 'border-box',
                                fontSize: '14px',
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            fontWeight: '600',
                            marginBottom: '8px',
                        }}>
                            Message
                        </label>

                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Write your question or concern here..."
                            required
                            rows="5"
                            style={{
                                width: '100%',
                                padding: '12px',
                                border: '1px solid #cbd5e1',
                                borderRadius: '8px',
                                boxSizing: 'border-box',
                                fontSize: '14px',
                                resize: 'vertical',
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        style={{
                            background: submitting ? '#94a3b8' : '#3498db',
                            color: 'white',
                            padding: '12px 25px',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: '600',
                            cursor: submitting ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {submitting ? 'Sending...' : '📨 Send Inquiry'}
                    </button>

                </form>

                {success && (
                    <p style={{
                        color: '#15803d',
                        background: '#dcfce7',
                        padding: '12px',
                        borderRadius: '8px',
                        marginTop: '15px',
                    }}>
                        ✅ {success}
                    </p>
                )}

                {error && (
                    <p style={{
                        color: '#b91c1c',
                        background: '#fee2e2',
                        padding: '12px',
                        borderRadius: '8px',
                        marginTop: '15px',
                    }}>
                        ⚠️ {error}
                    </p>
                )}
            </div>

            {/* My Inquiries */}
            <div style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
            }}>
                <h2 style={{ color: '#243447', marginTop: 0 }}>
                    📋 My Inquiries
                </h2>

                {loading ? (
                    <p style={{ color: '#64748b' }}>Loading inquiries...</p>
                ) : inquiries.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '40px 10px',
                        color: '#64748b',
                    }}>
                        <h3>📭 No Inquiries Yet</h3>
                        <p>You haven't submitted any inquiries yet.</p>
                    </div>
                ) : (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '18px',
                    }}>
                        {inquiries.map((inquiry) => (
                            <div
                                key={inquiry.id}
                                style={{
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '10px',
                                    padding: '20px',
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    gap: '10px',
                                    marginBottom: '12px',
                                }}>
                                    <h3 style={{
                                        color: '#243447',
                                        margin: 0,
                                    }}>
                                        {inquiry.subject}
                                    </h3>

                                    <span style={{
                                        ...getStatusStyle(inquiry.status),
                                        padding: '6px 14px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        textTransform: 'capitalize',
                                    }}>
                                        {inquiry.status}
                                    </span>
                                </div>

                                <p style={{
                                    color: '#64748b',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                }}>
                                    Your Message
                                </p>

                                <p style={{
                                    color: '#334155',
                                    lineHeight: '1.6',
                                    marginTop: '5px',
                                }}>
                                    {inquiry.message}
                                </p>

                                <div style={{
                                    background: '#f1f5f9',
                                    padding: '15px',
                                    borderRadius: '8px',
                                    marginTop: '15px',
                                }}>
                                    <p style={{
                                        color: '#243447',
                                        fontWeight: '700',
                                        marginTop: 0,
                                        marginBottom: '8px',
                                    }}>
                                        💬 Admin Reply
                                    </p>

                                    <p style={{
                                        color: inquiry.admin_reply
                                            ? '#334155'
                                            : '#94a3b8',
                                        margin: 0,
                                        lineHeight: '1.6',
                                    }}>
                                        {inquiry.admin_reply || 'No reply yet. Please wait for the admin to respond.'}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    )
}

export default Inquiries