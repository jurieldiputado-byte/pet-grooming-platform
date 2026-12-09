
import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import LoadingState from '../../components/LoadingState'
import EmptyState from '../../components/EmptyState'
import AlertBanner from '../../components/AlertBanner'
import Modal from '../../components/Modal'
import StatusBadge from '../../components/StatusBadge'
import {
  UsersIcon,
  HeartIcon,
  CalendarIcon,
  RefreshIcon,
  SearchIcon,
  UserIcon,
  PawIcon,
  ClipboardIcon,
} from '../../components/Icons'

function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState(null)

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/customers')
      setCustomers(response.data.customers || [])
    } catch (err) {
      console.error('Failed to load customers:', err)
      setError(
        err.response?.data?.message || 'Failed to load customers.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  const filteredCustomers = useMemo(() => {
    const searchText = search.trim().toLowerCase()

    if (!searchText) return customers

    return customers.filter((customer) =>
      [
        customer.name,
        customer.email,
        customer.role,
        String(customer.id),
      ].some((value) =>
        String(value || '').toLowerCase().includes(searchText)
      )
    )
  }, [customers, search])

  const totalPets = customers.reduce(
    (total, customer) => total + (customer.pets?.length || 0),
    0
  )

  const totalAppointments = customers.reduce(
    (total, customer) =>
      total + (customer.appointments?.length || 0),
    0
  )

  const formatDate = (date) => {
    if (!date) return 'N/A'

    const dateText = String(date).slice(0, 10)
    const parsed = new Date(`${dateText}T00:00:00`)

    if (Number.isNaN(parsed.getTime())) return dateText

    return parsed.toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const formatTime = (time) => {
    if (!time) return 'N/A'

    const parts = String(time).split(':')
    if (parts.length < 2) return time

    const date = new Date()
    date.setHours(Number(parts[0]), Number(parts[1]), 0, 0)

    return date.toLocaleTimeString('en-PH', {
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  const closeDetails = () => {
    setSelectedCustomer(null)
  }

  return (
    <div className="pc-page customers-page">
      <PageHeader
        eyebrow="Customer Management"
        title="Customers"
        subtitle="View registered customers, their pets, and appointment history."
        actions={
          <button
            type="button"
            className="pc-btn pc-btn-outline"
            onClick={fetchCustomers}
            disabled={loading}
          >
            <RefreshIcon size={16} />
            Refresh
          </button>
        }
      />

      {error && (
        <AlertBanner
          variant="error"
          onClose={() => setError('')}
        >
          {error}
        </AlertBanner>
      )}

      <div className="pc-stats-grid">
        <StatCard
          label="Total Customers"
          value={customers.length}
          description="Registered customer accounts"
          icon={<UsersIcon size={19} />}
          tone="sage"
        />

        <StatCard
          label="Registered Pets"
          value={totalPets}
          description="Pets belonging to customers"
          icon={<HeartIcon size={19} />}
          tone="forest"
        />

        <StatCard
          label="Total Appointments"
          value={totalAppointments}
          description="Appointments in customer records"
          icon={<CalendarIcon size={19} />}
          tone="cream"
        />
      </div>

      <section className="pc-card customers-list-card">
        <div className="pc-card-header">
          <div>
            <h2 className="pc-card-title">Registered Customers</h2>
            <p className="pc-card-subtitle">
              Search and view customer account information.
            </p>
          </div>

          <span className="pc-count-pill">
            {filteredCustomers.length} of {customers.length}
          </span>
        </div>

        <div className="pc-filter-bar customers-filter">
          <div className="pc-search-box">
            <span className="pc-search-icon">
              <SearchIcon size={17} />
            </span>

            <input
              type="text"
              className="pc-input pc-search-input"
              placeholder="Search by name, email, role, or ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {search && (
            <button
              type="button"
              className="pc-btn pc-btn-ghost"
              onClick={() => setSearch('')}
            >
              Clear Search
            </button>
          )}
        </div>

        {loading ? (
          <LoadingState message="Loading customer records..." />
        ) : error && customers.length === 0 ? (
          <EmptyState
            icon={<UsersIcon size={25} />}
            title="Unable to load customers"
            description="Please check your connection and try again."
            action={
              <button
                type="button"
                className="pc-btn pc-btn-primary"
                onClick={fetchCustomers}
              >
                Try Again
              </button>
            }
          />
        ) : filteredCustomers.length === 0 ? (
          <EmptyState
            icon={<UsersIcon size={25} />}
            title="No customers found"
            description={
              search
                ? 'Try another name, email address, or customer ID.'
                : 'There are currently no registered customers.'
            }
            action={
              search ? (
                <button
                  type="button"
                  className="pc-btn pc-btn-outline"
                  onClick={() => setSearch('')}
                >
                  Clear Search
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="pc-table-card customers-desktop-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Email Address</th>
                    <th>Role</th>
                    <th>Pets</th>
                    <th>Appointments</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <span className="customer-id-text">
                          #{customer.id}
                        </span>
                      </td>

                      <td>
                        <div className="customer-name-cell">
                          <div className="customer-avatar">
                            <UserIcon size={17} />
                          </div>
                          <strong>{customer.name || 'Unnamed Customer'}</strong>
                        </div>
                      </td>

                      <td>{customer.email || 'No email'}</td>

                      <td>
                        <StatusBadge
                          status={customer.role || 'customer'}
                          label={customer.role || 'Customer'}
                        />
                      </td>

                      <td>{customer.pets?.length || 0}</td>

                      <td>{customer.appointments?.length || 0}</td>

                      <td>
                        <button
                          type="button"
                          className="pc-btn pc-btn-soft pc-btn-sm"
                          onClick={() => setSelectedCustomer(customer)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="customers-mobile-list">
              {filteredCustomers.map((customer) => (
                <article
                  className="customer-mobile-card"
                  key={customer.id}
                >
                  <div className="customer-mobile-top">
                    <div className="customer-mobile-identity">
                      <div className="customer-avatar">
                        <UserIcon size={18} />
                      </div>

                      <div>
                        <span className="customer-id-text">
                          Customer #{customer.id}
                        </span>
                        <h3>{customer.name || 'Unnamed Customer'}</h3>
                      </div>
                    </div>

                    <StatusBadge
                      status={customer.role || 'customer'}
                      label={customer.role || 'Customer'}
                    />
                  </div>

                  <p className="customer-mobile-email">
                    {customer.email || 'No email address'}
                  </p>

                  <div className="customer-mobile-stats">
                    <span>
                      <PawIcon size={15} />
                      {customer.pets?.length || 0} Pets
                    </span>

                    <span>
                      <CalendarIcon size={15} />
                      {customer.appointments?.length || 0} Appointments
                    </span>
                  </div>

                  <button
                    type="button"
                    className="pc-btn pc-btn-primary customer-mobile-button"
                    onClick={() => setSelectedCustomer(customer)}
                  >
                    View Customer Details
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <Modal
        isOpen={Boolean(selectedCustomer)}
        onClose={closeDetails}
        title="Customer Details"
        subtitle={
          selectedCustomer
            ? `Customer account #${selectedCustomer.id}`
            : ''
        }
        size="lg"
        footer={
          <button
            type="button"
            className="pc-btn pc-btn-primary"
            onClick={closeDetails}
          >
            Close Details
          </button>
        }
      >
        {selectedCustomer && (
          <div className="customer-details-content">
            <section className="customer-detail-section">
              <div className="customer-detail-heading">
                <span className="customer-detail-icon">
                  <UserIcon size={18} />
                </span>
                <div>
                  <h4>Personal Information</h4>
                  <p>Registered customer account details</p>
                </div>
              </div>

              <div className="customer-info-grid">
                <div>
                  <span>Customer ID</span>
                  <strong>#{selectedCustomer.id}</strong>
                </div>

                <div>
                  <span>Full Name</span>
                  <strong>{selectedCustomer.name || 'N/A'}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{selectedCustomer.email || 'N/A'}</strong>
                </div>

                <div>
                  <span>Role</span>
                  <strong className="capitalize">
                    {selectedCustomer.role || 'Customer'}
                  </strong>
                </div>
              </div>
            </section>

            <section className="customer-detail-section">
              <div className="customer-detail-heading">
                <span className="customer-detail-icon">
                  <HeartIcon size={18} />
                </span>
                <div>
                  <h4>Registered Pets</h4>
                  <p>
                    {selectedCustomer.pets?.length || 0} registered pet(s)
                  </p>
                </div>
              </div>

              {selectedCustomer.pets?.length > 0 ? (
                <div className="customer-detail-list">
                  {selectedCustomer.pets.map((pet) => (
                    <article className="customer-detail-card" key={pet.id}>
                      <div className="customer-detail-card-title">
                        <div className="customer-avatar customer-avatar--pet">
                          <PawIcon size={17} />
                        </div>
                        <div>
                          <strong>{pet.name || 'Unnamed Pet'}</strong>
                          <span>
                            {pet.species || 'Species not specified'}
                          </span>
                        </div>
                      </div>

                      <div className="customer-info-grid">
                        <div>
                          <span>Breed</span>
                          <strong>{pet.breed || 'N/A'}</strong>
                        </div>

                        <div>
                          <span>Gender</span>
                          <strong>{pet.gender || 'N/A'}</strong>
                        </div>

                        <div>
                          <span>Birth Date</span>
                          <strong>{formatDate(pet.birth_date)}</strong>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="customer-detail-empty">
                  No registered pets for this customer.
                </p>
              )}
            </section>

            <section className="customer-detail-section">
              <div className="customer-detail-heading">
                <span className="customer-detail-icon">
                  <ClipboardIcon size={18} />
                </span>
                <div>
                  <h4>Appointment History</h4>
                  <p>
                    {selectedCustomer.appointments?.length || 0} appointment(s)
                    recorded
                  </p>
                </div>
              </div>

              {selectedCustomer.appointments?.length > 0 ? (
                <div className="customer-detail-list">
                  {selectedCustomer.appointments.map((appointment) => (
                    <article
                      className="customer-detail-card"
                      key={appointment.id}
                    >
                      <div className="customer-appointment-top">
                        <strong>
                          Appointment #{appointment.id}
                        </strong>

                        <StatusBadge
                          status={appointment.status || 'unknown'}
                        />
                      </div>

                      <div className="customer-info-grid">
                        <div>
                          <span>Appointment Date</span>
                          <strong>
                            {formatDate(appointment.appointment_date)}
                          </strong>
                        </div>

                        <div>
                          <span>Start Time</span>
                          <strong>
                            {formatTime(appointment.start_time)}
                          </strong>
                        </div>

                        <div>
                          <span>Pet Name</span>
                          <strong>
                            {appointment.pet?.name || 'N/A'}
                          </strong>
                        </div>

                        <div>
                          <span>Service</span>
                          <strong>
                            {appointment.service?.name || 'N/A'}
                          </strong>
                        </div>

                        <div>
                          <span>Total Price</span>
                          <strong>
                            ₱{Number(appointment.total_price || 0).toFixed(2)}
                          </strong>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="customer-detail-empty">
                  No appointment history for this customer.
                </p>
              )}
            </section>
          </div>
        )}
      </Modal>

      <style>{`
        .customers-page {
          min-width: 0;
        }

        .customers-list-card {
          min-width: 0;
        }

        .pc-count-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 6px 12px;
          border-radius: var(--pc-radius-pill);
          background: var(--pc-sage-soft);
          color: var(--pc-forest);
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .customers-filter {
          margin-bottom: 18px;
        }

        .customers-desktop-table {
          overflow-x: auto;
        }

        .customers-desktop-table table {
          min-width: 760px;
        }

        .customer-id-text {
          color: var(--pc-text-muted);
          font-size: 12px;
          font-weight: 600;
        }

        .customer-name-cell,
        .customer-mobile-identity {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }

        .customer-name-cell strong {
          overflow-wrap: anywhere;
        }

        .customer-avatar {
          width: 36px;
          height: 36px;
          border-radius: 12px;
          background: var(--pc-sage-soft);
          color: var(--pc-forest);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .customer-avatar--pet {
          background: var(--pc-cream);
          color: var(--pc-forest);
        }

        .customers-mobile-list {
          display: none;
        }

        .customer-details-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .customer-detail-section {
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .customer-detail-heading {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .customer-detail-icon {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--pc-forest);
          background: var(--pc-sage-soft);
          flex-shrink: 0;
        }

        .customer-detail-heading h4 {
          margin: 0;
          font-size: 15px;
        }

        .customer-detail-heading p {
          margin: 3px 0 0;
          color: var(--pc-text-muted);
          font-size: 12px;
        }

        .customer-info-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .customer-info-grid > div {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 12px;
          border: 1px solid var(--pc-border);
          border-radius: var(--pc-radius-md);
          background: var(--pc-surface);
        }

        .customer-info-grid span {
          color: var(--pc-text-muted);
          font-size: 11px;
          font-weight: 600;
        }

        .customer-info-grid strong {
          color: var(--pc-text);
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .capitalize {
          text-transform: capitalize;
        }

        .customer-detail-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .customer-detail-card {
          padding: 14px;
          border: 1px solid var(--pc-border);
          border-radius: var(--pc-radius-md);
          background: var(--pc-bg);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .customer-detail-card-title {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .customer-detail-card-title > div:last-child {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .customer-detail-card-title strong {
          font-size: 14px;
        }

        .customer-detail-card-title span {
          color: var(--pc-text-muted);
          font-size: 12px;
        }

        .customer-appointment-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }

        .customer-appointment-top > strong {
          font-size: 13px;
        }

        .customer-detail-empty {
          margin: 0;
          padding: 16px;
          border: 1px dashed var(--pc-border-strong);
          border-radius: var(--pc-radius-md);
          color: var(--pc-text-muted);
          text-align: center;
          font-size: 13px;
        }

        @media (max-width: 768px) {
          .customers-list-card {
            padding: 16px;
          }

          .customers-desktop-table {
            display: none;
          }

          .customers-mobile-list {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .customer-mobile-card {
            min-width: 0;
            padding: 15px;
            border: 1px solid var(--pc-border);
            border-radius: var(--pc-radius-lg);
            background: var(--pc-surface);
          }

          .customer-mobile-top {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 10px;
          }

          .customer-mobile-identity {
            align-items: flex-start;
          }

          .customer-mobile-identity h3 {
            margin: 3px 0 0;
            font-size: 15px;
            overflow-wrap: anywhere;
          }

          .customer-mobile-identity .customer-id-text {
            font-size: 11px;
          }

          .customer-mobile-email {
            margin: 13px 0;
            font-size: 13px;
            overflow-wrap: anywhere;
          }

          .customer-mobile-stats {
            display: flex;
            flex-wrap: wrap;
            gap: 14px;
            padding: 11px 0;
            border-top: 1px solid var(--pc-border);
            color: var(--pc-text-secondary);
            font-size: 12px;
          }

          .customer-mobile-stats span {
            display: inline-flex;
            align-items: center;
            gap: 5px;
          }

          .customer-mobile-button {
            width: 100%;
          }

          .customer-info-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 420px) {
          .customers-list-card {
            padding: 13px;
          }

          .customer-mobile-top {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  )
}

export default Customers
