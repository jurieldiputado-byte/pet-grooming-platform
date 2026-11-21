import { useEffect, useState } from 'react'
import api from '../../api/axios'

function MyAppointments() {
    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchAppointments = async () => {
        try {
            const response = await api.get('/appointments')
            setAppointments(response.data.appointments || [])
        } catch (err) {
            setError('Unable to load your appointments.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAppointments()
    }, [])

    const handleCancel = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this appointment?')) {
            return
        }

        try {
            await api.patch(`/appointments/${id}/status`, {
                status: 'cancelled'
            })

            alert('Appointment cancelled successfully!')
            fetchAppointments()
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Unable to cancel appointment.'
            )
        }
    }

    if (loading) {
        return <div style={{ padding: '30px' }}>Loading appointments...</div>
    }

    return (
        <div style={{ padding: '30px' }}>
            <h1>My Appointments</h1>
            <p>View and manage your grooming appointments.</p>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            {appointments.length === 0 ? (
                <p>You haven't booked any appointments yet.</p>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                        <thead>
                            <tr>
                                <th style={thStyle}>Pet</th>
                                <th style={thStyle}>Service</th>
                                <th style={thStyle}>Groomer</th>
                                <th style={thStyle}>Date</th>
                                <th style={thStyle}>Time</th>
                                <th style={thStyle}>Price</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {appointments.map(appointment => (
                                <tr key={appointment.id}>
                                    <td style={tdStyle}>
                                        {appointment.pet?.name || 'N/A'}
                                    </td>

                                    <td style={tdStyle}>
                                        {appointment.service?.name || 'N/A'}
                                    </td>

                                    <td style={tdStyle}>
                                        {appointment.groomer_profile?.user?.name || 'N/A'}
                                    </td>

                                    <td style={tdStyle}>
                                        {appointment.appointment_date}
                                    </td>

                                    <td style={tdStyle}>
                                        {appointment.start_time}
                                    </td>

                                    <td style={tdStyle}>
                                        ₱{Number(appointment.total_price || 0).toFixed(2)}
                                    </td>

                                    <td style={tdStyle}>
                                        <span style={{
                                            ...statusStyle,
                                            background:
                                                appointment.status === 'completed'
                                                    ? '#d1fae5'
                                                    : appointment.status === 'cancelled'
                                                        ? '#fee2e2'
                                                        : appointment.status === 'confirmed'
                                                            ? '#dbeafe'
                                                            : '#fef3c7'
                                        }}>
                                            {appointment.status}
                                        </span>
                                    </td>

                                    <td style={tdStyle}>
                                        {appointment.status === 'pending' && (
                                            <button
                                                onClick={() => handleCancel(appointment.id)}
                                                style={cancelButtonStyle}
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    background: '#fff',
    marginTop: '20px'
}

const thStyle = {
    padding: '12px',
    textAlign: 'left',
    background: '#f3f4f6',
    borderBottom: '1px solid #ddd'
}

const tdStyle = {
    padding: '12px',
    borderBottom: '1px solid #ddd'
}

const statusStyle = {
    padding: '5px 10px',
    borderRadius: '5px',
    fontSize: '12px',
    textTransform: 'capitalize'
}

const cancelButtonStyle = {
    padding: '7px 12px',
    background: '#dc3545',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
}

export default MyAppointments