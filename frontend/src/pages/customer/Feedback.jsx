import { useEffect, useState } from 'react'
import api from '../../api/axios'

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

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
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
    }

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

    return (
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ color: '#243447' }}>⭐ Customer Feedback</h1>
                <p style={{ color: '#64748b' }}>
                    Share your experience with PawCare.
                </p>
            </div>

            <div style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                marginBottom: '30px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)'
            }}>
                <h2>📝 Submit Feedback</h2>

                <form onSubmit={handleSubmit}>
                    <label>Select Completed Appointment</label>

                    <select
                        value={appointmentId}
                        onChange={(e) => setAppointmentId(e.target.value)}
                        required
                        style={inputStyle}
                    >
                        <option value="">Choose an appointment</option>

                        {appointments.map(appointment => (
                            <option key={appointment.id} value={appointment.id}>
                                Appointment #{appointment.id} - {appointment.pet?.name} - {appointment.service?.name}
                            </option>
                        ))}
                    </select>

                    <label>Rating</label>

                    <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        style={inputStyle}
                    >
                        <option value={5}>⭐⭐⭐⭐⭐ - Excellent</option>
                        <option value={4}>⭐⭐⭐⭐ - Very Good</option>
                        <option value={3}>⭐⭐⭐ - Good</option>
                        <option value={2}>⭐⭐ - Fair</option>
                        <option value={1}>⭐ - Poor</option>
                    </select>

                    <label>Comment</label>

                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Tell us about your grooming experience..."
                        rows="4"
                        style={inputStyle}
                    />

                    <button
                        type="submit"
                        disabled={submitting}
                        style={{
                            background: '#3498db',
                            color: 'white',
                            padding: '12px 25px',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600'
                        }}
                    >
                        {submitting ? 'Submitting...' : '📨 Submit Feedback'}
                    </button>
                </form>

                {success && <p style={{ color: 'green' }}>✅ {success}</p>}
                {error && <p style={{ color: 'red' }}>⚠️ {error}</p>}
            </div>

            <div style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)'
            }}>
                <h2>📋 My Feedback</h2>

                {loading ? (
                    <p>Loading feedback...</p>
                ) : feedback.length === 0 ? (
                    <p>You haven't submitted feedback yet.</p>
                ) : (
                    feedback.map(item => (
                        <div key={item.id} style={{
                            border: '1px solid #e2e8f0',
                            borderRadius: '10px',
                            padding: '18px',
                            marginBottom: '15px'
                        }}>
                            <h3>Appointment #{item.appointment_id}</h3>
                            <p>Rating: {'⭐'.repeat(item.rating)}</p>
                            <p>{item.comment || 'No comment provided.'}</p>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

const inputStyle = {
    display: 'block',
    width: '100%',
    padding: '12px',
    marginTop: '8px',
    marginBottom: '18px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    boxSizing: 'border-box'
}

export default Feedback