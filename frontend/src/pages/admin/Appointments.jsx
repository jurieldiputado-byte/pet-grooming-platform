import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import Modal from '../../components/Modal'
import {
  CheckIcon,
  CloseIcon,
  RefreshIcon,
  SearchIcon,
  UserCheckIcon,
} from '../../components/Icons'

function Appointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [eligibleGroomers, setEligibleGroomers] = useState([])
  const [selectedGroomer, setSelectedGroomer] = useState('')
  const [loadingGroomers, setLoadingGroomers] = useState(false)
  const [reassigning, setReassigning] = useState(false)

  const getAppointments = useCallback(async () => {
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
      console.error('Failed to load appointments:', err)
      setError(err.response?.data?.message || 'Unable to load appointments.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    const loadInitial = async () => {
      try {
        const response = await api.get('/appointments')
        if (!active) return

        const result = response.data
        const records = Array.isArray(result)
          ? result
          : result?.appointments || result?.data || []

        setAppointments(records)
      } catch (err) {
        if (!active) return
        console.error('Failed to load appointments:', err)
        setError(err.response?.data?.message || 'Unable to load appointments.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadInitial()

    return () => {
      active = false
    }
  }, [])

  const getStatus = (status) => String(status || '').toLowerCase()

  const canReassign = (appointment) => {
    const status = getStatus(appointment.status)
    return status === 'pending' || status === 'confirmed'
  }

  const getCustomerName = (appointment) =>
    appointment.user?.name ||
    appointment.customer?.name ||
    'Unknown customer'

  const getPetName = (appointment) =>
    appointment.pet?.name || 'Unknown pet'

  const getServiceName = (appointment) =>
    appointment.service?.name || 'Unknown service'

  const getGroomerName = (appointment) =>
    appointment.groomer_profile?.user?.name ||
    appointment.groomerProfile?.user?.name ||
    appointment.groomer?.name ||
    'Not assigned'

  const formatDate = (date) => {
    if (!date) return 'Not specified'

    const parsed = new Date(`${String(date).slice(0, 10)}T00:00:00`)

    return Number.isNaN(parsed.getTime())
      ? date
      : parsed.toLocaleDateString('en-PH', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
  }

  const formatTime = (time) => {
    if (!time) return 'Not specified'

    const parts = String(time).split(':')

    if (parts.length < 2) return time

    const date = new Date()
    date.setHours(Number(parts[0]), Number(parts[1]), 0, 0)

    return date.toLocaleTimeString('en-PH', {
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const searchText = search.toLowerCase()

      const matchesSearch = [
        getCustomerName(appointment),
        getPetName(appointment),
        getServiceName(appointment),
        getGroomerName(appointment),
        String(appointment.id),
      ].some((value) => String(value).toLowerCase().includes(searchText))

      const matchesStatus =
        statusFilter === 'all' ||
        getStatus(appointment.status) === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [appointments, search, statusFilter])

  const updateStatus = async (appointment, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this appointment to ${newStatus.replace('_', ' ')}?`
    )

    if (!confirmed) return

    try {
      setMessage('')
      setError('')

      await api.patch(`/appointments/${appointment.id}/status`, {
        status: newStatus,
      })

      setMessage('Appointment status updated successfully.')
      await getAppointments()
    } catch (err) {
      console.error('Status update failed:', err)
      setError(
        err.response?.data?.message || 'Failed to update appointment status.'
      )
    }
  }

  const openReassignModal = async (appointment) => {
    if (!canReassign(appointment)) {
      setError('Only pending or confirmed appointments can be reassigned.')
      return
    }

    setSelectedAppointment(appointment)
    setEligibleGroomers([])
    setSelectedGroomer('')
    setMessage('')
    setError('')
    setLoadingGroomers(true)

    try {
      const response = await api.get(
        `/appointments/${appointment.id}/eligible-groomers`
      )

      const result = response.data

      const groomers = Array.isArray(result)
        ? result
        : result?.eligible_groomers ||
          result?.groomers ||
          result?.data ||
          []

      setEligibleGroomers(groomers)

      if (groomers.length === 0) {
        setError('No eligible groomers are available for this appointment.')
      }
    } catch (err) {
      console.error('Failed to load eligible groomers:', err)
      setError(
        err.response?.data?.message ||
          'Unable to load eligible groomers. Please try again.'
      )
    } finally {
      setLoadingGroomers(false)
    }
  }

  const closeReassignModal = () => {
    if (reassigning) return

    setSelectedAppointment(null)
    setEligibleGroomers([])
    setSelectedGroomer('')
  }

  const getGroomerProfileId = (groomer) =>
    groomer.id ??
    groomer.groomer_profile_id ??
    groomer.profile_id ??
    groomer.groomerProfile?.id

  const getEligibleGroomerName = (groomer) =>
    groomer.user?.name ||
    groomer.name ||
    groomer.groomer?.name ||
    'Unnamed groomer'

  const reassignGroomer = async () => {
    if (!selectedAppointment || !selectedGroomer) {
      setError('Please select a replacement groomer.')
      return
    }

    const confirmed = window.confirm(
      'Are you sure you want to reassign this appointment to the selected groomer?'
    )

    if (!confirmed) return

    try {
      setReassigning(true)
      setError('')
      setMessage('')

      await api.patch(
        `/appointments/${selectedAppointment.id}/reassign-groomer`,
        {
          groomer_profile_id: Number(selectedGroomer),
        }
      )

      setMessage('Groomer reassigned successfully.')

      setSelectedAppointment(null)
      setEligibleGroomers([])
      setSelectedGroomer('')

      await getAppointments()
    } catch (err) {
      console.error('Groomer reassignment failed:', err)
      setError(
        err.response?.data?.message ||
          'Failed to reassign groomer. Please check the groomer availability.'
      )
    } finally {
      setReassigning(false)
    }
  }

  return (
    <div className="pc-page">
      <PageHeader
        eyebrow="Bookings"
        title="Appointments"
        subtitle="Manage customer appointments and groomer assignments."
        actions={(
          <button
            type="button"
            onClick={getAppointments}
            disabled={loading}
            className="pc-btn pc-btn-outline"
          >
            <RefreshIcon size={16} />
            <span>Refresh</span>
          </button>
        )}
      />

      <AlertBanner variant="success" onClose={() => setMessage('')}>
        {message}
      </AlertBanner>

      <AlertBanner variant="error" onClose={() => setError('')}>
        {error}
      </AlertBanner>

      <div className="pc-card" style={{ padding: '16px 20px' }}>
        <div className="pc-filter-bar">
          <div className="pc-search-box">
            <span className="pc-search-icon">
              <SearchIcon size={16} />
            </span>
            <input
              type="text"
              className="pc-input pc-search-input"
              placeholder="Search customer, pet, service, groomer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="pc-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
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
          <div style={{ padding: '24px' }}>
            <LoadingState message="Loading appointments..." />
          </div>
        ) : (
          <div className="pc-table-wrap">
            <table className="pc-table" style={{ minWidth: '1050px' }}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Pet</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Groomer</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td
                      colSpan="9"
                      style={{
                        textAlign: 'center',
                        padding: '32px',
                        color: 'var(--pc-text-muted)',
                      }}
                    >
                      No appointments found.
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((appointment) => {
                    const status = getStatus(appointment.status)

                    return (
                      <tr key={appointment.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>#{appointment.id}</td>
                        <td>{getCustomerName(appointment)}</td>
                        <td><strong>{getPetName(appointment)}</strong></td>
                        <td>{getServiceName(appointment)}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {formatDate(appointment.appointment_date)}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {formatTime(appointment.start_time)}
                          {' - '}
                          {formatTime(appointment.end_time)}
                        </td>
                        <td>{getGroomerName(appointment)}</td>
                        <td>
                          <StatusBadge status={status} />
                        </td>
                        <td style={{ minWidth: '220px' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {status === 'pending' && (
                              <button
                                type="button"
                                className="pc-btn pc-btn-soft pc-btn-sm"
                                onClick={() => updateStatus(appointment, 'confirmed')}
                              >
                                <CheckIcon size={14} />
                                <span>Confirm</span>
                              </button>
                            )}

                            {(status === 'pending' || status === 'confirmed') && (
                              <button
                                type="button"
                                className="pc-btn pc-btn-danger pc-btn-sm"
                                onClick={() => updateStatus(appointment, 'cancelled')}
                              >
                                <CloseIcon size={14} />
                                <span>Cancel</span>
                              </button>
                            )}

                            {canReassign(appointment) && (
                              <button
                                type="button"
                                className="pc-btn pc-btn-forest pc-btn-sm"
                                onClick={() => openReassignModal(appointment)}
                              >
                                <UserCheckIcon size={14} />
                                <span>Reassign Groomer</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedAppointment)}
        onClose={closeReassignModal}
        disableBackdropClose={reassigning}
        title="Reassign Groomer"
        subtitle={
          selectedAppointment ? `Appointment #${selectedAppointment.id}` : ''
        }
        size="sm"
        footer={(
          <>
            <button
              type="button"
              onClick={closeReassignModal}
              disabled={reassigning}
              className="pc-btn pc-btn-secondary"
            >
              Close
            </button>

            <button
              type="button"
              onClick={reassignGroomer}
              disabled={
                reassigning ||
                loadingGroomers ||
                eligibleGroomers.length === 0 ||
                !selectedGroomer
              }
              className="pc-btn pc-btn-forest"
            >
              {reassigning ? 'Reassigning...' : 'Confirm Reassignment'}
            </button>
          </>
        )}
      >
        {selectedAppointment && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{
              background: 'var(--pc-cream)',
              border: '1px solid var(--pc-border)',
              padding: '14px 16px',
              borderRadius: 'var(--pc-radius-md)',
              fontSize: '13.5px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}>
              <div>
                <strong>Customer:</strong> {getCustomerName(selectedAppointment)}
              </div>
              <div>
                <strong>Pet:</strong> {getPetName(selectedAppointment)}
              </div>
              <div>
                <strong>Service:</strong> {getServiceName(selectedAppointment)}
              </div>
              <div>
                <strong>Current groomer:</strong> {getGroomerName(selectedAppointment)}
              </div>
            </div>

            <div className="pc-form-group">
              <label className="pc-label" htmlFor="reassign-groomer-select">
                Select replacement groomer
              </label>

              {loadingGroomers ? (
                <p style={{ color: 'var(--pc-text-muted)', margin: '6px 0 0', fontSize: '13.5px' }}>
                  Checking groomer availability...
                </p>
              ) : eligibleGroomers.length === 0 ? (
                <AlertBanner variant="warning">
                  No eligible replacement groomers were found.
                </AlertBanner>
              ) : (
                <select
                  id="reassign-groomer-select"
                  className="pc-select"
                  value={selectedGroomer}
                  onChange={(e) => setSelectedGroomer(e.target.value)}
                >
                  <option value="">Choose a groomer</option>
                  {eligibleGroomers.map((groomer) => {
                    const profileId = getGroomerProfileId(groomer)

                    return (
                      <option key={profileId} value={profileId}>
                        {getEligibleGroomerName(groomer)}
                      </option>
                    )
                  })}
                </select>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Appointments
