
import { useEffect, useState } from 'react'
import api from '../../api/axios'

function IncomeReports() {
    const currentDate = new Date()

    const [month, setMonth] = useState(currentDate.getMonth() + 1)
    const [year, setYear] = useState(currentDate.getFullYear())
    const [report, setReport] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
            minimumFractionDigits: 2
        }).format(Number(amount || 0))
    }

    const fetchReport = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get('/income-reports', {
                params: { month, year }
            })

            setReport(response.data.report)
        } catch (err) {
            console.error('Income report error:', err)
            setError(
                err.response?.data?.message ||
                'Unable to load income reports.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchReport()
    }, [month, year])

    const monthNames = [
        'January', 'February', 'March', 'April',
        'May', 'June', 'July', 'August',
        'September', 'October', 'November', 'December'
    ]

    const years = Array.from(
        { length: 6 },
        (_, index) => currentDate.getFullYear() - index
    )

    const dailyReports = report?.daily_reports || []

    return (
        <div style={{
            padding: '10px',
            color: '#1e293b'
        }}>

            <div style={{ marginBottom: '30px' }}>
                <h1 style={{
                    fontSize: '30px',
                    fontWeight: '700',
                    marginBottom: '8px'
                }}>
                    💰 Income Reports
                </h1>

                <p style={{ color: '#64748b', margin: 0 }}>
                    View PawCare's daily and monthly grooming service income.
                </p>
            </div>

            {/* Monthly Income Summary */}
            <div style={{
                background: '#ffffff',
                padding: '28px',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 3px 12px rgba(15, 23, 42, 0.06)',
                marginBottom: '28px'
            }}>
                <p style={{
                    color: '#64748b',
                    fontWeight: '600',
                    margin: '0 0 12px'
                }}>
                    TOTAL INCOME FOR {monthNames[month - 1].toUpperCase()} {year}
                </p>

                <h2 style={{
                    fontSize: '36px',
                    color: '#16a34a',
                    margin: 0
                }}>
                    {formatCurrency(report?.monthly_total)}
                </h2>

                <p style={{
                    color: '#64748b',
                    fontSize: '13px',
                    marginBottom: 0
                }}>
                    Based on completed grooming appointments.
                </p>
            </div>

            {/* Filters */}
            <div style={{
                display: 'flex',
                gap: '15px',
                flexWrap: 'wrap',
                marginBottom: '25px',
                alignItems: 'center'
            }}>
                <div>
                    <label style={{
                        display: 'block',
                        marginBottom: '7px',
                        fontWeight: '600'
                    }}>
                        Select Month
                    </label>

                    <select
                        value={month}
                        onChange={(e) => setMonth(Number(e.target.value))}
                        style={{
                            padding: '11px 14px',
                            borderRadius: '8px',
                            border: '1px solid #cbd5e1',
                            minWidth: '160px'
                        }}
                    >
                        {monthNames.map((name, index) => (
                            <option key={name} value={index + 1}>
                                {name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label style={{
                        display: 'block',
                        marginBottom: '7px',
                        fontWeight: '600'
                    }}>
                        Select Year
                    </label>

                    <select
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                        style={{
                            padding: '11px 14px',
                            borderRadius: '8px',
                            border: '1px solid #cbd5e1',
                            minWidth: '120px'
                        }}
                    >
                        {years.map((yearOption) => (
                            <option key={yearOption} value={yearOption}>
                                {yearOption}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Income Table */}
            <div style={{
                background: '#ffffff',
                borderRadius: '14px',
                overflowX: 'auto',
                border: '1px solid #e2e8f0',
                boxShadow: '0 3px 12px rgba(15, 23, 42, 0.06)'
            }}>
                <div style={{ padding: '22px 22px 10px' }}>
                    <h2 style={{
                        fontSize: '20px',
                        margin: 0
                    }}>
                        Daily Income History
                    </h2>
                </div>

                {loading ? (
                    <p style={{ padding: '22px', color: '#64748b' }}>
                        Loading income reports...
                    </p>
                ) : error ? (
                    <p style={{
                        padding: '22px',
                        color: '#dc2626'
                    }}>
                        {error}
                    </p>
                ) : (
                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        minWidth: '500px'
                    }}>
                        <thead>
                            <tr style={{
                                background: '#f8fafc',
                                textAlign: 'left'
                            }}>
                                <th style={thStyle}>Date</th>
                                <th style={thStyle}>Completed Appointments</th>
                                <th style={thStyle}>Daily Income</th>
                            </tr>
                        </thead>

                        <tbody>
                            {dailyReports.length > 0 ? (
                                dailyReports.map((item) => (
                                    <tr key={item.income_date}>
                                        <td style={tdStyle}>
                                            {new Date(
                                                `${item.income_date}T00:00:00`
                                            ).toLocaleDateString('en-PH', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </td>

                                        <td style={tdStyle}>
                                            {item.completed_appointments}
                                        </td>

                                        <td style={{
                                            ...tdStyle,
                                            color: '#16a34a',
                                            fontWeight: '700'
                                        }}>
                                            {formatCurrency(item.daily_income)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="3"
                                        style={{
                                            ...tdStyle,
                                            textAlign: 'center',
                                            color: '#64748b',
                                            padding: '35px'
                                        }}
                                    >
                                        No completed appointments found
                                        for this month.
                                    </td>
                                </tr>
                            )}
                        </tbody>

                        <tfoot>
                            <tr style={{ background: '#f8fafc' }}>
                                <td
                                    colSpan="2"
                                    style={{
                                        ...tdStyle,
                                        fontWeight: '700'
                                    }}
                                >
                                    Monthly Total
                                </td>

                                <td style={{
                                    ...tdStyle,
                                    color: '#16a34a',
                                    fontWeight: '700'
                                }}>
                                    {formatCurrency(report?.monthly_total)}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                )}
            </div>

            <p style={{
                fontSize: '13px',
                color: '#64748b',
                marginTop: '20px'
            }}>
                Note: Only appointments with Completed status are included
                in this income report.
            </p>
        </div>
    )
}

const thStyle = {
    padding: '15px 22px',
    borderBottom: '1px solid #e2e8f0',
    color: '#475569',
    fontSize: '14px'
}

const tdStyle = {
    padding: '16px 22px',
    borderBottom: '1px solid #e2e8f0',
    fontSize: '14px'
}

export default IncomeReports
