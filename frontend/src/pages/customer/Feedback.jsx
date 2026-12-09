import { useCallback, useEffect, useState } from 'react'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import EmptyState from '../../components/EmptyState'
import { StarIcon } from '../../components/Icons'

const RATING_LABELS = {
    5: 'Excellent',
    4: 'Very Good',
    3: 'Good',
    2: 'Fair',
    1: 'Poor',
}

function Feedback() {
    const [feedback, setFeedback] = useState([])
    const [appointments, setAppointments] = useState([])
    const [appointmentId, setAppointmentId] = useState('')
    const [rating, setRating] = useState(5)
    const [comment, setComment] = useState('')
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const fetchData = useCallback(async () => {
        try {
            const [feedbackResponse, appointmentResponse] = await Promise.all([
                api.get('/feedback'),
                api.get('/appointments')
            ])

            setFeedback(feedbackResponse.data.feedback || [])

            const completed = (appointmentResponse.data.appointments || [])
                .filter(appointment => appointment.status === 'completed')

            setAppointments(completed)
        } catch (err) {
            console.error(err)
            setError('Failed to load feedback or appointments.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        let active = true

        const loadInitial = async () => {
            try {
                const [feedbackResponse, appointmentResponse] = await Promise.all([
                    api.get('/feedback'),
                    api.get('/appointments')
                ])

                if (!active) return
                setFeedback(feedbackResponse.data.feedback || [])

                const completed = (appointmentResponse.data.appointments || [])
                    .filter(appointment => appointment.status === 'completed')

                setAppointments(completed)
            } catch (err) {
                if (!active) return
                console.error(err)
                setError('Failed to load feedback or appointments.')
            } finally {
                if (active) setLoading(false)
            }
        }

        loadInitial()

        return () => {
            active = false
        }
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (!appointmentId) {
            setError('Please select a completed appointment.')
            return
        }

        try {
            setSubmitting(true)

            await api.post('/feedback', {
                appointment_id: Number(appointmentId),
                rating,
                comment
            })

            setSuccess('Your feedback was submitted successfully!')
            setAppointmentId('')
            setRating(5)
            setComment('')

            await fetchData()
        } catch (err) {
            console.error(err)
            setError(err.response?.data?.message || 'Failed to submit feedback.')
        } finally {
            setSubmitting(false)
        }
    }

    const renderStars = (score) => (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: 'var(--pc-sand)' }}>
            {[1, 2, 3, 4, 5].map((value) => (
                <StarIcon
                    key={value}
                    size={16}
                    style={{
                        fill: value <= Number(score) ? 'var(--pc-sand)' : 'none',
                        color: value <= Number(score) ? 'var(--pc-sand)' : 'var(--pc-border-strong)',
                    }}
                />
            ))}
        </div>
    )

    return (
        <div className="pc-page" style={{ maxWidth: '1100px' }}>
            <PageHeader
                eyebrow="Reviews"
                title="Customer Feedback"
                subtitle="Share your experience with PawCare."
            />

            <section className="pc-card">
                <div className="pc-card-header">
                    <div>
                        <h2 className="pc-card-title">Submit Feedback</h2>
                        <p className="pc-card-subtitle">
                            Rate a completed grooming appointment to help us keep improving.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="pc-form-group">
                        <label className="pc-label" htmlFor="fb-appt">Select Completed Appointment</label>
                        <select
                            id="fb-appt"
                            className="pc-select"
                            value={appointmentId}
                            onChange={(e) => setAppointmentId(e.target.value)}
                            required
                        >
                            <option value="">Choose an appointment</option>

                            {appointments.map(appointment => (
                                <option key={appointment.id} value={appointment.id}>
                                    Appointment #{appointment.id} - {appointment.pet?.name} - {appointment.service?.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="pc-form-group">
                        <label className="pc-label" htmlFor="fb-rating">Rating</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                                {[1, 2, 3, 4, 5].map((value) => {
                                    const active = value <= rating
                                    return (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setRating(value)}
                                            aria-label={`Rate ${value} out of 5`}
                                            style={{
                                                width: '38px',
                                                height: '38px',
                                                borderRadius: 'var(--pc-radius-sm)',
                                                border: `1px solid ${active ? 'var(--pc-sand)' : 'var(--pc-border)'}`,
                                                background: active ? 'var(--pc-sand-soft)' : 'var(--pc-surface)',
                                                color: active ? 'var(--pc-sand)' : 'var(--pc-text-muted)',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <StarIcon
                                                size={18}
                                                style={{ fill: active ? 'var(--pc-sand)' : 'none' }}
                                            />
                                        </button>
                                    )
                                })}
                            </div>

                            <select
                                id="fb-rating"
                                className="pc-select"
                                value={rating}
                                onChange={(e) => setRating(Number(e.target.value))}
                                style={{ minWidth: '175px' }}
                            >
                                <option value={5}>5 Stars - Excellent</option>
                                <option value={4}>4 Stars - Very Good</option>
                                <option value={3}>3 Stars - Good</option>
                                <option value={2}>2 Stars - Fair</option>
                                <option value={1}>1 Star - Poor</option>
                            </select>
                        </div>
                    </div>

                    <div className="pc-form-group">
                        <label className="pc-label" htmlFor="fb-comment">Comment</label>
                        <textarea
                            id="fb-comment"
                            className="pc-textarea"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Tell us about your grooming experience..."
                            rows="4"
                        />
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="pc-btn pc-btn-forest"
                        >
                            <StarIcon size={16} />
                            <span>{submitting ? 'Submitting...' : 'Submit Feedback'}</span>
                        </button>
                    </div>
                </form>

                {success && (
                    <div style={{ marginTop: '16px' }}>
                        <AlertBanner variant="success" onClose={() => setSuccess('')}>
                            {success}
                        </AlertBanner>
                    </div>
                )}

                {error && (
                    <div style={{ marginTop: '16px' }}>
                        <AlertBanner variant="error" onClose={() => setError('')}>
                            {error}
                        </AlertBanner>
                    </div>
                )}
            </section>

            <section className="pc-card">
                <div className="pc-card-header">
                    <div>
                        <h2 className="pc-card-title">My Feedback</h2>
                        <p className="pc-card-subtitle">
                            Your previously submitted ratings and comments.
                        </p>
                    </div>
                </div>

                {loading ? (
                    <LoadingState message="Loading feedback..." />
                ) : feedback.length === 0 ? (
                    <EmptyState
                        icon={<StarIcon size={24} />}
                        title="No Feedback Yet"
                        description="You haven't submitted feedback yet."
                    />
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {feedback.map(item => (
                            <article
                                key={item.id}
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
                                    marginBottom: '10px',
                                }}>
                                    <h3 style={{ margin: 0, fontSize: '16px' }}>
                                        Appointment #{item.appointment_id}
                                    </h3>

                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                        {renderStars(item.rating)}
                                        <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--pc-text-secondary)' }}>
                                            {RATING_LABELS[Number(item.rating)] || `${item.rating}/5`}
                                        </span>
                                    </div>
                                </div>

                                <p style={{
                                    margin: 0,
                                    color: item.comment ? 'var(--pc-text-secondary)' : 'var(--pc-text-muted)',
                                    fontSize: '14px',
                                    lineHeight: 1.55,
                                    overflowWrap: 'anywhere',
                                }}>
                                    {item.comment || 'No comment provided.'}
                                </p>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}

export default Feedback
