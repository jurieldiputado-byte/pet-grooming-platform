import { useEffect, useState } from 'react'
import api from '../../api/axios'

function Groomers() {
    const [groomers, setGroomers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchGroomers()
    }, [])

    const fetchGroomers = async () => {
        try {
            const response = await api.get('/groomers')
            setGroomers(response.data.groomers || [])
        } catch (err) {
            console.error(err)
            setError('Failed to load groomers.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ padding: '25px' }}>
            <h1>Groomers Management</h1>
            <p>View registered groomers and their availability.</p>

            {loading ? (
                <p>Loading groomers...</p>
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
                            <th style={cellStyle}>Name</th>
                            <th style={cellStyle}>Email</th>
                            <th style={cellStyle}>Phone</th>
                            <th style={cellStyle}>Specialization</th>
                            <th style={cellStyle}>Availability</th>
                        </tr>
                    </thead>

                    <tbody>
                        {groomers.length > 0 ? (
                            groomers.map((groomer) => (
                                <tr key={groomer.id}>
                                    <td style={cellStyle}>{groomer.id}</td>
                                    <td style={cellStyle}>
                                        {groomer.user?.name || 'N/A'}
                                    </td>
                                    <td style={cellStyle}>
                                        {groomer.user?.email || 'N/A'}
                                    </td>
                                    <td style={cellStyle}>
                                        {groomer.phone || 'N/A'}
                                    </td>
                                    <td style={cellStyle}>
                                        {groomer.specialization || 'N/A'}
                                    </td>
                                    <td style={cellStyle}>
                                        {groomer.is_available ? 'Available' : 'Unavailable'}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" style={cellStyle}>
                                    No groomers found.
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
    textAlign: 'left'
}

export default Groomers