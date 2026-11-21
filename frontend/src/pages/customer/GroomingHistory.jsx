import { useEffect, useState } from 'react'
import api from '../../api/axios'

function GroomingHistory() {
    const [records, setRecords] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchRecords = async () => {
            try {
                const response = await api.get('/grooming-records')
                setRecords(response.data.grooming_records || [])
            } catch (err) {
                setError('Unable to load grooming history.')
            } finally {
                setLoading(false)
            }
        }

        fetchRecords()
    }, [])

    if (loading) {
        return <div style={{ padding: '30px' }}>Loading grooming history...</div>
    }

    return (
        <div style={{ padding: '30px' }}>
            <h1>Grooming History</h1>
            <p>View your pet's completed grooming records and service details.</p>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            {records.length === 0 ? (
                <p>No grooming records available yet.</p>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                        <thead>
                            <tr>
                                <th style={thStyle}>Pet Name</th>
                                <th style={thStyle}>Groomer</th>
                                <th style={thStyle}>Services Performed</th>
                                <th style={thStyle}>Notes</th>
                                <th style={thStyle}>Grooming Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {records.map(record => (
                                <tr key={record.id}>
                                    <td style={tdStyle}>
                                        {record.pet?.name || 'N/A'}
                                    </td>

                                    <td style={tdStyle}>
                                        {record.groomer_profile?.user?.name || 'N/A'}
                                    </td>

                                    <td style={tdStyle}>
                                        {record.services_performed || 'N/A'}
                                    </td>

                                    <td style={tdStyle}>
                                        {record.notes || 'No notes'}
                                    </td>

                                    <td style={tdStyle}>
                                        {record.grooming_date
                                            ? record.grooming_date.slice(0, 10)
                                            : 'N/A'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    background: '#fff',
    marginTop: '20px'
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

export default GroomingHistory