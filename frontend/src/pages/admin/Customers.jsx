import { useEffect, useState } from 'react'
import api from '../../api/axios'

function Customers() {
    const [customers, setCustomers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [selectedCustomer, setSelectedCustomer] = useState(null)

    const fetchCustomers = async () => {
        try {
            const response = await api.get('/customers')
            setCustomers(response.data.customers || [])
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load customers.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCustomers()
    }, [])

    return (
        <div style={{ padding: '24px' }}>
            <h1>Customers Management</h1>
            <p>View and manage registered customers.</p>

            {loading && <p>Loading customers...</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

 {!loading && !error && (
    <>
        <input
            type="text"
            placeholder="Search customers by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
                padding: '10px',
                width: '300px',
                marginTop: '20px',
                marginBottom: '15px',
                border: '1px solid #ccc',
                borderRadius: '5px'
            }}
        />
                
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    marginTop: '20px'
                }}>
                    <thead>
                        <tr>
                            <th style={{ padding: '12px' }}>ID</th>
                            <th style={{ padding: '12px' }}>Name</th>
                            <th style={{ padding: '12px' }}>Email</th>
                            <th style={{ padding: '12px' }}>Role</th>
                            <th style={{ padding: '12px' }}>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {customers
    .filter((customer) =>
        customer.name.toLowerCase().includes(search.toLowerCase()) ||
        customer.email.toLowerCase().includes(search.toLowerCase())
    )
    .map((customer) => (
                            <tr key={customer.id}>
                                <td style={{ padding: '12px' }}>{customer.id}</td>
                                <td style={{ padding: '12px' }}>{customer.name}</td>
                                <td style={{ padding: '12px' }}>{customer.email}</td>
                                <td style={{ padding: '12px' }}>{customer.role}</td>
                                <td style={{ padding: '12px' }}>
    <button
        onClick={() => setSelectedCustomer(customer)}
        style={{
            padding: '7px 12px',
            backgroundColor: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
        }}
    >
        View Details
    </button>
</td>
                            </tr>
                        ))}

                        {customers.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ padding: '12px', textAlign: 'center' }}>
                                    No customers found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
                    {selectedCustomer && (
    <div style={{
        marginTop: '25px',
        padding: '20px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        backgroundColor: '#f9fafb'
    }}>
        <h2>Customer Details</h2>

        <p><strong>ID:</strong> {selectedCustomer.id}</p>
        <p><strong>Name:</strong> {selectedCustomer.name}</p>
        <p><strong>Email:</strong> {selectedCustomer.email}</p>
        <p><strong>Role:</strong> {selectedCustomer.role}</p>

        <h3>Registered Pets</h3>

        {selectedCustomer.pets?.length > 0 ? (
            selectedCustomer.pets.map((pet) => (
                <div
                    key={pet.id}
                    style={{
                        padding: '12px',
                        marginBottom: '10px',
                        backgroundColor: 'white',
                        border: '1px solid #ddd',
                        borderRadius: '6px'
                    }}
                >
                    <p><strong>Pet Name:</strong> {pet.name}</p>
                    <p><strong>Species:</strong> {pet.species}</p>
                    <p><strong>Breed:</strong> {pet.breed || 'N/A'}</p>
                    <p><strong>Gender:</strong> {pet.gender || 'N/A'}</p>
                    <p><strong>Birth Date:</strong> {pet.birth_date || 'N/A'}</p>
                </div>
            ))
        ) : (
            <p>No registered pets.</p>
            
        )}
                <h3>Appointment History</h3>

        {selectedCustomer.appointments?.length > 0 ? (
            selectedCustomer.appointments.map((appointment) => (
                <div
                    key={appointment.id}
                    style={{
                        padding: '12px',
                        marginBottom: '10px',
                        backgroundColor: 'white',
                        border: '1px solid #ddd',
                        borderRadius: '6px'
                    }}
                >
                    <p>
                        <strong>Appointment Date:</strong>{' '}
                        {appointment.appointment_date || 'N/A'}
                    </p>

                    <p>
                        <strong>Pet Name:</strong>{' '}
                        {appointment.pet?.name || 'N/A'}
                    </p>

                    <p>
                        <strong>Service:</strong>{' '}
                        {appointment.service?.name || 'N/A'}
                    </p>

                    <p>
                        <strong>Start Time:</strong>{' '}
                        {appointment.start_time || 'N/A'}
                    </p>

                    <p>
                        <strong>Status:</strong>{' '}
                        {appointment.status || 'N/A'}
                    </p>

                    <p>
                        <strong>Total Price:</strong>{' '}
                        ₱{appointment.total_price || 0}
                    </p>
                </div>
            ))
        ) : (
            <p>No appointment history.</p>
        )}

        <button
            onClick={() => setSelectedCustomer(null)}
            style={{
                padding: '8px 15px',
                backgroundColor: '#dc2626',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
            }}
        >
            Close Details
        </button>
    </div>
)}    </>
            )}
        </div>
    )
}

export default Customers