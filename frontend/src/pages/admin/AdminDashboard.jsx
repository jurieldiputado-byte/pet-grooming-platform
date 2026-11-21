import { useEffect, useState } from 'react'
import api from '../../api/axios'

function AdminDashboard() {
    const [dashboard, setDashboard] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await api.get('/dashboard')
                setDashboard(response.data.dashboard)
            } catch (err) {
                setError('Unable to load dashboard information.')
            } finally {
                setLoading(false)
            }
        }

        fetchDashboard()
    }, [])

    if (loading) {
        return <p style={{ color: '#334155' }}>Loading dashboard...</p>
    }

    if (error) {
        return <p style={{ color: '#dc2626' }}>{error}</p>
    }

    const cards = [
        { title: 'Total Customers', value: dashboard.total_customers },
        { title: 'Total Groomers', value: dashboard.total_groomers },
        { title: 'Total Pets', value: dashboard.total_pets },
        { title: 'Total Services', value: dashboard.total_services },
        { title: 'Total Appointments', value: dashboard.total_appointments },
        { title: 'Pending Appointments', value: dashboard.pending_appointments },
        { title: 'Confirmed Appointments', value: dashboard.confirmed_appointments },
        { title: 'In Progress', value: dashboard.in_progress_appointments },
        { title: 'Completed', value: dashboard.completed_appointments },
        { title: 'Cancelled', value: dashboard.cancelled_appointments },
    ]

    return (
        <div style={{
            padding: '30px',
            background: '#f1f5f9',
            minHeight: '100%',
            color: '#1e293b'
        }}>

            <div style={{ marginBottom: '30px' }}>
                <h1 style={{
                    fontSize: '30px',
                    fontWeight: '700',
                    color: '#1e293b',
                    marginBottom: '10px'
                }}>
                    🐾 PawCare Admin Dashboard
                </h1>

                <p style={{
                    fontSize: '16px',
                    color: '#64748b',
                    margin: 0
                }}>
                    Welcome to your administration panel!
                </p>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '22px'
            }}>

                {cards.map((card) => (
                    <div
                        key={card.title}
                        style={{
                            padding: '28px 22px',
                            background: '#ffffff',
                            borderRadius: '14px',
                            boxShadow: '0 3px 12px rgba(15, 23, 42, 0.08)',
                            border: '1px solid #e2e8f0',
                            textAlign: 'center',
                            minHeight: '140px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            transition: 'transform 0.2s ease'
                        }}
                    >
                        <h3 style={{
                            fontSize: '17px',
                            fontWeight: '600',
                            color: '#475569',
                            margin: '0 0 18px 0'
                        }}>
                            {card.title}
                        </h3>

                        <h2 style={{
                            fontSize: '32px',
                            fontWeight: '700',
                            color: '#2563eb',
                            margin: 0
                        }}>
                            {card.value}
                        </h2>
                    </div>
                ))}

            </div>
        </div>
    )
}

export default AdminDashboard