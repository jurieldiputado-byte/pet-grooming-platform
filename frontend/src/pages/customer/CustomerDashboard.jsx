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
        day: 'numeric'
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
        hour12: true
    })
}
function CustomerDashboard() {
    const [pets, setPets] = useState([])
    const [appointments, setAppointments] = useState([])
    const [records, setRecords] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const [petsRes, appointmentsRes, recordsRes] = await Promise.all([
                    api.get('/pets'),
                    api.get('/appointments'),
                    api.get('/grooming-records')
                ])

                setPets(petsRes.data.pets || [])
                setAppointments(appointmentsRes.data.appointments || [])
                setRecords(recordsRes.data.grooming_records || [])
            } catch (err) {
                setError('Unable to load dashboard information.')
            } finally {
                setLoading(false)
            }
        }

        fetchDashboard()
    }, [])

    const upcomingAppointments = appointments.filter(
        appointment =>
            appointment.status === 'pending' ||
            appointment.status === 'confirmed' ||
            appointment.status === 'in_progress'
    )

    if (loading) {
        return <div style={{ padding: '30px' }}>Loading dashboard...</div>
    }

    if (error) {
        return <div style={{ padding: '30px', color: 'red' }}>{error}</div>
    }

    return (
        <div style={{ padding: '30px' }}>
            <h1>Customer Dashboard</h1>
            <p>Welcome to PawCare! Manage your pets and grooming appointments here.</p>
            

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '20px',
                marginTop: '25px'
            }}>
                <div style={cardStyle}>
                    <h3>My Pets</h3>
                    <h2>{pets.length}</h2>
                </div>

                <div style={cardStyle}>
                    <h3>Total Appointments</h3>
                    <h2>{appointments.length}</h2>
                </div>

                <div style={cardStyle}>
                    <h3>Upcoming Appointments</h3>
                    <h2>{upcomingAppointments.length}</h2>
                </div>

                <div style={cardStyle}>
                    <h3>Grooming Records</h3>
                    <h2>{records.length}</h2>
                </div>
            </div>

            <h2 style={{ marginTop: '35px' }}>My Upcoming Appointments</h2>

            {upcomingAppointments.length === 0 ? (
                <p>You don't have any upcoming appointments.</p>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                        <thead>
                            <tr>
                                <th style={thStyle}>Pet</th>
                                <th style={thStyle}>Service</th>
                                <th style={thStyle}>Date</th>
                                <th style={thStyle}>Time</th>
                                <th style={thStyle}>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {upcomingAppointments.map(appointment => (
                                <tr key={appointment.id}>
                                    <td style={tdStyle}>{appointment.pet?.name || 'N/A'}</td>
                                    <td style={tdStyle}>{appointment.service?.name || 'N/A'}</td>
                                   <td style={tdStyle}>{formatDate(appointment.appointment_date)}</td>
                                    <td style={tdStyle}>{formatTime(appointment.start_time)}</td>
                                    <td style={tdStyle}>{appointment.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

const cardStyle = {
    background: '#ffffff',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
}

const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '15px',
    background: '#ffffff'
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

export default CustomerDashboard