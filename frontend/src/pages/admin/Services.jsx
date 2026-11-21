import { useEffect, useState } from 'react'
import api from '../../api/axios'

function Services() {
    const [services, setServices] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)

    const [form, setForm] = useState({
        name: '',
        description: '',
        price: '',
        duration_minutes: '',
        is_active: true
    })

    useEffect(() => {
        fetchServices()
    }, [])

    const fetchServices = async () => {
        try {
            setLoading(true)
            const response = await api.get('/services')
            setServices(response.data.services || [])
        } catch (err) {
            setError('Failed to load services.')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target

        setForm({
            ...form,
            [name]: type === 'checkbox' ? checked : value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const data = {
                ...form,
                price: Number(form.price),
                duration_minutes: Number(form.duration_minutes)
            }

            if (editingId) {
                await api.put(`/services/${editingId}`, data)
                alert('Service updated successfully!')
            } else {
                await api.post('/services', data)
                alert('Service added successfully!')
            }

            resetForm()
            fetchServices()
        } catch (err) {
            console.error(err)
            alert(err.response?.data?.message || 'Failed to save service.')
        }
    }

    const handleEdit = (service) => {
        setForm({
            name: service.name,
            description: service.description || '',
            price: service.price,
            duration_minutes: service.duration_minutes,
            is_active: Boolean(service.is_active)
        })

        setEditingId(service.id)
        setShowForm(true)
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this service?')) {
            return
        }

        try {
            await api.delete(`/services/${id}`)
            alert('Service deleted successfully!')
            fetchServices()
        } catch (err) {
            console.error(err)
            alert(err.response?.data?.message || 'Failed to delete service.')
        }
    }

    const resetForm = () => {
        setForm({
            name: '',
            description: '',
            price: '',
            duration_minutes: '',
            is_active: true
        })

        setEditingId(null)
        setShowForm(false)
    }

    return (
        <div style={{ padding: '25px' }}>
            <h1>Services Management</h1>
            <p>Manage pet grooming services and prices.</p>

            <button
                onClick={() => {
                    resetForm()
                    setShowForm(true)
                }}
                style={{
                    padding: '10px 18px',
                    backgroundColor: '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    marginBottom: '20px'
                }}
            >
                + Add Service
            </button>

            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    style={{
                        backgroundColor: 'white',
                        padding: '20px',
                        marginBottom: '25px',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        maxWidth: '500px'
                    }}
                >
                    <h2>{editingId ? 'Edit Service' : 'Add New Service'}</h2>

                    <label>Service Name</label>
                    <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <label>Price (₱)</label>
                    <input
                        type="number"
                        name="price"
                        value={form.price}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        required
                        style={inputStyle}
                    />

                    <label>Duration (minutes)</label>
                    <input
                        type="number"
                        name="duration_minutes"
                        value={form.duration_minutes}
                        onChange={handleChange}
                        min="1"
                        required
                        style={inputStyle}
                    />

                    <label style={{ display: 'block', margin: '12px 0' }}>
                        <input
                            type="checkbox"
                            name="is_active"
                            checked={form.is_active}
                            onChange={handleChange}
                        />
                        {' '}Active Service
                    </label>

                    <button type="submit" style={saveButtonStyle}>
                        {editingId ? 'Update Service' : 'Save Service'}
                    </button>

                    <button
                        type="button"
                        onClick={resetForm}
                        style={cancelButtonStyle}
                    >
                        Cancel
                    </button>
                </form>
            )}

            {loading ? (
                <p>Loading services...</p>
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
                            <th style={cellStyle}>Service</th>
                            <th style={cellStyle}>Description</th>
                            <th style={cellStyle}>Price</th>
                            <th style={cellStyle}>Duration</th>
                            <th style={cellStyle}>Status</th>
                            <th style={cellStyle}>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {services.length > 0 ? (
                            services.map((service) => (
                                <tr key={service.id}>
                                    <td style={cellStyle}>{service.id}</td>
                                    <td style={cellStyle}>{service.name}</td>
                                    <td style={cellStyle}>
                                        {service.description || 'N/A'}
                                    </td>
                                    <td style={cellStyle}>
                                        ₱{Number(service.price).toFixed(2)}
                                    </td>
                                    <td style={cellStyle}>
                                        {service.duration_minutes} minutes
                                    </td>
                                    <td style={cellStyle}>
                                        {service.is_active ? 'Active' : 'Inactive'}
                                    </td>
                                    <td style={cellStyle}>
                                        <button onClick={() => handleEdit(service)}>
                                            Edit
                                        </button>
                                        {' '}
                                        <button onClick={() => handleDelete(service.id)}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" style={cellStyle}>
                                    No services found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}
        </div>
    )
}

const inputStyle = {
    display: 'block',
    width: '100%',
    padding: '10px',
    margin: '8px 0 15px',
    boxSizing: 'border-box'
}

const cellStyle = {
    padding: '12px',
    border: '1px solid #ddd',
    textAlign: 'left'
}

const saveButtonStyle = {
    padding: '10px 15px',
    backgroundColor: '#16a34a',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    marginRight: '10px'
}

const cancelButtonStyle = {
    padding: '10px 15px',
    backgroundColor: '#6b7280',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
}

export default Services