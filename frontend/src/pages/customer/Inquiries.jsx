
import { useCallback, useEffect, useState } from 'react'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import EmptyState from '../../components/EmptyState'
import { MessageIcon } from '../../components/Icons'

const inquirySubjects = [
    'Appointment Cancellation',
    'Appointment Rescheduling',
    'Appointment Status Follow-up',
    'Groomer Request',
    'Pet Special Needs',
    'Grooming Service Question',
    'Grooming Schedule Inquiry',
    'Technical Problem / Bug Report',
    'Payment Concern',
    'Other Concern',
]

function Inquiries() {
    const [inquiries, setInquiries] = useState([])
    const [subject, setSubject] = useState('')
    const [customSubject, setCustomSubject] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const fetchInquiries = useCallback(async () => {
        try {
            const response = await api.get('/inquiries')
            setInquiries(response.data.inquiries || [])
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load inquiries.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchInquiries()
    }, [fetchInquiries])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        const finalSubject = subject === 'Other Concern'
            ? customSubject.trim()
            : subject

        if (!subject) {
            setError('Please select an inquiry subject.')
            return
        }

        if (subject === 'Other Concern' && !finalSubject) {
            setError('Please specify your inquiry subject.')
            return
        }

        if (!message.trim()) {
            setError('Please enter your message.')
            return
        }

        setSubmitting(true)

        try {
            await api.post('/inquiries', {
                subject: finalSubject,
                message: message.trim(),
            })

            setSubject('')
            setCustomSubject('')
            setMessage('')
            setSuccess('Your inquiry was submitted successfully!')

            await fetchInquiries()
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit inquiry.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="pc-page" style={{ maxWidth: '1100px' }}>
            <PageHeader
                eyebrow="Support"
                title="Customer Inquiries"
                subtitle="Send questions or concerns to the PawCare admin."
            />

            {/* Inquiry Form */}
            <section className="pc-card">
                <div className="pc-card-header">
                    <div>
                        <h2 className="pc-card-title">Send an Inquiry</h2>
                        <p className="pc-card-subtitle">
                            Select the subject that best describes your concern.
                            This helps the admin understand and organize your inquiry.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                    }}
                >
                    <div className="pc-form-group">
                        <label className="pc-label" htmlFor="inq-subject">
                            Subject <span style={{ color: '#dc2626' }}>*</span>
                        </label>

                        <select
                            id="inq-subject"
                            className="pc-input"
                            value={subject}
                            onChange={(e) => {
                                setSubject(e.target.value)
                                setCustomSubject('')
                            }}
                            required
                        >
                            <option value="">Select your inquiry subject</option>
                            {inquirySubjects.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    {subject === 'Other Concern' && (
                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="inq-custom-subject">
                                Specify Your Subject
                                <span style={{ color: '#dc2626' }}> *</span>
                            </label>

                            <input
                                id="inq-custom-subject"
                                className="pc-input"
                                type="text"
                                value={customSubject}
                                onChange={(e) => setCustomSubject(e.target.value)}
                                placeholder="Enter a clear subject for your concern"
                                maxLength={255}
                                required
                            />
                        </div>
                    )}

                    <div className="pc-form-group">
                        <label className="pc-label" htmlFor="inq-message">
                            Message <span style={{ color: '#dc2626' }}>*</span>
                        </label>

                        <textarea
                            id="inq-message"
                            className="pc-textarea"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Explain your question or concern clearly..."
                            required
                            minLength={5}
                            rows={5}
                            style={{ resize: 'vertical' }}
                        />
                        <small style={{ color: 'var(--pc-text-muted)' }}>
                            Please provide enough details so the admin can assist you.
                        </small>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="pc-btn pc-btn-forest"
                        >
                            <MessageIcon size={16} />
                            <span>
                                {submitting ? 'Sending...' : 'Send Inquiry'}
                            </span>
                        </button>
                    </div>
                </form>

                {success && (
                    <div style={{ marginTop: '16px' }}>
                        <AlertBanner
                            variant="success"
                            onClose={() => setSuccess('')}
                        >
                            {success}
                        </AlertBanner>
                    </div>
                )}

                {error && (
                    <div style={{ marginTop: '16px' }}>
                        <AlertBanner
                            variant="error"
                            onClose={() => setError('')}
                        >
                            {error}
                        </AlertBanner>
                    </div>
                )}
            </section>

            {/* My Inquiries */}
            <section className="pc-card">
                <div className="pc-card-header">
                    <div>
                        <h2 className="pc-card-title">My Inquiries</h2>
                        <p className="pc-card-subtitle">
                            Track responses from the PawCare admin team.
                        </p>
                    </div>
                </div>

                {loading ? (
                    <LoadingState message="Loading inquiries..." />
                ) : inquiries.length === 0 ? (
                    <EmptyState
                        icon={<MessageIcon size={24} />}
                        title="No Inquiries Yet"
                        description="You haven't submitted any inquiries yet."
                    />
                ) : (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                    }}>
                        {inquiries.map((inquiry) => (
                            <article
                                key={inquiry.id}
                                style={{
                                    border: '1px solid var(--pc-border)',
                                    borderRadius: 'var(--pc-radius-md)',
                                    padding: '18px 20px',
                                    background: 'var(--pc-bg)',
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
                                        margin: 0,
                                        fontSize: '16.5px',
                                        color: 'var(--pc-text)',
                                    }}>
                                        {inquiry.subject}
                                    </h3>

                                    <StatusBadge status={inquiry.status} />
                                </div>

                                <div style={{ marginBottom: '14px' }}>
                                    <span style={{
                                        display: 'block',
                                        color: 'var(--pc-text-muted)',
                                        fontSize: '11.5px',
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.04em',
                                        marginBottom: '4px',
                                    }}>
                                        Your Message
                                    </span>

                                    <p style={{
                                        color: 'var(--pc-text-secondary)',
                                        lineHeight: 1.6,
                                        margin: 0,
                                        fontSize: '14px',
                                        overflowWrap: 'anywhere',
                                    }}>
                                        {inquiry.message}
                                    </p>
                                </div>

                                <div style={{
                                    background: inquiry.admin_reply
                                        ? 'var(--pc-sage-soft)'
                                        : 'var(--pc-cream)',
                                    border: `1px solid ${
                                        inquiry.admin_reply
                                            ? 'var(--pc-sage-border)'
                                            : 'var(--pc-border)'
                                    }`,
                                    padding: '14px 16px',
                                    borderRadius: 'var(--pc-radius-sm)',
                                }}>
                                    <strong style={{
                                        display: 'block',
                                        color: inquiry.admin_reply
                                            ? 'var(--pc-forest)'
                                            : 'var(--pc-text)',
                                        fontSize: '13px',
                                        marginBottom: '6px',
                                    }}>
                                        Admin Reply
                                    </strong>

                                    <p style={{
                                        color: inquiry.admin_reply
                                            ? 'var(--pc-text)'
                                            : 'var(--pc-text-muted)',
                                        margin: 0,
                                        lineHeight: 1.55,
                                        fontSize: '13.5px',
                                        overflowWrap: 'anywhere',
                                    }}>
                                        {inquiry.admin_reply ||
                                            'No reply yet. Please wait for the admin to respond.'}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}

export default Inquiries
