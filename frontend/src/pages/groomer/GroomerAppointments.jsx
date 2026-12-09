
import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import {
  CheckIcon,
  CloseIcon,
  RefreshIcon,
  SearchIcon,
} from '../../components/Icons'

function formatDate(date) {
  if (!date) return 'N/A'

  const [year, month, day] = String(date).slice(0, 10).split('-')

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatTime(time) {
  if (!time) return 'N/A'

  const [hours, minutes] = String(time).split(':')
  const date = new Date()

  date.setHours(Number(hours), Number(minutes), 0, 0)

  return date.toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function GroomerAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/appointments')

      const result = response.data
      const records = Array.isArray(result)
        ? result
        : result?.appointments || result?.data || []

      setAppointments(records)
    } catch (err) {
      console.error('Failed to load groomer appointments:', err)
      setError(
        err.response?.data?.message ||
        'Unable to load appointments. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const getStatus = (status) =>
    String(status || '').toLowerCase()

  const getCustomerName = (appointment) =>
    appointment.user?.name ||
    appointment.customer?.name ||
    'Unknown customer'

  const getPetName = (appointment) =>
    appointment.pet?.name || 'Unknown pet'

  const getServiceName = (appointment) =>
    appointment.service?.name || 'Unknown service'

  const counts = useMemo(() => ({
    total: appointments.length,
    pending: appointments.filter(
      (item) => getStatus(item.status) === 'pending'
    ).length,
    confirmed: appointments.filter(
      (item) => getStatus(item.status) === 'confirmed'
    ).length,
    inProgress: appointments.filter(
      (item) => getStatus(item.status) === 'in_progress'
    ).length,
    completed: appointments.filter(
      (item) => getStatus(item.status) === 'completed'
    ).length,
    cancelled: appointments.filter(
      (item) => getStatus(item.status) === 'cancelled'
    ).length,
  }), [appointments])

  const filteredAppointments = useMemo(() => {
    const searchText = search.trim().toLowerCase()

    return appointments.filter((appointment) => {
      const matchesSearch = [
        String(appointment.id),
        getCustomerName(appointment),
        getPetName(appointment),
        getServiceName(appointment),
      ].some((value) =>
        String(value).toLowerCase().includes(searchText)
      )

      const matchesStatus =
        statusFilter === 'all' ||
        getStatus(appointment.status) === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [appointments, search, statusFilter])

  const updateStatus = async (id, status) => {
    const messages = {
      confirmed: 'Appointment confirmed successfully!',
      in_progress: 'Grooming has started successfully!',
      completed: 'Appointment completed successfully!',
      cancelled: 'Appointment cancelled successfully!',
    }

    if (
      status === 'cancelled' &&
      !window.confirm(
        'Are you sure you want to cancel this appointment?'
      )
    ) {
      return
    }

    try {
      setUpdatingId(id)
      setError('')
      setSuccess('')

      await api.patch(`/appointments/${id}/status`, {
        status,
      })

      setSuccess(
        messages[status] || 'Appointment updated successfully!'
      )

      await fetchAppointments()
    } catch (err) {
      console.error('Appointment status update failed:', err)

      setError(
        err.response?.data?.message ||
        'Unable to update appointment status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const renderActions = (appointment) => {
    const status = getStatus(appointment.status)
    const isUpdating = updatingId === appointment.id

    if (status === 'pending') {
      return (
        <div className="groomer-appointment-actions">
          <button
            type="button"
            className="pc-btn pc-btn-soft pc-btn-sm"
            disabled={isUpdating}
            onClick={() => updateStatus(appointment.id, 'confirmed')}
          >
            <CheckIcon size={14} />
            {isUpdating ? 'Updating...' : 'Confirm'}
          </button>

          <button
            type="button"
            className="pc-btn pc-btn-danger pc-btn-sm"
            disabled={isUpdating}
            onClick={() => updateStatus(appointment.id, 'cancelled')}
          >
            <CloseIcon size={14} />
            Cancel
          </button>
        </div>
      )
    }

    if (status === 'confirmed') {
      return (
        <div className="groomer-appointment-actions">
          <button
            type="button"
            className="pc-btn pc-btn-forest pc-btn-sm"
            disabled={isUpdating}
            onClick={() => updateStatus(appointment.id, 'in_progress')}
          >
            {isUpdating ? 'Updating...' : 'Start Grooming'}
          </button>

          <button
            type="button"
            className="pc-btn pc-btn-danger pc-btn-sm"
            disabled={isUpdating}
            onClick={() => updateStatus(appointment.id, 'cancelled')}
          >
            <CloseIcon size={14} />
            Cancel
          </button>
        </div>
      )
    }

    if (status === 'in_progress') {
      return (
        <button
          type="button"
          className="pc-btn pc-btn-soft pc-btn-sm"
          disabled={isUpdating}
          onClick={() => updateStatus(appointment.id, 'completed')}
        >
          <CheckIcon size={14} />
          {isUpdating ? 'Updating...' : 'Complete Grooming'}
        </button>
      )
    }

    if (status === 'completed') {
      return (
        <span className="groomer-finished-label">
          <CheckIcon size={15} />
          Finished
        </span>
      )
    }

    if (status === 'cancelled') {
      return (
        <span className="groomer-cancelled-label">
          Cancelled
        </span>
      )
    }

    return <span className="groomer-muted-label">No actions</span>
  }

  const summaryCards = [
    {
      label: 'Total Appointments',
      value: counts.total,
      color: '#315c46',
      background: '#edf4ee',
    },
    {
      label: 'Pending',
      value: counts.pending,
      color: '#a66a17',
      background: '#fff5e5',
    },
    {
      label: 'Confirmed',
      value: counts.confirmed,
      color: '#386b91',
      background: '#edf5fa',
    },
    {
      label: 'In Progress',
      value: counts.inProgress,
      color: '#72539a',
      background: '#f3eff9',
    },
    {
      label: 'Completed',
      value: counts.completed,
      color: '#34734d',
      background: '#edf6ef',
    },
  ]

  return (
    <div className="pc-page groomer-appointments-page">
      <style>{`
        .groomer-appointment-summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(155px, 1fr));
          gap: 14px;
        }

        .groomer-appointment-stat {
          background: #fff;
          border: 1px solid var(--pc-border, #e7e9e2);
          border-radius: 14px;
          padding: 18px;
          min-width: 0;
          box-shadow: 0 2px 8px rgba(35, 55, 40, 0.035);
        }

        .groomer-appointment-stat-value {
          font-size: 27px;
          font-weight: 750;
          line-height: 1.2;
          margin-bottom: 7px;
        }

        .groomer-appointment-stat-label {
          color: var(--pc-text-muted, #788078);
          font-size: 12px;
          font-weight: 600;
        }

        .groomer-appointment-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          flex-wrap: wrap;
        }

        .groomer-appointment-search {
          position: relative;
          flex: 1;
          min-width: 220px;
        }

        .groomer-appointment-search input {
          width: 100%;
          box-sizing: border-box;
          padding-left: 40px;
        }

        .groomer-appointment-search-icon {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--pc-text-muted, #788078);
          pointer-events: none;
          display: flex;
        }

        .groomer-appointment-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          min-width: 155px;
        }

        .groomer-finished-label,
        .groomer-cancelled-label,
        .groomer-muted-label {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          font-weight: 650;
          white-space: nowrap;
        }

        .groomer-finished-label {
          color: #34734d;
        }

        .groomer-cancelled-label {
          color: #b44d45;
        }

        .groomer-muted-label {
          color: var(--pc-text-muted, #788078);
        }

        .groomer-appointment-pet {
          font-weight: 700;
          color: var(--pc-forest, #315c46);
        }

        .groomer-appointment-id {
          color: var(--pc-text-muted, #788078);
          font-weight: 650;
        }

        .groomer-appointment-mobile {
          display: none;
        }

        @media (max-width: 700px) {
          .groomer-appointment-summary {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .groomer-appointment-stat {
            padding: 14px;
          }

          .groomer-appointment-stat-value {
            font-size: 23px;
          }

          .groomer-appointment-toolbar {
            align-items: stretch;
          }

          .groomer-appointment-search {
            min-width: 100%;
          }

          .groomer-appointment-toolbar .pc-select {
            width: 100%;
          }
        }
      `}</style>

      <PageHeader
        eyebrow="Groomer Workspace"
        title="My Appointments"
        subtitle="View and manage your assigned grooming appointments."
        actions={
          <button
            type="button"
            onClick={fetchAppointments}
            disabled={loading}
            className="pc-btn pc-btn-outline"
          >
            <RefreshIcon size={16} />
            <span>Refresh</span>
          </button>
        }
      />

      {success && (
        <AlertBanner
          variant="success"
          onClose={() => setSuccess('')}
        >
          {success}
        </AlertBanner>
      )}

      {error && (
        <AlertBanner
          variant="error"
          onClose={() => setError('')}
        >
          {error}
        </AlertBanner>
      )}

      <div className="groomer-appointment-summary">
        {summaryCards.map((card) => (
          <div className="groomer-appointment-stat" key={card.label}>
            <div
              className="groomer-appointment-stat-value"
              style={{ color: card.color }}
            >
              {card.value}
            </div>
            <div className="groomer-appointment-stat-label">
              {card.label}
            </div>
          </div>
        ))}
      </div>

      <div
        className="pc-card"
        style={{ padding: '18px 20px' }}
      >
        <div className="groomer-appointment-toolbar">
          <div className="groomer-appointment-search">
            <span className="groomer-appointment-search-icon">
              <SearchIcon size={17} />
            </span>

            <input
              type="text"
              className="pc-input"
              placeholder="Search customer, pet, service, or ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="pc-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            style={{ minWidth: '175px' }}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="pc-table-card">
        {loading ? (
          <div style={{ padding: '28px' }}>
            <LoadingState message="Loading your appointments..." />
          </div>
        ) : (
          <>
            <div
              style={{
                padding: '15px 20px',
                borderBottom: '1px solid var(--pc-border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--pc-text)' }}>
                Appointment List
              </div>

              <span
                style={{
                  color: 'var(--pc-text-muted)',
                  fontSize: '12px',
                }}
              >
                Showing {filteredAppointments.length} of {appointments.length} appointments
              </span>
            </div>

            {filteredAppointments.length === 0 ? (
              <div
                style={{
                  padding: '45px 20px',
                  textAlign: 'center',
                  color: 'var(--pc-text-muted)',
                }}
              >
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: 700,
                    color: 'var(--pc-text)',
                    marginBottom: '7px',
                  }}
                >
                  No appointments found
                </div>
                <div style={{ fontSize: '13px' }}>
                  Try changing your search or status filter.
                </div>
              </div>
            ) : (
              <div className="pc-table-wrap">
                <table
                  className="pc-table"
                  style={{ minWidth: '1050px' }}
                >
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Customer</th>
                      <th>Pet</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAppointments.map((appointment) => {
                      const status = getStatus(appointment.status)

                      return (
                        <tr key={appointment.id}>
                          <td>
                            <span className="groomer-appointment-id">
                              #{appointment.id}
                            </span>
                          </td>

                          <td>{getCustomerName(appointment)}</td>

                          <td>
                            <span className="groomer-appointment-pet">
                              {getPetName(appointment)}
                            </span>
                          </td>

                          <td>{getServiceName(appointment)}</td>

                          <td style={{ whiteSpace: 'nowrap' }}>
                            {formatDate(appointment.appointment_date)}
                          </td>

                          <td style={{ whiteSpace: 'nowrap' }}>
                            {formatTime(appointment.start_time)}
                            {appointment.end_time
                              ? ` - ${formatTime(appointment.end_time)}`
                              : ''}
                          </td>

                          <td>
                            <StatusBadge status={status} />
                          </td>

                          <td>
                            {renderActions(appointment)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default GroomerAppointments
