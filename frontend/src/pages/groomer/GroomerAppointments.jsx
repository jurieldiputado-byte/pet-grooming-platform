import { useEffect, useState } from 'react'
import api from '../../api/axios'

function formatDate(date) {
    if (!date) return 'N/A'

    const [year, month, day] = date.slice(0, 10).split('-')

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    ).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    })
}

function formatTime(time) {
    if (!time) return 'N/A'

    const [hours, minutes] = time.split(':')
    const date = new Date()

    date.setHours(Number(hours), Number(minutes))

    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    })
}

function GroomerAppointments() {
    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)
    const [updatingId, setUpdatingId] = useState(null)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        fetchAppointments()
    }, [])

    const fetchAppointments = async () => {
        try {
            const response = await api.get('/appointments')
            setAppointments(response.data.appointments || [])
        } catch (err) {
            setError('Unable to load appointments.')
        } finally {
            setLoading(false)
        }
    }

    const updateStatus = async (id, status) => {
        setUpdatingId(id)
        setError('')
        setSuccess('')

        try {
            await api.patch(`/appointments/${id}/status`, {
                status: status,
            })

            setSuccess(
                status === 'in_progress'
                    ? 'Grooming has started successfully!'
                    : 'Appointment marked as completed!'
            )

            await fetchAppointments()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update appointment status.'
            )
        } finally {
            setUpdatingId(null)
        }
    }

    const getStatusColor = (status) => {
        const colors = {
            pending: '#f39c12',
            confirmed: '#3498db',
            in_progress: '#8e44ad',
            completed: '#27ae60',
            cancelled: '#e74c3c',
        }

        return colors[status] || '#7f8c8d'
    }

    if (loading) {
        return <p>Loading appointments...</p>
    }

    return (
        <div>
            <h1 style={{ marginBottom: '8px' }}>My Appointments</h1>

            <p style={{ color: '#666', marginBottom: '25px' }}>
                View and manage your assigned grooming appointments.
            </p>

            {error && (
                <p style={{
                    background: '#fdecea',
                    color: '#c0392b',
                    padding: '12px',
                    borderRadius: '6px',
                }}>
                    {error}
                </p>
            )}

            {success && (
                <p style={{
                    background: '#e8f8f0',
                    color: '#218c55',
                    padding: '12px',
                    borderRadius: '6px',
                }}>
                    {success}
                </p>
            )}

            <div style={{
                background: 'white',
                padding: '20px',
                borderRadius: '10px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                overflowX: 'auto',
            }}>
                {appointments.length === 0 ? (
                    <p>No assigned appointments found.</p>
                ) : (
                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        textAlign: 'left',
                    }}>
                        <thead>
                            <tr style={{ background: '#f4f6f9' }}>
                                {[
                                    'ID',
                                    'Customer',
                                    'Pet',
                                    'Service',
                                    'Date',
                                    'Time',
                                    'Status',
                                    'Action',
                                ].map(header => (
                                    <th
                                        key={header}
                                        style={{ padding: '13px' }}
                                    >
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {appointments.map(appointment => (
                                <tr key={appointment.id}>
                                    <td style={cellStyle}>
                                        {appointment.id}
                                    </td>

                                    <td style={cellStyle}>
                                        {appointment.user?.name || 'N/A'}
                                    </td>

                                    <td style={cellStyle}>
                                        {appointment.pet?.name || 'N/A'}
                                    </td>

                                    <td style={cellStyle}>
                                        {appointment.service?.name || 'N/A'}
                                    </td>

                                    <td style={cellStyle}>
                                        {formatDate(appointment.appointment_date)}
                                    </td>

                                    <td style={cellStyle}>
                                        {formatTime(appointment.start_time)}
                                    </td>

                                    <td style={cellStyle}>
                                        <span style={{
                                            background: getStatusColor(appointment.status),
                                            color: 'white',
                                            padding: '5px 10px',
                                            borderRadius: '15px',
                                            fontSize: '12px',
                                        }}>
                                            {appointment.status.replace('_', ' ')}
                                        </span>
                                    </td>

                                    <td style={cellStyle}>
                                        {appointment.status === 'confirmed' && (
                                            <button
                                                disabled={updatingId === appointment.id}
                                                onClick={() => updateStatus(
                                                    appointment.id,
                                                    'in_progress'
                                                )}
                                                style={buttonStyle('#3498db')}
                                            >
                                                {updatingId === appointment.id
                                                    ? 'Updating...'
                                                    : 'Start Grooming'}
                                            </button>
                                        )}

                                        {appointment.status === 'in_progress' && (
                                            <button
                                                disabled={updatingId === appointment.id}
                                                onClick={() => updateStatus(
                                                    appointment.id,
                                                    'completed'
                                                )}
                                                style={buttonStyle('#27ae60')}
                                            >
                                                {updatingId === appointment.id
                                                    ? 'Updating...'
                                                    : 'Complete Grooming'}
                                            </button>
                                        )}

                                        {appointment.status === 'pending' && (
                                            <span style={{ color: '#888' }}>
                                                Waiting for confirmation
                                            </span>
                                        )}

                                        {appointment.status === 'completed' && (
                                            <span style={{ color: '#27ae60' }}>
                                                Finished
                                            </span>
                                        )}

                                        {appointment.status === 'cancelled' && (
                                            <span style={{ color: '#e74c3c' }}>
                                                Cancelled
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}

const cellStyle = {
    padding: '13px',
    borderBottom: '1px solid #eee',
    whiteSpace: 'nowrap',
}

const buttonStyle = (background) => ({
    padding: '9px 12px',
    border: 'none',
    borderRadius: '6px',
    background,
    color: 'white',
    cursor: 'pointer',
})

export default GroomerAppointments