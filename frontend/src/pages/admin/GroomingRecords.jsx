import { useEffect, useState } from 'react'
import api from '../../api/axios'

function GroomingRecords() {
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
            console.error(err)
            setError('Failed to load grooming records.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ padding: '25px' }}>
            <h1>Grooming Records</h1>
            <p>View completed pet grooming records and service details.</p>

            {loading ? (
                <p>Loading grooming records...</p>
            ) : error ? (
                <p>{error}</p>
            ) : (
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    backgroundColor: 'white'
                }}>
                    <thead>
                        <tr>
                            <th style={cellStyle}>ID</th>
                            <th style={cellStyle}>Appointment ID</th>
                            <th style={cellStyle}>Pet Name</th>
                            <th style={cellStyle}>Groomer</th>
                            <th style={cellStyle}>Services Performed</th>
                            <th style={cellStyle}>Notes</th>
                            <th style={cellStyle}>Grooming Date</th>
                        </tr>
                    </thead>

                    <tbody>
                        {records.length > 0 ? (
                            records.map((record) => (
                                <tr key={record.id}>
                                    <td style={cellStyle}>{record.id}</td>
                                    <td style={cellStyle}>
                                        {record.appointment_id}
                                    </td>
                                    <td style={cellStyle}>
                                        {record.pet?.name || 'N/A'}
                                    </td>
                                    <td style={cellStyle}>
                                        {record.groomer_profile?.user?.name || 'N/A'}
                                    </td>
                                    <td style={cellStyle}>
                                        {record.services_performed || 'N/A'}
                                    </td>
                                    <td style={cellStyle}>
                                        {record.notes || 'No notes'}
                                    </td>
                                    <td style={cellStyle}>
                                        {record.grooming_date
                                            ? new Date(record.grooming_date).toLocaleDateString()
                                            : 'N/A'}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" style={cellStyle}>
                                    No grooming records found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}
        </div>
    )
}

const cellStyle = {
    padding: '12px',
    border: '1px solid #ddd',
    textAlign: 'left',
    verticalAlign: 'top'
}

export default GroomingRecords