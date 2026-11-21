import { useEffect, useState } from 'react'
import api from '../../api/axios'

function Inquiries() {
    const [inquiries, setInquiries] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [reply, setReply] = useState({})
    const [saving, setSaving] = useState(null)

    useEffect(() => {
        fetchInquiries()
    }, [])

    const fetchInquiries = async () => {
        try {
            setError('')
            const response = await api.get('/inquiries')
            setInquiries(response.data.inquiries || [])
        } catch (err) {
            console.error(err)
            setError('Failed to load inquiries.')
        } finally {
            setLoading(false)
        }
    }

    const handleReply = async (id) => {
        if (!reply[id]?.trim()) {
            alert('Please enter a reply first.')
            return
        }

        try {
            setSaving(id)

             await api.patch(`/inquiries/${id}/reply`, {
                 admin_reply: reply[id]
            })

            alert('Reply sent successfully!')

            setReply({
                ...reply,
                [id]: ''
            })

            await fetchInquiries()
        } catch (err) {
            console.error(err)
            alert(err.response?.data?.message || 'Failed to send reply.')
        } finally {
            setSaving(null)
        }
    }

    const getStatusStyle = (status) => {
        if (status === 'answered' || status === 'responded') {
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
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

            {/* Page Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '15px',
                marginBottom: '30px',
            }}>
                <div>
                    <h1 style={{
                        color: '#243447',
                        marginBottom: '8px',
                    }}>
                        💬 Inquiries Management
                    </h1>

                    <p style={{
                        color: '#64748b',
                        margin: 0,
                    }}>
                        View customer messages and respond to their inquiries.
                    </p>
                </div>

                <button
                    onClick={fetchInquiries}
                    style={{
                        background: '#3498db',
                        color: 'white',
                        padding: '11px 18px',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                    }}
                >
                    🔄 Refresh
                </button>
            </div>

            {/* Summary Cards */}
            {!loading && !error && (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '18px',
                    marginBottom: '25px',
                }}>
                    <div style={summaryCard}>
                        <p style={summaryLabel}>Total Inquiries</p>
                        <h2 style={summaryNumber}>{inquiries.length}</h2>
                    </div>

                    <div style={summaryCard}>
                        <p style={summaryLabel}>Pending</p>
                        <h2 style={{ ...summaryNumber, color: '#d97706' }}>
                            {inquiries.filter(i => i.status === 'pending').length}
                        </h2>
                    </div>

                    <div style={summaryCard}>
                        <p style={summaryLabel}>Answered</p>
                        <h2 style={{ ...summaryNumber, color: '#16a34a' }}>
                            {inquiries.filter(i =>
                                i.status === 'answered' || i.status === 'responded'
                            ).length}
                        </h2>
                    </div>
                </div>
            )}

            {/* Inquiry List */}
            <div style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
            }}>
                <h2 style={{
                    color: '#243447',
                    marginTop: 0,
                    marginBottom: '20px',
                }}>
                    📋 Customer Messages
                </h2>

                {loading ? (
                    <p style={{ color: '#64748b' }}>
                        Loading inquiries...
                    </p>
                ) : error ? (
                    <p style={{
                        color: '#b91c1c',
                        background: '#fee2e2',
                        padding: '12px',
                        borderRadius: '8px',
                    }}>
                        {error}
                    </p>
                ) : inquiries.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '40px 10px',
                        color: '#64748b',
                    }}>
                        <h3>📭 No Inquiries Found</h3>
                        <p>There are currently no customer inquiries.</p>
                    </div>
                ) : (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '20px',
                    }}>
                        {inquiries.map((inquiry) => (
                            <div
                                key={inquiry.id}
                                style={{
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '12px',
                                    padding: '22px',
                                }}
                            >

                                {/* Inquiry Header */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    gap: '12px',
                                    marginBottom: '18px',
                                }}>
                                    <div>
                                        <h3 style={{
                                            color: '#243447',
                                            margin: '0 0 6px',
                                        }}>
                                            {inquiry.subject}
                                        </h3>

                                        <span style={{
                                            color: '#64748b',
                                            fontSize: '13px',
                                        }}>
                                            Inquiry #{inquiry.id}
                                        </span>
                                    </div>

                                    <span style={{
                                        ...getStatusStyle(inquiry.status),
                                        padding: '7px 15px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        textTransform: 'capitalize',
                                    }}>
                                        {inquiry.status}
                                    </span>
                                </div>

                                {/* Customer Information */}
                                <div style={{
                                    background: '#f8fafc',
                                    padding: '14px',
                                    borderRadius: '8px',
                                    marginBottom: '18px',
                                }}>
                                    <p style={{
                                        margin: 0,
                                        color: '#334155',
                                        fontWeight: '600',
                                    }}>
                                        👤 {inquiry.user?.name || 'N/A'}
                                    </p>

                                    <p style={{
                                        margin: '5px 0 0',
                                        color: '#64748b',
                                        fontSize: '13px',
                                    }}>
                                        {inquiry.user?.email || 'No email available'}
                                    </p>
                                </div>

                                {/* Customer Message */}
                                <p style={sectionLabel}>
                                    Customer Message
                                </p>

                                <p style={{
                                    color: '#334155',
                                    lineHeight: '1.7',
                                    marginTop: '5px',
                                }}>
                                    {inquiry.message}
                                </p>

                                {/* Existing Admin Reply */}
                                <div style={{
                                    background: '#eff6ff',
                                    padding: '15px',
                                    borderRadius: '8px',
                                    marginTop: '18px',
                                    marginBottom: '18px',
                                }}>
                                    <p style={{
                                        color: '#1e40af',
                                        fontWeight: '700',
                                        marginTop: 0,
                                        marginBottom: '8px',
                                    }}>
                                        💬 Current Admin Reply
                                    </p>

                                    <p style={{
                                        color: inquiry.admin_reply
                                            ? '#334155'
                                            : '#94a3b8',
                                        margin: 0,
                                        lineHeight: '1.6',
                                    }}>
                                        {inquiry.admin_reply || 'No reply has been sent yet.'}
                                    </p>
                                </div>

                                {/* Reply Form */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontWeight: '600',
                                        color: '#243447',
                                        marginBottom: '8px',
                                    }}>
                                        Write a Reply
                                    </label>

                                    <textarea
                                        placeholder="Type your response to the customer..."
                                        value={reply[inquiry.id] || ''}
                                        onChange={(e) =>
                                            setReply({
                                                ...reply,
                                                [inquiry.id]: e.target.value
                                            })
                                        }
                                        rows="3"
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

                                    <button
                                        onClick={() => handleReply(inquiry.id)}
                                        disabled={saving === inquiry.id}
                                        style={{
                                            background: saving === inquiry.id
                                                ? '#94a3b8'
                                                : '#3498db',
                                            color: 'white',
                                            padding: '11px 20px',
                                            marginTop: '12px',
                                            border: 'none',
                                            borderRadius: '8px',
                                            fontWeight: '600',
                                            cursor: saving === inquiry.id
                                                ? 'not-allowed'
                                                : 'pointer',
                                        }}
                                    >
                                        {saving === inquiry.id
                                            ? 'Sending...'
                                            : '📨 Send Reply'}
                                    </button>
                                </div>

                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    )
}

const summaryCard = {
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
}

const summaryLabel = {
    color: '#64748b',
    margin: 0,
    fontSize: '14px',
}

const summaryNumber = {
    color: '#243447',
    fontSize: '28px',
    margin: '10px 0 0',
}

const sectionLabel = {
    color: '#64748b',
    fontSize: '13px',
    fontWeight: '700',
    marginBottom: '5px',
}

export default Inquiries