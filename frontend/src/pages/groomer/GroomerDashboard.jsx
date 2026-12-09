
import { useEffect, useState } from 'react'
import api from '../../api/axios'

function getLocalDate() {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

function getLocalTime() {
    const now = new Date()
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    return `${hours}:${minutes}`
}

function formatDate(date) {
    if (!date) return 'N/A'

    const [year, month, day] = date.slice(0, 10).split('-')
    const formattedDate = new Date(Number(year), Number(month) - 1, Number(day))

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
    date.setHours(Number(hours), Number(minutes), 0, 0)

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
    const [refreshing, setRefreshing] = useState(false)

    const fetchAppointments = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true)
            } else {
                setLoading(true)
            }

            setError('')

            const response = await api.get('/appointments')
            setAppointments(response.data.appointments || [])
        } catch (err) {
            console.error('Groomer dashboard error:', err)
            setError('Unable to load your appointments. Please try again.')
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }

    useEffect(() => {
        fetchAppointments()
    }, [])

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

    const cancelled = appointments.filter(
        appointment => appointment.status === 'cancelled'
    ).length

    const today = getLocalDate()
    const currentTime = getLocalTime()

    const upcomingAppointments = appointments
        .filter(appointment => {
            const statusIsUpcoming = [
                'pending',
                'confirmed',
            ].includes(appointment.status)

            if (!statusIsUpcoming || !appointment.appointment_date) {
                return false
            }

            const appointmentDate = appointment.appointment_date.slice(0, 10)

            if (appointmentDate < today) return false

            if (appointmentDate === today) {
                const appointmentTime = appointment.start_time?.slice(0, 5)

                if (!appointmentTime || appointmentTime < currentTime) {
                    return false
                }
            }

            return true
        })
        .sort((a, b) => {
            const dateA = `${a.appointment_date?.slice(0, 10)} ${a.start_time}`
            const dateB = `${b.appointment_date?.slice(0, 10)} ${b.start_time}`
            return dateA.localeCompare(dateB)
        })

    const cards = [
        {
            title: 'Total Appointments',
            count: appointments.length,
            icon: '📅',
            color: '#eaf1eb',
        },
        {
            title: 'Pending',
            count: pending,
            icon: '⏳',
            color: '#fff5df',
        },
        {
            title: 'Confirmed',
            count: confirmed,
            icon: '✓',
            color: '#e7f2e9',
        },
        {
            title: 'In Progress',
            count: inProgress,
            icon: '✂️',
            color: '#eaf0f7',
        },
        {
            title: 'Completed',
            count: completed,
            icon: '🎉',
            color: '#edf3e9',
        },
    ]

    const getStatusStyle = (status) => {
        const styles = {
            pending: { background: '#fff3d8', color: '#946200' },
            confirmed: { background: '#e3f1e5', color: '#32623c' },
            in_progress: { background: '#e8eef8', color: '#385d91' },
            completed: { background: '#e7f2e7', color: '#35613b' },
            cancelled: { background: '#fce8e7', color: '#a33b35' },
        }

        return styles[status] || {
            background: '#f0f2f0',
            color: '#5f6d62',
        }
    }

    if (loading) {
        return (
            <div style={{
                padding: '30px',
                color: '#52745a',
                background: '#f8faf7',
                minHeight: '300px',
                borderRadius: '14px',
            }}>
                Loading your dashboard...
            </div>
        )
    }

    return (
        <div className="groomer-dashboard">
            <style>{`
                .groomer-dashboard {
                    width: 100%;
                    min-width: 0;
                    color: #293d30;
                }

                .gd-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 16px;
                    flex-wrap: wrap;
                    margin-bottom: 25px;
                }

                .gd-title {
                    margin: 0;
                    font-size: clamp(23px, 3vw, 29px);
                    color: #294b35;
                    font-weight: 750;
                }

                .gd-subtitle {
                    margin: 8px 0 0;
                    color: #778579;
                    font-size: 14px;
                }

                .gd-refresh {
                    background: #315b3b;
                    color: white;
                    border: none;
                    border-radius: 9px;
                    padding: 11px 17px;
                    font-size: 13px;
                    font-weight: 650;
                    cursor: pointer;
                    transition: background .2s;
                }

                .gd-refresh:hover {
                    background: #24482e;
                }

                .gd-refresh:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .gd-stats {
                    display: grid;
                    grid-template-columns: repeat(5, minmax(0, 1fr));
                    gap: 15px;
                    margin-bottom: 25px;
                }

                .gd-stat {
                    background: white;
                    border: 1px solid #e8eee8;
                    border-radius: 14px;
                    padding: 19px;
                    min-width: 0;
                    box-shadow: 0 2px 8px rgba(35, 65, 43, .035);
                }

                .gd-stat-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                }

                .gd-stat-icon {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    width: 39px;
                    height: 39px;
                    border-radius: 11px;
                    font-size: 19px;
                }

                .gd-stat-number {
                    font-size: 29px;
                    font-weight: 750;
                    color: #294b35;
                    margin: 15px 0 4px;
                }

                .gd-stat-label {
                    color: #7a887c;
                    font-size: 12px;
                    font-weight: 600;
                }

                .gd-panel {
                    background: white;
                    border: 1px solid #e7eee7;
                    border-radius: 15px;
                    padding: 22px;
                    box-shadow: 0 2px 8px rgba(35, 65, 43, .035);
                }

                .gd-panel-heading {
                    margin: 0;
                    font-size: 18px;
                    color: #294b35;
                    font-weight: 750;
                }

                .gd-panel-description {
                    margin: 7px 0 19px;
                    color: #859186;
                    font-size: 13px;
                }

                .gd-table-wrap {
                    width: 100%;
                    overflow-x: auto;
                }

                .gd-table {
                    width: 100%;
                    min-width: 680px;
                    border-collapse: collapse;
                    text-align: left;
                }

                .gd-table th {
                    padding: 13px 12px;
                    background: #f3f7f3;
                    color: #627466;
                    font-size: 11px;
                    font-weight: 750;
                    text-transform: uppercase;
                    letter-spacing: .45px;
                    white-space: nowrap;
                }

                .gd-table td {
                    padding: 15px 12px;
                    border-bottom: 1px solid #edf1ed;
                    color: #46584a;
                    font-size: 13px;
                }

                .gd-table tbody tr:hover {
                    background: #fafcf9;
                }

                .gd-status {
                    display: inline-block;
                    padding: 6px 10px;
                    border-radius: 20px;
                    font-size: 11px;
                    font-weight: 750;
                    white-space: nowrap;
                    text-transform: capitalize;
                }

                .gd-empty {
                    background: #f7faf6;
                    border: 1px dashed #dce7dc;
                    border-radius: 12px;
                    padding: 35px 15px;
                    text-align: center;
                    color: #78877a;
                    font-size: 14px;
                }

                .gd-alert {
                    background: #fff0ee;
                    color: #a33b35;
                    border: 1px solid #f3d5d1;
                    padding: 13px 15px;
                    border-radius: 10px;
                    margin-bottom: 20px;
                    font-size: 13px;
                }

                .gd-summary {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 9px;
                    margin-top: 17px;
                }

                .gd-summary span {
                    background: #f3f7f3;
                    color: #58705c;
                    padding: 7px 10px;
                    border-radius: 7px;
                    font-size: 11px;
                    font-weight: 650;
                }

                @media (max-width: 1100px) {
                    .gd-stats {
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                    }
                }

                @media (max-width: 650px) {
                    .gd-stats {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                        gap: 10px;
                    }

                    .gd-stat {
                        padding: 15px;
                    }

                    .gd-stat-number {
                        font-size: 25px;
                    }

                    .gd-panel {
                        padding: 15px;
                    }

                    .gd-refresh {
                        width: 100%;
                    }
                }
            `}</style>

            <div className="gd-header">
                <div>
                    <h1 className="gd-title">Groomer Dashboard</h1>
                    <p className="gd-subtitle">
                        Welcome! Here is your grooming appointment overview.
                    </p>
                </div>

                <button
                    type="button"
                    className="gd-refresh"
                    onClick={() => fetchAppointments(true)}
                    disabled={refreshing}
                >
                    {refreshing ? 'Refreshing...' : '↻ Refresh'}
                </button>
            </div>

            {error && (
                <div className="gd-alert">
                    {error}
                    <button
                        type="button"
                        onClick={() => fetchAppointments(true)}
                        style={{
                            marginLeft: 12,
                            border: 'none',
                            background: 'transparent',
                            color: 'inherit',
                            fontWeight: 750,
                            cursor: 'pointer',
                            textDecoration: 'underline',
                        }}
                    >
                        Try Again
                    </button>
                </div>
            )}

            <div className="gd-stats">
                {cards.map(card => (
                    <div className="gd-stat" key={card.title}>
                        <div className="gd-stat-top">
                            <div className="gd-stat-label">
                                {card.title}
                            </div>
                            <div
                                className="gd-stat-icon"
                                style={{ background: card.color }}
                            >
                                {card.icon}
                            </div>
                        </div>

                        <div className="gd-stat-number">
                            {card.count}
                        </div>

                        <div className="gd-stat-label">
                            {card.title === 'Total Appointments'
                                ? 'All assigned appointments'
                                : `${card.title} appointments`}
                        </div>
                    </div>
                ))}
            </div>

            <div className="gd-panel">
                <h2 className="gd-panel-heading">
                    Upcoming Grooming Schedule
                </h2>

                <p className="gd-panel-description">
                    Your future pending and confirmed grooming appointments.
                </p>

                {upcomingAppointments.length === 0 ? (
                    <div className="gd-empty">
                        <div style={{ fontSize: 30, marginBottom: 10 }}>
                            📅
                        </div>
                        <strong>No upcoming appointments</strong>
                        <p style={{ marginBottom: 0 }}>
                            Your upcoming schedule will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="gd-table-wrap">
                        <table className="gd-table">
                            <thead>
                                <tr>
                                    <th>Pet</th>
                                    <th>Customer</th>
                                    <th>Service</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {upcomingAppointments.map(appointment => (
                                    <tr key={appointment.id}>
                                        <td>
                                            <strong style={{ color: '#315b3b' }}>
                                                {appointment.pet?.name || 'N/A'}
                                            </strong>
                                        </td>
                                        <td>
                                            {appointment.user?.name || 'N/A'}
                                        </td>
                                        <td>
                                            {appointment.service?.name || 'N/A'}
                                        </td>
                                        <td>
                                            {formatDate(appointment.appointment_date)}
                                        </td>
                                        <td>
                                            {formatTime(appointment.start_time)}
                                        </td>
                                        <td>
                                            <span
                                                className="gd-status"
                                                style={getStatusStyle(appointment.status)}
                                            >
                                                {appointment.status?.replace('_', ' ') || 'N/A'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="gd-summary">
                    <span>{pending} Pending</span>
                    <span>{confirmed} Confirmed</span>
                    <span>{inProgress} In Progress</span>
                    <span>{completed} Completed</span>
                    <span>{cancelled} Cancelled</span>
                </div>
            </div>
        </div>
    )
}

export default GroomerDashboard
