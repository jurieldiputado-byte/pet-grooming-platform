import { useEffect, useState } from 'react'
import api from '../../api/axios'

function Feedback() {
    const [feedback, setFeedback] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchFeedback()
    }, [])

    const fetchFeedback = async () => {
        try {
            const response = await api.get('/feedback')
            setFeedback(response.data.feedback || [])
        } catch (err) {
            console.error(err)
            setError('Failed to load feedback.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ padding: '25px' }}>
            <h1>Feedback Management</h1>
            <p>View customer ratings and comments about grooming services.</p>

            {loading ? (
                <p>Loading feedback...</p>
            ) : error ? (
                <p>{error}</p>
            ) : (
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    backgroundColor: 'white'
                }}>
                    <thead>
                        <tr>
                            <th style={cellStyle}>ID</th>
                            <th style={cellStyle}>Customer</th>
                            <th style={cellStyle}>Appointment ID</th>
                            <th style={cellStyle}>Rating</th>
                            <th style={cellStyle}>Comment</th>
                            <th style={cellStyle}>Date</th>
                        </tr>
                    </thead>

                    <tbody>
                        {feedback.length > 0 ? (
                            feedback.map((item) => (
                                <tr key={item.id}>
                                    <td style={cellStyle}>{item.id}</td>
                                    <td style={cellStyle}>
                                        {item.user?.name || 'N/A'}
                                    </td>
                                    <td style={cellStyle}>
                                        {item.appointment_id || 'N/A'}
                                    </td>
                                    <td style={cellStyle}>
                                        {'⭐'.repeat(Number(item.rating) || 0)}
                                        {' '}({item.rating}/5)
                                    </td>
                                    <td style={cellStyle}>
                                        {item.comment || 'No comment'}
                                    </td>
                                    <td style={cellStyle}>
                                        {item.created_at
                                            ? new Date(item.created_at).toLocaleDateString()
                                            : 'N/A'}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" style={cellStyle}>
                                    No feedback found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}
        </div>
    )
}

const cellStyle = {
    padding: '12px',
    border: '1px solid #ddd',
    textAlign: 'left',
    verticalAlign: 'top'
}

export default Feedback