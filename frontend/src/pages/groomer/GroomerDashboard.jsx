import { useEffect, useState } from 'react'
import api from '../../api/axios'

function formatDate(date) {
    if (!date) return 'N/A'

    const [year, month, day] = date.slice(0, 10).split('-')
    const formattedDate = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    )

    return formattedDate.toLocaleDateString('en-US', {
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

function GroomerDashboard() {
    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchAppointments()
    }, [])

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

    const pending = appointments.filter(
        appointment => appointment.status === 'pending'
    ).length

    const confirmed = appointments.filter(
        appointment => appointment.status === 'confirmed'
    ).length

    const inProgress = appointments.filter(
        appointment => appointment.status === 'in_progress'
    ).length

    const completed = appointments.filter(
        appointment => appointment.status === 'completed'
    ).length

    const upcomingAppointments = appointments
        .filter(appointment =>
            ['pending', 'confirmed', 'in_progress'].includes(appointment.status)
        )
        .sort((a, b) => {
            const dateA = `${a.appointment_date} ${a.start_time}`
            const dateB = `${b.appointment_date} ${b.start_time}`
            return dateA.localeCompare(dateB)
        })

    const cards = [
        { title: 'Total Appointments', count: appointments.length, icon: '📅' },
        { title: 'Pending', count: pending, icon: '⏳' },
        { title: 'Confirmed', count: confirmed, icon: '✅' },
        { title: 'In Progress', count: inProgress, icon: '✂️' },
        { title: 'Completed', count: completed, icon: '🎉' },
    ]

    if (loading) {
        return <p>Loading dashboard...</p>
    }

    return (
        <div>
            <h1 style={{ marginBottom: '8px' }}>Groomer Dashboard</h1>
            <p style={{ color: '#666', marginBottom: '25px' }}>
                Welcome! Here is your grooming appointment overview.
            </p>

            {error && (
                <p style={{ color: 'red' }}>{error}</p>
            )}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '18px',
                marginBottom: '30px',
            }}>
                {cards.map(card => (
                    <div
                        key={card.title}
                        style={{
                            background: 'white',
                            padding: '22px',
                            borderRadius: '10px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                        }}
                    >
                        <h2 style={{ fontSize: '28px', margin: '0 0 10px' }}>
                            {card.icon} {card.count}
                        </h2>

                        <p style={{ color: '#666', margin: 0 }}>
                            {card.title}
                        </p>
                    </div>
                ))}
            </div>

            <div style={{
                background: 'white',
                padding: '25px',
                borderRadius: '10px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            }}>
                <h2 style={{ marginTop: 0 }}>Upcoming Grooming Schedule</h2>

                {upcomingAppointments.length === 0 ? (
                    <p style={{ color: '#666' }}>
                        You have no upcoming appointments.
                    </p>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            textAlign: 'left',
                        }}>
                            <thead>
                                <tr style={{ background: '#f4f6f9' }}>
                                    <th style={{ padding: '12px' }}>Pet</th>
                                    <th style={{ padding: '12px' }}>Customer</th>
                                    <th style={{ padding: '12px' }}>Service</th>
                                    <th style={{ padding: '12px' }}>Date</th>
                                    <th style={{ padding: '12px' }}>Time</th>
                                    <th style={{ padding: '12px' }}>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {upcomingAppointments.map(appointment => (
                                    <tr key={appointment.id}>
                                        <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                                            {appointment.pet?.name || 'N/A'}
                                        </td>

                                        <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                                            {appointment.user?.name || 'N/A'}
                                        </td>

                                        <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                                            {appointment.service?.name || 'N/A'}
                                        </td>

                                        <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                                            {formatDate(appointment.appointment_date)}
                                        </td>

                                        <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                                            {formatTime(appointment.start_time)}
                                        </td>

                                        <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                                            {appointment.status}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}

export default GroomerDashboard