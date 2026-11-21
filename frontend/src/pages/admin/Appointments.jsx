import { useEffect, useState } from 'react'
import api from '../../api/axios'
function formatDate(date) {
    if (!date) return 'N/A'

    const [year, month, day] = date.slice(0, 10).split('-')

    const formatted = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    )

    return formatted.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })
}

function formatTime(time) {
    if (!time) return 'N/A'

    const [hours, minutes] = time.split(':')
    const date = new Date()

    date.setHours(Number(hours), Number(minutes), 0, 0)

    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    })
}
function Appointments() {
    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')

    const fetchAppointments = async () => {
        try {
            setLoading(true)

            const response = await api.get('/appointments')

            setAppointments(response.data.appointments)
            setError('')
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load appointments.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAppointments()
    }, [])

    const updateStatus = async (id, status) => {
        try {
            await api.patch(`/appointments/${id}/status`, { status })
            await fetchAppointments()
            alert('Appointment status updated successfully!')
        } catch (err) {
            alert(err.response?.data?.message || 'Unable to update appointment.')
        }
    }

    const filteredAppointments = appointments.filter((appointment) => {
        const customerName = appointment.user?.name || ''
        const petName = appointment.pet?.name || ''
        const serviceName = appointment.service?.name || ''

        const matchesSearch =
            customerName.toLowerCase().includes(search.toLowerCase()) ||
            petName.toLowerCase().includes(search.toLowerCase()) ||
            serviceName.toLowerCase().includes(search.toLowerCase())

        const matchesStatus =
            statusFilter === 'all' || appointment.status === statusFilter

        return matchesSearch && matchesStatus
    })

    if (loading) return <p>Loading appointments...</p>
    if (error) return <p>{error}</p>

    return (
        <div>
            <h1>Appointments Management</h1>
            <p>View and manage customer grooming appointments.</p>

            <div style={{
                display: 'flex',
                gap: '15px',
                margin: '25px 0',
                flexWrap: 'wrap'
            }}>
                <input
                    type="text"
                    placeholder="Search customer, pet or service..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ padding: '12px', width: '280px' }}
                />

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{ padding: '12px' }}
                >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>

                <button onClick={fetchAppointments}>
                    Refresh
                </button>
            </div>

            <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '20px',
                overflowX: 'auto'
            }}>
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    textAlign: 'left'
                }}>
                    <thead>
                        <tr>
                            {['ID', 'Customer', 'Pet', 'Service', 'Date', 'Time', 'Groomer', 'Status', 'Action'].map(header => (
    <th key={header} style={{
                                    padding: '12px',
                                    borderBottom: '1px solid #ddd'
                                }}>
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {filteredAppointments.map(appointment => (
                           <tr key={appointment.id}>
    <td style={{ padding: '12px' }}>{appointment.id}</td>
    <td style={{ padding: '12px' }}>{appointment.user?.name || 'N/A'}</td>
                                <td style={{ padding: '12px' }}>{appointment.pet?.name || 'N/A'}</td>
                                <td style={{ padding: '12px' }}>{appointment.service?.name || 'N/A'}</td>
                                <td style={{ padding: '12px' }}>
    {formatDate(appointment.appointment_date)}
</td>
                                <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>
    {formatTime(appointment.start_time)} - {formatTime(appointment.end_time)}
</td>
                                <td style={{ padding: '12px' }}>
                                    {appointment.groomer_profile?.user?.name ||
                                        appointment.groomerProfile?.user?.name || 'N/A'}
                                </td>
                                <td style={{ padding: '12px' }}>
                                    {appointment.status}
                                </td>
                                <td style={{ padding: '12px' }}>
                                    {appointment.status === 'pending' && (
                                        <>
                                            <button onClick={() => updateStatus(appointment.id, 'confirmed')}>
                                                Confirm
                                            </button>
                                            {' '}
                                            <button onClick={() => updateStatus(appointment.id, 'cancelled')}>
                                                Cancel
                                            </button>
                                        </>
                                    )}

                                    {appointment.status === 'confirmed' && (
                                        <button onClick={() => updateStatus(appointment.id, 'cancelled')}>
                                            Cancel
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}

                        {filteredAppointments.length === 0 && (
                            <tr>
                                <td colSpan="9" style={{ padding: '25px', textAlign: 'center' }}>
                                    No appointments found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default Appointments