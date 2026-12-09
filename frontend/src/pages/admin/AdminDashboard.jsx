import { useCallback, useEffect, useState } from 'react'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import {
    AlertIcon,
    CalendarIcon,
    ChartIcon,
    CheckIcon,
    ClockIcon,
    CloseIcon,
    CreditCardIcon,
    DashboardIcon,
    HeartIcon,
    PawIcon,
    RefreshIcon,
    ScissorsIcon,
    StarIcon,
    UserCheckIcon,
    UsersIcon,
} from '../../components/Icons'

function AdminDashboard() {
    const [dashboard, setDashboard] = useState(null)
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState('')
    const [lastUpdated, setLastUpdated] = useState(null)
    const [currentYear] = useState(() => new Date().getFullYear())

    const fetchDashboard = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true)
            } else {
                setLoading(true)
            }

            setError('')

            const response = await api.get('/dashboard')

            if (!response.data?.dashboard) {
                throw new Error('Dashboard data was not returned by the server.')
            }

            setDashboard(response.data.dashboard)
            setLastUpdated(new Date())
        } catch (err) {
            console.error('Dashboard error:', err)

            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to load dashboard information.'
            )
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [])

    useEffect(() => {
        let active = true

        const loadInitial = async () => {
            try {
                const response = await api.get('/dashboard')
                if (!active) return

                if (!response.data?.dashboard) {
                    throw new Error('Dashboard data was not returned by the server.')
                }

                setDashboard(response.data.dashboard)
                setLastUpdated(new Date())
            } catch (err) {
                if (!active) return
                console.error('Dashboard error:', err)
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    'Unable to load dashboard information.'
                )
            } finally {
                if (active) setLoading(false)
            }
        }

        loadInitial()

        return () => {
            active = false
        }
    }, [])

    const formatIncome = (amount) =>
        new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
            minimumFractionDigits: 2,
        }).format(Number(amount || 0))

    const formatNumber = (number) =>
        Number(number || 0).toLocaleString('en-PH')

    const formatDate = (date) => {
        if (!date) return 'Not available'

        const parsedDate = new Date(`${date}T00:00:00`)

        if (Number.isNaN(parsedDate.getTime())) return date

        return parsedDate.toLocaleDateString('en-PH', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        })
    }

    const formatTime = (time) => {
        if (!time) return 'Not set'

        const parts = String(time).split(':')
        const hour = Number(parts[0])
        const minute = parts[1] || '00'

        if (Number.isNaN(hour)) return time

        const period = hour >= 12 ? 'PM' : 'AM'
        const displayHour = hour % 12 || 12

        return `${displayHour}:${minute} ${period}`
    }

    if (loading) {
        return (
            <div className="pc-page">
                <LoadingState message="Loading PawCare dashboard..." />
            </div>
        )
    }

    if (error && !dashboard) {
        return (
            <div className="pc-page">
                <AlertBanner variant="error">
                    <div>
                        <strong style={{ display: 'block', marginBottom: '4px' }}>
                            Unable to Load Dashboard
                        </strong>
                        <p style={{ margin: '0 0 12px' }}>{error}</p>
                        <button
                            type="button"
                            onClick={() => fetchDashboard()}
                            className="pc-btn pc-btn-forest pc-btn-sm"
                        >
                            Try Again
                        </button>
                    </div>
                </AlertBanner>
            </div>
        )
    }

    if (!dashboard) {
        return (
            <div className="pc-page">
                <AlertBanner variant="info">No dashboard information available.</AlertBanner>
            </div>
        )
    }

    // Existing income cards
    const incomeCards = [
        {
            title: 'Daily Income',
            value: dashboard.daily_income,
            icon: <ChartIcon size={20} />,
            tone: 'forest',
            valueColor: 'var(--pc-forest)',
            description: 'Completed appointments today',
        },
        {
            title: 'Monthly Income',
            value: dashboard.monthly_income,
            icon: <CalendarIcon size={20} />,
            tone: 'sage',
            valueColor: 'var(--pc-sage)',
            description: 'Completed appointments this month',
        },
        {
            title: 'Annual Income',
            value: dashboard.annual_income,
            icon: <CreditCardIcon size={20} />,
            tone: 'cream',
            valueColor: 'var(--pc-text)',
            description: 'Completed appointments this year',
        },
        {
            title: 'Lifetime Income',
            value: dashboard.total_income,
            icon: <StarIcon size={20} />,
            tone: 'amber',
            valueColor: 'var(--pc-forest)',
            description: 'All completed appointments',
        },
    ]

    // Existing system statistics
    const statistics = [
        { title: 'Total Customers', value: dashboard.total_customers, icon: <UsersIcon size={18} />, tone: 'sage' },
        { title: 'Total Groomers', value: dashboard.total_groomers, icon: <UserCheckIcon size={18} />, tone: 'forest' },
        { title: 'Total Pets', value: dashboard.total_pets, icon: <PawIcon size={18} />, tone: 'cream' },
        { title: 'Total Services', value: dashboard.total_services, icon: <ScissorsIcon size={18} />, tone: 'sage' },
        { title: 'Total Appointments', value: dashboard.total_appointments, icon: <CalendarIcon size={18} />, tone: 'forest' },
        { title: 'Pending Appointments', value: dashboard.pending_appointments, icon: <ClockIcon size={18} />, tone: 'amber' },
        { title: 'Confirmed Appointments', value: dashboard.confirmed_appointments, icon: <CheckIcon size={18} />, tone: 'sage' },
        { title: 'In Progress', value: dashboard.in_progress_appointments, icon: <RefreshIcon size={18} />, tone: 'neutral' },
        { title: 'Completed', value: dashboard.completed_appointments, icon: <CheckIcon size={18} />, tone: 'forest' },
        { title: 'Cancelled', value: dashboard.cancelled_appointments, icon: <CloseIcon size={18} />, tone: 'danger' },
    ]

    const appointmentOverview = [
        {
            title: "Today's Appointments",
            value: dashboard.today_appointments,
            icon: <CalendarIcon size={20} />,
            tone: 'forest',
            valueColor: 'var(--pc-forest)',
        },
        {
            title: "This Week's Appointments",
            value: dashboard.weekly_appointments,
            icon: <DashboardIcon size={20} />,
            tone: 'sage',
            valueColor: 'var(--pc-sage)',
        },
        {
            title: 'Completion Rate',
            value: `${dashboard.completion_rate || 0}%`,
            icon: <CheckIcon size={20} />,
            tone: 'forest',
            valueColor: 'var(--pc-success-text)',
        },
        {
            title: 'Cancellation Rate',
            value: `${dashboard.cancellation_rate || 0}%`,
            icon: <AlertIcon size={20} />,
            tone: 'danger',
            valueColor: 'var(--pc-danger-text)',
        },
    ]

    const statusColors = {
        Pending: '#c89b54',
        Confirmed: '#3b7369',
        'In Progress': '#4e6396',
        Completed: '#2d5a43',
        Cancelled: '#b83b3b',
    }

    const statusData = dashboard.appointment_status_breakdown || []
    const monthlyAppointments = dashboard.monthly_appointments || []
    const monthlyIncome = dashboard.monthly_income_trend || []
    const popularServices = dashboard.popular_services || []
    const topGroomers = dashboard.top_groomers || []
    const recentAppointments = dashboard.recent_appointments || []

    const totalStatusAppointments = statusData.reduce(
        (total, item) => total + Number(item.total || 0),
        0
    )

    const doughnutGradient = totalStatusAppointments > 0
        ? `conic-gradient(${statusData.reduce((acc, item) => {
            const percentage =
                (Number(item.total || 0) / totalStatusAppointments) * 100
            const start = acc.cursor
            const end = start + percentage
            acc.segments.push(`${statusColors[item.status] || '#84908a'} ${start}% ${end}%`)
            acc.cursor = end
            return acc
        }, { cursor: 0, segments: [] }).segments.join(', ')})`
        : 'var(--pc-beige)'

    const maxAppointments = Math.max(
        ...monthlyAppointments.map((item) => Number(item.total || 0)),
        1
    )

    const maxIncome = Math.max(
        ...monthlyIncome.map((item) => Number(item.income || 0)),
        1
    )

    const maxServiceBookings = Math.max(
        ...popularServices.map((item) => Number(item.total_bookings || 0)),
        1
    )

    return (
        <div className="pc-page">
            <PageHeader
                eyebrow="Overview & Analytics"
                title="PawCare Admin Dashboard"
                subtitle={
                    lastUpdated
                        ? `Monitor your grooming business and system performance. Last updated: ${lastUpdated.toLocaleTimeString('en-PH')}`
                        : 'Monitor your grooming business and system performance.'
                }
                actions={(
                    <button
                        type="button"
                        onClick={() => fetchDashboard(true)}
                        disabled={refreshing}
                        className="pc-btn pc-btn-forest"
                    >
                        <RefreshIcon size={16} />
                        <span>{refreshing ? 'Refreshing...' : 'Refresh Dashboard'}</span>
                    </button>
                )}
            />

            {error && (
                <AlertBanner variant="warning">
                    <strong>Could not refresh the latest data.</strong> Showing the last successfully loaded information. ({error})
                </AlertBanner>
            )}

            {/* BUSINESS INCOME */}
            <section>
                <h2 style={sectionTitleStyle}>Business Income Overview</h2>
                <div className="pc-stats-grid">
                    {incomeCards.map((card) => (
                        <StatCard
                            key={card.title}
                            label={card.title}
                            value={formatIncome(card.value)}
                            description={card.description}
                            icon={card.icon}
                            tone={card.tone}
                            valueColor={card.valueColor}
                        />
                    ))}
                </div>
            </section>

            {/* APPOINTMENT OVERVIEW */}
            <section>
                <h2 style={sectionTitleStyle}>Appointment Overview</h2>
                <div className="pc-stats-grid">
                    {appointmentOverview.map((item) => (
                        <StatCard
                            key={item.title}
                            label={item.title}
                            value={item.value ?? 0}
                            icon={item.icon}
                            tone={item.tone}
                            valueColor={item.valueColor}
                        />
                    ))}
                </div>
            </section>

            {/* CUSTOMER INSIGHTS */}
            <section>
                <h2 style={sectionTitleStyle}>Customer Insights</h2>
                <div className="pc-grid-2">
                    <StatCard
                        label="New Customers This Month"
                        value={formatNumber(dashboard.new_customers_this_month)}
                        description="Customers registered this month"
                        icon={<UsersIcon size={20} />}
                        tone="sage"
                        valueColor="var(--pc-forest)"
                    />

                    <StatCard
                        label="New Customers This Year"
                        value={formatNumber(dashboard.new_customers_this_year)}
                        description="Customers registered this year"
                        icon={<HeartIcon size={20} />}
                        tone="cream"
                        valueColor="var(--pc-text)"
                    />
                </div>
            </section>

            {/* SYSTEM STATISTICS */}
            <section>
                <h2 style={sectionTitleStyle}>System Statistics</h2>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
                    gap: '14px',
                }}>
                    {statistics.map((card) => (
                        <StatCard
                            key={card.title}
                            label={card.title}
                            value={formatNumber(card.value)}
                            icon={card.icon}
                            tone={card.tone}
                        />
                    ))}
                </div>
            </section>

            {/* APPOINTMENT ANALYTICS */}
            <section>
                <h2 style={sectionTitleStyle}>Appointment Analytics</h2>

                <div className="pc-grid-2" style={{ marginBottom: '20px' }}>
                    {/* DOUGHNUT CHART */}
                    <div className="pc-card">
                        <h3 style={{ margin: '0 0 20px', fontSize: '16.5px' }}>
                            Appointment Status Breakdown
                        </h3>

                        <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '24px',
                        }}>
                            <div style={{
                                width: '188px',
                                height: '188px',
                                borderRadius: '50%',
                                background: doughnutGradient,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                <div style={{
                                    width: '118px',
                                    height: '118px',
                                    borderRadius: '50%',
                                    background: 'var(--pc-surface)',
                                    border: '1px solid var(--pc-border)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    <strong style={{ fontSize: '26px', color: 'var(--pc-text)' }}>
                                        {formatNumber(dashboard.total_appointments)}
                                    </strong>

                                    <span style={{ fontSize: '11.5px', color: 'var(--pc-text-muted)' }}>
                                        Total
                                    </span>
                                </div>
                            </div>

                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '12px',
                                minWidth: '150px',
                            }}>
                                {statusData.map((item) => (
                                    <div key={item.status} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '9px',
                                        fontSize: '13px',
                                    }}>
                                        <span style={{
                                            width: '11px',
                                            height: '11px',
                                            borderRadius: '3px',
                                            background: statusColors[item.status] || '#84908a',
                                            flexShrink: 0,
                                        }} />

                                        <span style={{ color: 'var(--pc-text-secondary)' }}>
                                            {item.status}
                                        </span>

                                        <strong style={{ marginLeft: 'auto', color: 'var(--pc-text)' }}>
                                            {formatNumber(item.total)}
                                        </strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* MONTHLY APPOINTMENTS */}
                    <div className="pc-card">
                        <h3 style={{ margin: '0 0 20px', fontSize: '16.5px' }}>
                            Monthly Appointments ({currentYear})
                        </h3>

                        <div style={{
                            height: '220px',
                            display: 'flex',
                            alignItems: 'flex-end',
                            gap: '8px',
                            borderBottom: '1px solid var(--pc-border-strong)',
                            padding: '10px 2px 0',
                            overflowX: 'auto',
                        }}>
                            {monthlyAppointments.map((item, index) => {
                                const value = Number(item.total || 0)
                                const height = value > 0
                                    ? Math.max((value / maxAppointments) * 155, 5)
                                    : 0

                                return (
                                    <div key={`${item.month}-${index}`} style={{
                                        flex: '1 0 20px',
                                        minWidth: '20px',
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'flex-end',
                                        alignItems: 'center',
                                        gap: '6px',
                                    }}>
                                        <span style={{
                                            fontSize: '10px',
                                            color: 'var(--pc-text-secondary)',
                                            fontWeight: '600',
                                        }}>
                                            {value || ''}
                                        </span>

                                        <div style={{
                                            width: '100%',
                                            maxWidth: '34px',
                                            height: `${height}px`,
                                            background: 'var(--pc-sage)',
                                            borderRadius: '5px 5px 0 0',
                                            minHeight: value > 0 ? '5px' : '0',
                                        }} />

                                        <span style={{ fontSize: '10.5px', color: 'var(--pc-text-muted)' }}>
                                            {item.month}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>

                {/* MONTHLY INCOME */}
                <div className="pc-card">
                    <h3 style={{ margin: '0 0 20px', fontSize: '16.5px' }}>
                        Monthly Income Trend ({currentYear})
                    </h3>

                    <div style={{
                        height: '240px',
                        display: 'flex',
                        alignItems: 'flex-end',
                        gap: '9px',
                        borderBottom: '1px solid var(--pc-border-strong)',
                        padding: '10px 2px 0',
                        overflowX: 'auto',
                    }}>
                        {monthlyIncome.map((item, index) => {
                            const value = Number(item.income || 0)
                            const height = value > 0
                                ? Math.max((value / maxIncome) * 155, 5)
                                : 0

                            return (
                                <div key={`${item.month}-${index}`} style={{
                                    flex: '1 0 24px',
                                    minWidth: '24px',
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'flex-end',
                                    alignItems: 'center',
                                    gap: '6px',
                                }}>
                                    <span style={{
                                        fontSize: '9.5px',
                                        color: 'var(--pc-text-secondary)',
                                        fontWeight: '600',
                                        textAlign: 'center',
                                    }}>
                                        {value > 0
                                            ? `₱${value.toLocaleString('en-PH')}`
                                            : ''}
                                    </span>

                                    <div style={{
                                        width: '100%',
                                        maxWidth: '38px',
                                        height: `${height}px`,
                                        background: 'var(--pc-forest)',
                                        borderRadius: '5px 5px 0 0',
                                        minHeight: value > 0 ? '5px' : '0',
                                    }} />

                                    <span style={{ fontSize: '10.5px', color: 'var(--pc-text-muted)' }}>
                                        {item.month}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* POPULAR SERVICES */}
            <section>
                <h2 style={sectionTitleStyle}>Popular Grooming Services</h2>

                <div className="pc-card">
                    {popularServices.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                            {popularServices.map((service, index) => {
                                const bookings = Number(service.total_bookings || 0)
                                const percentage = (bookings / maxServiceBookings) * 100

                                return (
                                    <div key={service.service_id || index}>
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            flexWrap: 'wrap',
                                            gap: '8px',
                                            marginBottom: '8px',
                                        }}>
                                            <div>
                                                <strong style={{ color: 'var(--pc-text)', fontSize: '14.5px' }}>
                                                    {index + 1}. {service.service_name}
                                                </strong>

                                                <div style={{
                                                    color: 'var(--pc-text-muted)',
                                                    fontSize: '12px',
                                                    marginTop: '3px',
                                                }}>
                                                    Service price: {formatIncome(service.price)}
                                                </div>
                                            </div>

                                            <strong style={{
                                                color: 'var(--pc-forest)',
                                                fontSize: '13.5px',
                                            }}>
                                                {formatNumber(bookings)} bookings
                                            </strong>
                                        </div>

                                        <div style={{
                                            width: '100%',
                                            height: '10px',
                                            background: 'var(--pc-cream)',
                                            borderRadius: 'var(--pc-radius-pill)',
                                            overflow: 'hidden',
                                        }}>
                                            <div style={{
                                                width: `${percentage}%`,
                                                height: '100%',
                                                background: 'var(--pc-sage)',
                                                borderRadius: 'var(--pc-radius-pill)',
                                            }} />
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <p style={{ color: 'var(--pc-text-muted)', textAlign: 'center', margin: '12px 0' }}>
                            No service booking data available yet.
                        </p>
                    )}
                </div>
            </section>

            {/* TOP GROOMERS */}
            <section>
                <h2 style={sectionTitleStyle}>Top Groomers</h2>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                    gap: '16px',
                }}>
                    {topGroomers.length > 0 ? (
                        topGroomers.map((groomer, index) => (
                            <div key={groomer.groomer_id || index} className="pc-card" style={{
                                borderTop: `3px solid ${index === 0 ? 'var(--pc-sand)' : 'var(--pc-sage)'}`,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '10px',
                            }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '10px',
                                }}>
                                    <span style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: 'var(--pc-radius-sm)',
                                        background: index === 0 ? 'var(--pc-sand-soft)' : 'var(--pc-sage-soft)',
                                        color: index === 0 ? 'var(--pc-sand)' : 'var(--pc-forest)',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}>
                                        <StarIcon size={18} />
                                    </span>

                                    <span className="pc-badge pc-badge--confirmed">
                                        Rank #{index + 1}
                                    </span>
                                </div>

                                <div>
                                    <h3 style={{ margin: '4px 0 3px', fontSize: '16.5px' }}>
                                        {groomer.groomer_name}
                                    </h3>
                                    <p style={{ margin: 0, color: 'var(--pc-text-muted)', fontSize: '12.5px' }}>
                                        {groomer.specialization || 'General Grooming'}
                                    </p>
                                </div>

                                <div style={{
                                    background: 'var(--pc-sage-soft)',
                                    color: 'var(--pc-forest)',
                                    border: '1px solid var(--pc-sage-border)',
                                    borderRadius: 'var(--pc-radius-sm)',
                                    padding: '10px 12px',
                                    fontWeight: '700',
                                    fontSize: '13px',
                                    marginTop: 'auto',
                                }}>
                                    {formatNumber(groomer.completed_appointments)} completed appointments
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="pc-card" style={{
                            gridColumn: '1 / -1',
                            textAlign: 'center',
                            color: 'var(--pc-text-muted)',
                        }}>
                            No completed groomer appointments available yet.
                        </div>
                    )}
                </div>
            </section>

            {/* RECENT APPOINTMENTS */}
            <section>
                <h2 style={sectionTitleStyle}>Recent Appointments</h2>

                <div className="pc-table-card">
                    {recentAppointments.length > 0 ? (
                        <div className="pc-table-wrap">
                            <table className="pc-table" style={{ minWidth: '860px' }}>
                                <thead>
                                    <tr>
                                        <th>Customer</th>
                                        <th>Pet</th>
                                        <th>Service</th>
                                        <th>Groomer</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Price</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recentAppointments.map((appointment) => (
                                        <tr key={appointment.id}>
                                            <td>{appointment.customer_name}</td>
                                            <td><strong>{appointment.pet_name}</strong></td>
                                            <td>{appointment.service_name}</td>
                                            <td>{appointment.groomer_name}</td>
                                            <td>{formatDate(appointment.appointment_date)}</td>
                                            <td>{formatTime(appointment.start_time)}</td>
                                            <td><strong>{formatIncome(appointment.total_price)}</strong></td>
                                            <td>
                                                <StatusBadge status={appointment.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p style={{
                            color: 'var(--pc-text-muted)',
                            textAlign: 'center',
                            padding: '28px',
                            margin: 0,
                        }}>
                            No recent appointments available.
                        </p>
                    )}
                </div>
            </section>

            {/* FOOTER */}
            <AlertBanner variant="info">
                <strong>Income Calculation:</strong> PawCare counts completed
                appointments only. Income figures represent recorded service
                revenue based on appointment prices, not independently
                verified customer payments.
            </AlertBanner>
        </div>
    )
}

const sectionTitleStyle = {
    fontSize: '19px',
    fontWeight: '700',
    color: 'var(--pc-text)',
    margin: '0 0 14px',
}

export default AdminDashboard
