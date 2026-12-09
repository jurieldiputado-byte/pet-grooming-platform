import { useCallback, useEffect, useState } from 'react'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import EmptyState from '../../components/EmptyState'
import {
    CalendarIcon,
    CheckIcon,
    CloseIcon,
    PawIcon,
    RefreshIcon,
} from '../../components/Icons'

function MyAppointments() {
    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [cancelingId, setCancelingId] = useState(null)
    const [lastUpdated, setLastUpdated] = useState(null)

    const fetchAppointments = useCallback(async (showLoading = false) => {
        try {
            setError('')

            if (showLoading) {
                setLoading(true)
            }

            const response = await api.get('/appointments')

            setAppointments(response.data.appointments || [])
            setLastUpdated(new Date())
        } catch (err) {
            console.error('Failed to load appointments:', err)
            setError('Unable to load your appointments. Please try again.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        let active = true

        const loadAndPoll = async () => {
            try {
                const response = await api.get('/appointments')
                if (!active) return
                setError('')
                setAppointments(response.data.appointments || [])
                setLastUpdated(new Date())
            } catch (err) {
                if (!active) return
                console.error('Failed to load appointments:', err)
                setError('Unable to load your appointments. Please try again.')
            } finally {
                if (active) setLoading(false)
            }
        }

        loadAndPoll()

        // Automatically refresh appointment statuses every 30 seconds.
        const refreshInterval = setInterval(loadAndPoll, 30000)

        return () => {
            active = false
            clearInterval(refreshInterval)
        }
    }, [])

    const formatDate = dateString => {
        if (!dateString) return 'N/A'

        const datePart = String(dateString).split('T')[0]
        const parts = datePart.split('-')

        if (parts.length !== 3) return dateString

        const [year, month, day] = parts

        const date = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        )

        if (Number.isNaN(date.getTime())) return dateString

        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    const formatTime = timeString => {
        if (!timeString) return 'N/A'

        const [hours, minutes] = String(timeString).split(':')
        const hour = Number(hours)

        if (Number.isNaN(hour)) return timeString

        const period = hour >= 12 ? 'PM' : 'AM'
        const formattedHour = hour % 12 || 12

        return `${formattedHour}:${minutes || '00'} ${period}`
    }

    const getProgressSteps = status => {
        const steps = [
            {
                key: 'pending',
                title: 'Waiting for Confirmation',
                description: 'Your appointment is waiting for the groomer or admin to confirm.'
            },
            {
                key: 'confirmed',
                title: 'Appointment Confirmed',
                description: 'Your appointment has been accepted.'
            },
            {
                key: 'in_progress',
                title: 'Grooming in Progress',
                description: 'The groomer is currently taking care of your pet.'
            },
            {
                key: 'completed',
                title: 'Grooming Completed',
                description: 'Your pet has finished the grooming session!'
            }
        ]

        if (status === 'cancelled') {
            return {
                cancelled: true,
                steps
            }
        }

        const currentIndex = steps.findIndex(
            step => step.key === status
        )

        return {
            cancelled: false,
            steps: steps.map((step, index) => ({
                ...step,
                completed: currentIndex >= 0 && index < currentIndex,
                current: index === currentIndex,
                upcoming: currentIndex < 0 || index > currentIndex
            }))
        }
    }

    const handleCancel = async id => {
        if (!window.confirm(
            'Are you sure you want to cancel this appointment?'
        )) {
            return
        }

        try {
            setCancelingId(id)

            await api.patch(`/appointments/${id}/status`, {
                status: 'cancelled'
            })

            alert('Appointment cancelled successfully!')

            await fetchAppointments(false)
        } catch (err) {
            console.error('Cancellation failed:', err)

            alert(
                err.response?.data?.message ||
                'Unable to cancel appointment. Please try again.'
            )
        } finally {
            setCancelingId(null)
        }
    }

    const renderProgressTracker = appointment => {
        const progress = getProgressSteps(appointment.status)

        return (
            <div className="pc-progress-tracker">
                <div className="pc-tracker-heading">
                    <div>
                        <h3 style={{ margin: '0 0 4px', fontSize: '15.5px' }}>
                            Grooming Progress
                        </h3>
                        <p style={{ margin: 0, color: 'var(--pc-text-muted)', fontSize: '12.5px' }}>
                            Track the grooming status of{' '}
                            <strong style={{ color: 'var(--pc-text)' }}>
                                {appointment.pet?.name || 'your pet'}
                            </strong>
                        </p>
                    </div>

                    <StatusBadge status={appointment.status} />
                </div>

                {progress.cancelled ? (
                    <div className="pc-cancelled-progress">
                        <div className="pc-cancelled-icon">
                            <CloseIcon size={18} />
                        </div>
                        <div>
                            <strong style={{ color: 'var(--pc-danger-text)', display: 'block', fontSize: '14px' }}>
                                Appointment Cancelled
                            </strong>
                            <p style={{ margin: '4px 0 0', color: 'var(--pc-danger-text)', fontSize: '12.5px' }}>
                                This grooming appointment has been cancelled.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="pc-progress-steps">
                        {progress.steps.map((step, index) => (
                            <div
                                className="pc-progress-step"
                                key={step.key}
                            >
                                <div className="pc-step-indicator-col">
                                    <div
                                        className={`pc-step-circle ${
                                            step.completed
                                                ? 'pc-step-completed'
                                                : step.current
                                                    ? 'pc-step-current'
                                                    : 'pc-step-upcoming'
                                        }`}
                                    >
                                        {step.completed ? <CheckIcon size={14} /> : index + 1}
                                    </div>

                                    {index !== progress.steps.length - 1 && (
                                        <div
                                            className={`pc-step-line ${
                                                step.completed
                                                    ? 'pc-line-completed'
                                                    : ''
                                            }`}
                                        />
                                    )}
                                </div>

                                <div className="pc-step-content">
                                    <strong
                                        className={
                                            step.current
                                                ? 'pc-current-step-title'
                                                : step.completed
                                                    ? 'pc-done-step-title'
                                                    : ''
                                        }
                                    >
                                        {step.title}
                                    </strong>

                                    <p>{step.description}</p>

                                    {step.current && (
                                        <span className="pc-current-label">
                                            CURRENT STATUS
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="pc-tracker-footer">
                    <span>Appointment #{appointment.id}</span>
                    <span>Status updates automatically every 30 seconds</span>
                </div>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="pc-page">
                <LoadingState message="Loading your appointments..." />
            </div>
        )
    }

    return (
        <div className="pc-page">
            <PageHeader
                eyebrow="Schedule & Tracking"
                title="My Appointments"
                subtitle={
                    lastUpdated
                        ? `View your appointments and track your pet's grooming progress. Last updated: ${lastUpdated.toLocaleTimeString()}`
                        : "View your appointments and track your pet's grooming progress."
                }
                actions={(
                    <button
                        type="button"
                        className="pc-btn pc-btn-outline"
                        onClick={() => fetchAppointments(true)}
                        disabled={loading}
                    >
                        <RefreshIcon size={15} />
                        <span>Refresh Status</span>
                    </button>
                )}
            />

            {error && (
                <AlertBanner variant="error">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                        <span>{error}</span>
                        <button
                            type="button"
                            className="pc-btn pc-btn-danger pc-btn-sm"
                            onClick={() => fetchAppointments(true)}
                        >
                            Try Again
                        </button>
                    </div>
                </AlertBanner>
            )}

            {!error && appointments.length === 0 ? (
                <EmptyState
                    icon={<CalendarIcon size={24} />}
                    title="No Appointments Yet"
                    description="You haven't booked any grooming appointments yet."
                />
            ) : appointments.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {appointments.map(appointment => (
                        <article
                            className="pc-card"
                            style={{ padding: 0, overflow: 'hidden' }}
                            key={appointment.id}
                        >
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '12px',
                                flexWrap: 'wrap',
                                padding: '18px 20px',
                                borderBottom: '1px solid var(--pc-border)',
                                background: 'var(--pc-surface)',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: 'var(--pc-radius-md)',
                                        background: 'var(--pc-sage-soft)',
                                        color: 'var(--pc-forest)',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                    }}>
                                        <PawIcon size={20} />
                                    </div>
                                    <div>
                                        <h2 style={{ margin: 0, fontSize: '18px' }}>
                                            {appointment.pet?.name || 'Pet'}
                                        </h2>
                                        <p style={{ margin: '2px 0 0', color: 'var(--pc-text-muted)', fontSize: '12.5px' }}>
                                            Appointment #{appointment.id}
                                        </p>
                                    </div>
                                </div>

                                <StatusBadge status={appointment.status} />
                            </div>

                            <div className="pc-appt-details">
                                <div className="pc-appt-detail-item">
                                    <span className="pc-appt-detail-label">Service</span>
                                    <span className="pc-appt-detail-val">
                                        {appointment.service?.name || 'N/A'}
                                    </span>
                                </div>

                                <div className="pc-appt-detail-item">
                                    <span className="pc-appt-detail-label">Groomer</span>
                                    <span className="pc-appt-detail-val">
                                        {appointment.groomer_profile?.user?.name || 'N/A'}
                                    </span>
                                </div>

                                <div className="pc-appt-detail-item">
                                    <span className="pc-appt-detail-label">Date</span>
                                    <span className="pc-appt-detail-val">
                                        {formatDate(appointment.appointment_date)}
                                    </span>
                                </div>

                                <div className="pc-appt-detail-item">
                                    <span className="pc-appt-detail-label">Time</span>
                                    <span className="pc-appt-detail-val">
                                        {formatTime(appointment.start_time)}
                                    </span>
                                </div>

                                <div className="pc-appt-detail-item">
                                    <span className="pc-appt-detail-label">Price</span>
                                    <span className="pc-appt-detail-val" style={{ color: 'var(--pc-forest)' }}>
                                        ₱{Number(appointment.total_price || 0).toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            {renderProgressTracker(appointment)}

                            <div style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                                alignItems: 'center',
                                padding: '0 20px 18px',
                            }}>
                                {appointment.status === 'pending' ? (
                                    <button
                                        type="button"
                                        className="pc-btn pc-btn-danger pc-btn-sm"
                                        onClick={() => handleCancel(appointment.id)}
                                        disabled={cancelingId === appointment.id}
                                    >
                                        {cancelingId === appointment.id
                                            ? 'Cancelling...'
                                            : 'Cancel Appointment'}
                                    </button>
                                ) : (
                                    <span style={{ color: 'var(--pc-text-muted)', fontSize: '12.5px', fontWeight: 500 }}>
                                        {appointment.status === 'cancelled'
                                            ? 'No available actions'
                                            : appointment.status === 'completed'
                                                ? 'Grooming finished'
                                                : 'Appointment active'}
                                    </span>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            ) : null}

            <div className="pc-card-cream" style={{ padding: '14px 18px', fontSize: '13.5px', color: 'var(--pc-text-secondary)' }}>
                Total Appointments: <strong style={{ color: 'var(--pc-text)' }}>{appointments.length}</strong>
            </div>

            <style>{`
                .pc-appt-details {
                    display: grid;
                    grid-template-columns: repeat(5, minmax(0, 1fr));
                    gap: 14px;
                    padding: 18px 20px;
                }
                .pc-appt-detail-item {
                    min-width: 0;
                }
                .pc-appt-detail-label {
                    display: block;
                    margin-bottom: 4px;
                    color: var(--pc-text-muted);
                    font-size: 11px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.04em;
                }
                .pc-appt-detail-val {
                    color: var(--pc-text);
                    font-size: 14px;
                    font-weight: 600;
                    overflow-wrap: anywhere;
                }
                .pc-progress-tracker {
                    margin: 0 20px 18px;
                    padding: 18px 20px;
                    border: 1px solid var(--pc-border);
                    border-radius: var(--pc-radius-md);
                    background: var(--pc-bg);
                }
                .pc-tracker-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    flex-wrap: wrap;
                    gap: 12px;
                    margin-bottom: 18px;
                }
                .pc-progress-steps {
                    display: flex;
                    flex-direction: column;
                }
                .pc-progress-step {
                    display: flex;
                    gap: 14px;
                    min-height: 70px;
                }
                .pc-step-indicator-col {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    width: 28px;
                    flex-shrink: 0;
                }
                .pc-step-circle {
                    width: 28px;
                    height: 28px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    border-radius: 50%;
                    font-size: 12px;
                    font-weight: 700;
                    flex-shrink: 0;
                }
                .pc-step-completed {
                    background: var(--pc-sage);
                    color: #ffffff;
                }
                .pc-step-current {
                    background: var(--pc-forest);
                    color: #ffffff;
                    box-shadow: 0 0 0 4px var(--pc-sage-soft);
                }
                .pc-step-upcoming {
                    background: var(--pc-beige);
                    color: var(--pc-text-muted);
                }
                .pc-step-line {
                    width: 2.5px;
                    flex: 1;
                    min-height: 30px;
                    margin: 4px 0;
                    background: var(--pc-border);
                    border-radius: 4px;
                }
                .pc-line-completed {
                    background: var(--pc-sage);
                }
                .pc-step-content {
                    padding: 3px 0 16px;
                }
                .pc-step-content strong {
                    font-size: 13.5px;
                    color: var(--pc-text-muted);
                }
                .pc-step-content .pc-done-step-title {
                    color: var(--pc-text-secondary);
                }
                .pc-step-content .pc-current-step-title {
                    color: var(--pc-forest);
                }
                .pc-step-content p {
                    margin: 4px 0 0;
                    color: var(--pc-text-muted);
                    font-size: 12.5px;
                    line-height: 1.45;
                }
                .pc-current-label {
                    display: inline-block;
                    margin-top: 7px;
                    padding: 3px 8px;
                    background: var(--pc-sage-soft);
                    color: var(--pc-forest);
                    border: 1px solid var(--pc-sage-border);
                    border-radius: var(--pc-radius-pill);
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: 0.04em;
                }
                .pc-cancelled-progress {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    padding: 16px;
                    background: var(--pc-danger-bg);
                    border: 1px solid var(--pc-danger-border);
                    border-radius: var(--pc-radius-sm);
                }
                .pc-cancelled-icon {
                    width: 36px;
                    height: 36px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    background: var(--pc-danger);
                    color: #ffffff;
                    flex-shrink: 0;
                }
                .pc-tracker-footer {
                    display: flex;
                    justify-content: space-between;
                    flex-wrap: wrap;
                    gap: 8px;
                    padding-top: 12px;
                    margin-top: 8px;
                    border-top: 1px solid var(--pc-border);
                    color: var(--pc-text-muted);
                    font-size: 11px;
                }
                @media (max-width: 900px) {
                    .pc-appt-details {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }
                @media (max-width: 600px) {
                    .pc-progress-tracker {
                        margin: 0 14px 14px;
                        padding: 14px;
                    }
                    .pc-appt-details {
                        padding: 14px;
                    }
                }
            `}</style>
        </div>
    )
}

export default MyAppointments
