
import { useEffect, useState } from 'react'
import api from '../../api/axios'

function Groomers() {
    const [groomers, setGroomers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [processingId, setProcessingId] = useState(null)
    const [lastRefreshed, setLastRefreshed] = useState('')

    useEffect(() => {
        fetchGroomers()
    }, [])

    const fetchGroomers = async () => {
        try {
            setError('')
            setLoading(true)

            const response = await api.get('/groomer-applications')

            setGroomers(response.data.groomers || [])
            setLastRefreshed(new Date().toLocaleTimeString())
        } catch (err) {
            console.error('Refresh error:', err)
            setError(
                err.response?.data?.message ||
                'Failed to load groomer applications.'
            )
        } finally {
            setLoading(false)
        }
    }

    const isAvailable = (groomer) => {
        return (
            groomer.is_available === true ||
            groomer.is_available === 1 ||
            groomer.is_available === '1'
        )
    }

    const handleApproval = async (id, action) => {
        const actionName = action === 'approve' ? 'approve' : 'reject'

        if (!window.confirm(`Are you sure you want to ${actionName} this application?`)) {
            return
        }

        try {
            setProcessingId(id)
            setError('')
            setMessage('')

            const response = await api.patch(`/groomers/${id}/${action}`)

            setMessage(
                response.data.message ||
                'Application updated successfully.'
            )

            await fetchGroomers()
        } catch (err) {
            console.error(err)
            setError(
                err.response?.data?.message ||
                `Failed to ${actionName} application.`
            )
        } finally {
            setProcessingId(null)
        }
    }

    // Close or reopen a groomer's availability
    const handleAvailability = async (groomer) => {
        const currentlyAvailable = isAvailable(groomer)
        const newAvailability = !currentlyAvailable

        const actionName = newAvailability
            ? 'reopen'
            : 'close'

        const confirmed = window.confirm(
            newAvailability
                ? `Are you sure you want to reopen ${groomer.user?.name || 'this groomer'}'s availability? They will be able to receive new appointments.`
                : `Are you sure you want to close ${groomer.user?.name || 'this groomer'}'s availability? They will no longer receive new appointments. Existing appointments will remain unchanged.`
        )

        if (!confirmed) return

        try {
            setProcessingId(groomer.id)
            setError('')
            setMessage('')

            const response = await api.patch(`/groomers/${groomer.id}`, {
                is_available: newAvailability
            })

            setMessage(
                response.data.message ||
                `Groomer availability ${actionName}ed successfully.`
            )

            await fetchGroomers()
        } catch (err) {
            console.error('Availability update error:', err)

            setError(
                err.response?.data?.message ||
                `Failed to ${actionName} groomer availability.`
            )
        } finally {
            setProcessingId(null)
        }
    }

    const pendingCount = groomers.filter(
        groomer => groomer.application_status === 'pending'
    ).length

    const approvedCount = groomers.filter(
        groomer => groomer.application_status === 'approved'
    ).length

    const rejectedCount = groomers.filter(
        groomer => groomer.application_status === 'rejected'
    ).length

    const availableCount = groomers.filter(
        groomer =>
            groomer.application_status === 'approved' &&
            isAvailable(groomer)
    ).length

    const unavailableCount = groomers.filter(
        groomer =>
            groomer.application_status === 'approved' &&
            !isAvailable(groomer)
    ).length

    const statusStyle = (status) => {
        const styles = {
            pending: {
                backgroundColor: '#fff3cd',
                color: '#856404'
            },
            approved: {
                backgroundColor: '#d4edda',
                color: '#155724'
            },
            rejected: {
                backgroundColor: '#f8d7da',
                color: '#721c24'
            }
        }

        return {
            padding: '6px 12px',
            borderRadius: '20px',
            fontWeight: 'bold',
            fontSize: '12px',
            display: 'inline-block',
            ...(styles[status] || {
                backgroundColor: '#eee',
                color: '#333'
            })
        }
    }

    const availabilityStyle = (available) => ({
        padding: '6px 12px',
        borderRadius: '20px',
        fontWeight: 'bold',
        fontSize: '12px',
        display: 'inline-block',
        backgroundColor: available ? '#d4edda' : '#f8d7da',
        color: available ? '#155724' : '#721c24'
    })

    const cellStyle = {
        padding: '12px',
        border: '1px solid #ddd',
        textAlign: 'left',
        verticalAlign: 'top',
        overflowWrap: 'anywhere'
    }

    const availabilityButton = (groomer) => {
        const available = isAvailable(groomer)
        const processing = processingId === groomer.id

        return (
            <button
                type="button"
                onClick={() => handleAvailability(groomer)}
                disabled={processing}
                style={{
                    ...availabilityToggleButton,
                    backgroundColor: available ? '#dc3545' : '#198754',
                    opacity: processing ? 0.6 : 1,
                    cursor: processing ? 'not-allowed' : 'pointer'
                }}
            >
                {processing
                    ? 'Please wait...'
                    : available
                        ? 'Close Availability'
                        : 'Reopen Availability'}
            </button>
        )
    }

    return (
        <div className="groomers-page">
            <style>{`
                .groomers-page {
                    padding: clamp(12px, 3vw, 25px);
                    width: 100%;
                    max-width: 100%;
                    min-width: 0;
                    box-sizing: border-box;
                }

                .groomers-page * {
                    box-sizing: border-box;
                }

                .groomers-summary {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 15px;
                    margin: 20px 0;
                }

                .groomers-summary-card {
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 10px;
                    padding: 15px 20px;
                    min-width: 0;
                }

                .groomers-desktop {
                    width: 100%;
                    overflow-x: auto;
                    background: white;
                    border-radius: 10px;
                }

                .groomers-mobile {
                    display: none;
                }

                .groomer-card {
                    background: white;
                    border: 1px solid #e5e7eb;
                    border-radius: 12px;
                    padding: 16px;
                    min-width: 0;
                    overflow-wrap: anywhere;
                    box-shadow: 0 2px 6px rgba(0,0,0,0.05);
                }

                .groomer-card p {
                    margin: 10px 0;
                    line-height: 1.5;
                    overflow-wrap: anywhere;
                }

                .groomer-card-actions {
                    display: flex;
                    gap: 10px;
                    margin-top: 16px;
                }

                .groomer-card-actions button {
                    flex: 1;
                    min-width: 0;
                    padding: 12px 8px;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: bold;
                }

                .groomer-refresh {
                    background: #198754;
                    color: white;
                    border: none;
                    padding: 11px 16px;
                    border-radius: 6px;
                    cursor: pointer;
                }

                @media (max-width: 768px) {
                    .groomers-summary {
                        grid-template-columns: 1fr;
                        gap: 10px;
                    }

                    .groomers-summary-card {
                        padding: 12px 16px;
                    }

                    .groomers-summary-card h3 {
                        margin: 0 0 5px;
                    }

                    .groomers-summary-card h2 {
                        margin: 0;
                    }

                    .groomers-desktop {
                        display: none;
                    }

                    .groomers-mobile {
                        display: grid;
                        grid-template-columns: minmax(0, 1fr);
                        gap: 14px;
                    }

                    .groomer-card-actions {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                    }

                    .groomer-refresh {
                        width: 100%;
                    }
                }

                @media (max-width: 360px) {
                    .groomer-card-actions {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>

            <h1 style={{ marginTop: 0, overflowWrap: 'anywhere' }}>
                Groomer Applications
            </h1>

            <p>
                Review applications and manage groomer availability.
            </p>

            {/* Application Summary */}
            <div className="groomers-summary">
                <div className="groomers-summary-card">
                    <h3>Pending</h3>
                    <h2>{pendingCount}</h2>
                </div>

                <div className="groomers-summary-card">
                    <h3>Approved</h3>
                    <h2>{approvedCount}</h2>
                </div>

                <div className="groomers-summary-card">
                    <h3>Rejected</h3>
                    <h2>{rejectedCount}</h2>
                </div>

                <div className="groomers-summary-card">
                    <h3>Available Groomers</h3>
                    <h2 style={{ color: '#198754' }}>
                        {availableCount}
                    </h2>
                </div>

                <div className="groomers-summary-card">
                    <h3>Unavailable Groomers</h3>
                    <h2 style={{ color: '#dc3545' }}>
                        {unavailableCount}
                    </h2>
                </div>
            </div>

            {/* Availability Information */}
            <div style={{
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                color: '#1e40af',
                padding: '14px',
                borderRadius: '8px',
                marginBottom: '18px',
                lineHeight: 1.6
            }}>
                <strong>Availability Management</strong>
                <p style={{ margin: '6px 0 0' }}>
                    Closing a groomer's availability prevents new bookings.
                    Existing appointments will not be cancelled or changed.
                    Reopening availability allows new bookings again.
                </p>
            </div>

            {/* Success Message */}
            {message && (
                <p style={{
                    padding: '12px',
                    backgroundColor: '#d4edda',
                    color: '#155724',
                    borderRadius: '6px',
                    overflowWrap: 'anywhere'
                }}>
                    {message}
                </p>
            )}

            {/* Error Message */}
            {error && (
                <p style={{
                    padding: '12px',
                    backgroundColor: '#f8d7da',
                    color: '#721c24',
                    borderRadius: '6px',
                    overflowWrap: 'anywhere'
                }}>
                    {error}
                </p>
            )}

            {loading ? (
                <p>Loading groomer applications...</p>
            ) : groomers.length === 0 ? (
                <p style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '10px',
                    textAlign: 'center'
                }}>
                    No groomer applications found.
                </p>
            ) : (
                <>
                    {/* Desktop Table */}
                    <div className="groomers-desktop">
                        <table style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            backgroundColor: 'white'
                        }}>
                            <thead>
                                <tr style={{ background: '#f8fafc' }}>
                                    {[
                                        'ID',
                                        'Name',
                                        'Email',
                                        'Phone',
                                        'Specialization',
                                        'Application Status',
                                        'Availability',
                                        'Action'
                                    ].map(heading => (
                                        <th key={heading} style={cellStyle}>
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {groomers.map(groomer => {
                                    const available = isAvailable(groomer)

                                    return (
                                        <tr key={groomer.id}>
                                            <td style={cellStyle}>
                                                {groomer.id}
                                            </td>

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
                                                <span style={statusStyle(groomer.application_status)}>
                                                    {groomer.application_status?.toUpperCase() || 'UNKNOWN'}
                                                </span>
                                            </td>

                                            <td style={cellStyle}>
                                                <span style={availabilityStyle(available)}>
                                                    {available ? 'AVAILABLE' : 'UNAVAILABLE'}
                                                </span>
                                            </td>

                                            <td style={cellStyle}>
                                                {groomer.application_status === 'pending' ? (
                                                    <div style={{
                                                        display: 'flex',
                                                        gap: '8px',
                                                        flexWrap: 'wrap'
                                                    }}>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleApproval(groomer.id, 'approve')}
                                                            disabled={processingId === groomer.id}
                                                            style={approveButton}
                                                        >
                                                            {processingId === groomer.id
                                                                ? 'Please wait...'
                                                                : 'Approve'}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleApproval(groomer.id, 'reject')}
                                                            disabled={processingId === groomer.id}
                                                            style={rejectButton}
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : groomer.application_status === 'approved' ? (
                                                    availabilityButton(groomer)
                                                ) : (
                                                    <span style={{ color: '#666' }}>
                                                        Already reviewed
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Application Cards */}
                    <div className="groomers-mobile">
                        {groomers.map(groomer => {
                            const available = isAvailable(groomer)

                            return (
                                <div key={groomer.id} className="groomer-card">
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '10px',
                                        flexWrap: 'wrap',
                                        marginBottom: '14px'
                                    }}>
                                        <h3 style={{
                                            margin: 0,
                                            color: '#1e3a8a'
                                        }}>
                                            {groomer.user?.name || 'N/A'}
                                        </h3>

                                        <span style={{
                                            background: '#dbeafe',
                                            color: '#1d4ed8',
                                            padding: '5px 10px',
                                            borderRadius: '20px',
                                            fontSize: '12px',
                                            fontWeight: 'bold'
                                        }}>
                                            ID: {groomer.id}
                                        </span>
                                    </div>

                                    <p>
                                        <strong>Email:</strong>{' '}
                                        {groomer.user?.email || 'N/A'}
                                    </p>

                                    <p>
                                        <strong>Phone:</strong>{' '}
                                        {groomer.phone || 'N/A'}
                                    </p>

                                    <p>
                                        <strong>Specialization:</strong>{' '}
                                        {groomer.specialization || 'N/A'}
                                    </p>

                                    <p>
                                        <strong>Application Status:</strong>{' '}
                                        <span style={statusStyle(groomer.application_status)}>
                                            {groomer.application_status?.toUpperCase() || 'UNKNOWN'}
                                        </span>
                                    </p>

                                    <p>
                                        <strong>Availability:</strong>{' '}
                                        <span style={availabilityStyle(available)}>
                                            {available ? 'AVAILABLE' : 'UNAVAILABLE'}
                                        </span>
                                    </p>

                                    {groomer.application_status === 'pending' ? (
                                        <div className="groomer-card-actions">
                                            <button
                                                type="button"
                                                onClick={() => handleApproval(groomer.id, 'approve')}
                                                disabled={processingId === groomer.id}
                                                style={{
                                                    ...approveButton,
                                                    opacity: processingId === groomer.id ? 0.6 : 1
                                                }}
                                            >
                                                {processingId === groomer.id
                                                    ? 'Please wait...'
                                                    : 'Approve'}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleApproval(groomer.id, 'reject')}
                                                disabled={processingId === groomer.id}
                                                style={{
                                                    ...rejectButton,
                                                    opacity: processingId === groomer.id ? 0.6 : 1
                                                }}
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    ) : groomer.application_status === 'approved' ? (
                                        <div className="groomer-card-actions">
                                            {availabilityButton(groomer)}
                                        </div>
                                    ) : (
                                        <p style={{
                                            color: '#666',
                                            fontWeight: 'bold',
                                            marginTop: '15px'
                                        }}>
                                            Already reviewed
                                        </p>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </>
            )}

            {/* Refresh Button */}
            <button
                type="button"
                onClick={fetchGroomers}
                disabled={loading}
                className="groomer-refresh"
                style={{
                    marginTop: '20px',
                    opacity: loading ? 0.6 : 1,
                    cursor: loading ? 'not-allowed' : 'pointer'
                }}
            >
                {loading ? 'Refreshing...' : 'Refresh Applications'}
            </button>

            {lastRefreshed && (
                <p style={{
                    color: '#666',
                    fontSize: '13px',
                    marginTop: '8px'
                }}>
                    Last refreshed: {lastRefreshed}
                </p>
            )}
        </div>
    )
}

const approveButton = {
    backgroundColor: '#198754',
    color: 'white',
    border: 'none',
    padding: '9px 14px',
    borderRadius: '5px',
    cursor: 'pointer'
}

const rejectButton = {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '9px 14px',
    borderRadius: '5px',
    cursor: 'pointer'
}

const availabilityToggleButton = {
    color: 'white',
    border: 'none',
    padding: '9px 12px',
    borderRadius: '5px',
    fontWeight: 'bold',
    cursor: 'pointer',
    width: '100%',
    minWidth: '120px'
}

export default Groomers
