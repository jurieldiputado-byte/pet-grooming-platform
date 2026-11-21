import { useEffect, useState } from 'react'
import api from '../../api/axios'

function formatDate(date) {
    if (!date) return 'N/A'

    const [year, month, day] = date.slice(0, 10).split('-')

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    ).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    })
}

function GroomerGroomingRecords() {
    const [records, setRecords] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchRecords()
    }, [])

    const fetchRecords = async () => {
        try {
            const response = await api.get('/grooming-records')
            setRecords(response.data.grooming_records || [])
        } catch (err) {
            setError('Unable to load grooming records.')
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return <p>Loading grooming records...</p>
    }

    return (
        <div>
            <h1 style={{ marginBottom: '8px' }}>Grooming Records</h1>

            <p style={{ color: '#666', marginBottom: '25px' }}>
                View completed grooming records and service details.
            </p>

            {error && (
                <p style={{
                    color: '#c0392b',
                    background: '#fdecea',
                    padding: '12px',
                    borderRadius: '6px',
                }}>
                    {error}
                </p>
            )}

            <div style={{
                background: 'white',
                padding: '20px',
                borderRadius: '10px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                overflowX: 'auto',
            }}>
                {records.length === 0 ? (
                    <p>No grooming records found.</p>
                ) : (
                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        textAlign: 'left',
                    }}>
                        <thead>
                            <tr style={{ background: '#f4f6f9' }}>
                                <th style={cellStyle}>ID</th>
                                <th style={cellStyle}>Pet Name</th>
                                <th style={cellStyle}>Customer</th>
                                <th style={cellStyle}>Services Performed</th>
                                <th style={cellStyle}>Notes</th>
                                <th style={cellStyle}>Grooming Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {records.map(record => (
                                <tr key={record.id}>
                                    <td style={cellStyle}>
                                        {record.id}
                                    </td>

                                    <td style={cellStyle}>
                                        {record.pet?.name || 'N/A'}
                                    </td>

                                    <td style={cellStyle}>
                                        {record.appointment?.user?.name || 'N/A'}
                                    </td>

                                    <td style={cellStyle}>
                                        {record.services_performed || 'N/A'}
                                    </td>

                                    <td style={{
                                        ...cellStyle,
                                        minWidth: '200px',
                                        whiteSpace: 'normal',
                                    }}>
                                        {record.notes || 'No notes'}
                                    </td>

                                    <td style={cellStyle}>
                                        {formatDate(record.grooming_date)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}

const cellStyle = {
    padding: '13px',
    borderBottom: '1px solid #eee',
    whiteSpace: 'nowrap',
}

export default GroomerGroomingRecords