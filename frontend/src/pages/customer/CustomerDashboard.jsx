import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import LoadingState from '../../components/LoadingState'
import EmptyState from '../../components/EmptyState'
import AlertBanner from '../../components/AlertBanner'
import {
    ArrowRightIcon,
    CalendarIcon,
    ClockIcon,
    HeartIcon,
    PawIcon,
    PlusIcon,
    ScissorsIcon,
} from '../../components/Icons'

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
            } catch {
                setError('Unable to load dashboard information. Please try again.')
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
        return (
            <div className="pc-page">
                <LoadingState message="Loading your PawCare dashboard..." />
            </div>
        )
    }

    if (error) {
        return (
            <div className="pc-page">
                <AlertBanner variant="error">{error}</AlertBanner>
            </div>
        )
    }

    const statistics = [
        {
            label: 'My Pets',
            value: pets.length,
            icon: <HeartIcon size={20} />,
            tone: 'sage',
            description: 'Registered pets',
            to: '/customer/pets'
        },
        {
            label: 'Total Appointments',
            value: appointments.length,
            icon: <CalendarIcon size={20} />,
            tone: 'forest',
            description: 'All your bookings',
            to: '/customer/appointments'
        },
        {
            label: 'Upcoming Appointments',
            value: upcomingAppointments.length,
            icon: <ClockIcon size={20} />,
            tone: 'amber',
            description: 'Active bookings',
            to: '/customer/appointments'
        },
        {
            label: 'Grooming Records',
            value: records.length,
            icon: <ScissorsIcon size={20} />,
            tone: 'cream',
            description: 'Completed grooming records',
            to: '/customer/grooming-history'
        }
    ]

    return (
        <div className="pc-page">

            {/* Welcome Hero */}
            <section style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '20px',
                background: 'linear-gradient(135deg, var(--pc-forest) 0%, var(--pc-sage) 100%)',
                color: '#ffffff',
                padding: 'clamp(22px, 4vw, 34px)',
                borderRadius: 'var(--pc-radius-xl)',
                boxShadow: 'var(--pc-shadow-md)',
            }}>
                <div style={{ maxWidth: '620px' }}>
                    <span style={{
                        display: 'inline-block',
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        color: 'var(--pc-cream)',
                        background: 'rgba(255, 255, 255, 0.14)',
                        padding: '4px 10px',
                        borderRadius: 'var(--pc-radius-pill)',
                        marginBottom: '12px',
                    }}>
                        CUSTOMER PORTAL
                    </span>

                    <h1 style={{
                        color: '#ffffff',
                        fontSize: 'clamp(24px, 3vw, 30px)',
                        margin: '0 0 8px',
                    }}>
                        Welcome to PawCare!
                    </h1>

                    <p style={{
                        color: 'rgba(255, 255, 255, 0.88)',
                        margin: 0,
                        lineHeight: 1.6,
                        fontSize: '14.5px',
                    }}>
                        Keep your pets happy, healthy, and well-groomed.
                        Manage your pets and appointments in one place.
                    </p>
                </div>

                <div style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '20px',
                    background: 'rgba(255, 255, 255, 0.14)',
                    border: '1px solid rgba(255, 255, 255, 0.22)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--pc-cream)',
                    flexShrink: 0,
                }}>
                    <PawIcon size={36} />
                </div>
            </section>

            {/* Quick Actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <Link to="/customer/book-appointment" className="pc-btn pc-btn-forest">
                    <PlusIcon size={16} />
                    <span>Book an Appointment</span>
                </Link>

                <Link to="/customer/pets" className="pc-btn pc-btn-secondary">
                    <HeartIcon size={16} />
                    <span>Manage My Pets</span>
                </Link>

                <Link to="/customer/grooming-history" className="pc-btn pc-btn-outline">
                    <ScissorsIcon size={16} />
                    <span>View Grooming History</span>
                </Link>
            </div>

            {/* Dashboard Statistics */}
            <section>
                <h2 style={{ fontSize: '19px', margin: '0 0 14px' }}>Your Overview</h2>

                <div className="pc-stats-grid">
                    {statistics.map((item) => (
                        <StatCard
                            key={item.label}
                            label={item.label}
                            value={item.value}
                            description={item.description}
                            icon={item.icon}
                            tone={item.tone}
                            to={item.to}
                        />
                    ))}
                </div>
            </section>

            {/* Upcoming Appointments */}
            <section>
                <div className="pc-card-header" style={{ marginBottom: '14px' }}>
                    <div>
                        <h2 className="pc-card-title" style={{ fontSize: '19px' }}>
                            My Upcoming Appointments
                        </h2>
                        <p className="pc-card-subtitle">
                            Check the schedule and status of your grooming bookings.
                        </p>
                    </div>

                    <Link to="/customer/appointments" className="pc-btn pc-btn-soft pc-btn-sm">
                        <span>View All</span>
                        <ArrowRightIcon size={14} />
                    </Link>
                </div>

                {upcomingAppointments.length === 0 ? (
                    <EmptyState
                        icon={<CalendarIcon size={24} />}
                        title="No Upcoming Appointments"
                        description="You don't have any upcoming grooming appointments yet."
                        action={(
                            <Link to="/customer/book-appointment" className="pc-btn pc-btn-forest">
                                <PlusIcon size={16} />
                                <span>Book Your First Appointment</span>
                            </Link>
                        )}
                    />
                ) : (
                    <div className="pc-table-card">
                        <div className="pc-table-wrap">
                            <table className="pc-table" style={{ minWidth: '620px' }}>
                                <thead>
                                    <tr>
                                        <th>Pet</th>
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
                                                <strong>
                                                    {appointment.pet?.name || 'N/A'}
                                                </strong>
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
                                                <StatusBadge status={appointment.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </section>

            {/* Bottom Information */}
            <div className="pc-card-cream" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
            }}>
                <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: 'var(--pc-radius-md)',
                    background: 'var(--pc-surface)',
                    border: '1px solid var(--pc-border)',
                    color: 'var(--pc-forest)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                }}>
                    <HeartIcon size={22} />
                </div>
                <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: '15.5px' }}>
                        Every Pet Deserves the Best Care!
                    </h3>
                    <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--pc-text-secondary)' }}>
                        Thank you for choosing PawCare for your pet grooming needs.
                    </p>
                </div>
            </div>

        </div>
    )
}

export default CustomerDashboard
