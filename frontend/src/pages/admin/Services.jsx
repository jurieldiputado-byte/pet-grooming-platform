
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
            setError('')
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
        <div className="services-page">
            <style>{`
                .services-page {
                    padding: clamp(12px, 3vw, 25px);
                    width: 100%;
                    max-width: 100%;
                    min-width: 0;
                    box-sizing: border-box;
                }

                .services-page * {
                    box-sizing: border-box;
                }

                .services-search-table {
                    width: 100%;
                    border-collapse: collapse;
                    background: white;
                }

                .services-desktop {
                    width: 100%;
                    overflow-x: auto;
                    background: white;
                    border-radius: 10px;
                }

                .services-mobile {
                    display: none;
                }

                .service-form {
                    width: 100%;
                    max-width: 550px;
                    background: white;
                    padding: 20px;
                    margin-bottom: 25px;
                    border: 1px solid #ddd;
                    border-radius: 10px;
                }

                .service-input {
                    display: block;
                    width: 100%;
                    padding: 12px;
                    margin: 8px 0 15px;
                    border: 1px solid #ccc;
                    border-radius: 6px;
                    font-size: 16px;
                }

                .service-actions {
                    display: flex;
                    gap: 8px;
                    flex-wrap: wrap;
                }

                .service-actions button {
                    padding: 9px 14px;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: 600;
                }

                .service-edit {
                    background: #dbeafe;
                    color: #1d4ed8;
                }

                .service-delete {
                    background: #fee2e2;
                    color: #b91c1c;
                }

                @media (max-width: 768px) {
                    .services-desktop {
                        display: none;
                    }

                    .services-mobile {
                        display: grid;
                        grid-template-columns: minmax(0, 1fr);
                        gap: 14px;
                    }

                    .service-form {
                        padding: 15px;
                    }

                    .service-mobile-card {
                        background: white;
                        border: 1px solid #e5e7eb;
                        border-radius: 12px;
                        padding: 16px;
                        min-width: 0;
                        overflow-wrap: anywhere;
                        box-shadow: 0 2px 6px rgba(0,0,0,0.05);
                    }

                    .service-actions {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        margin-top: 15px;
                    }

                    .service-actions button {
                        width: 100%;
                        padding: 12px 8px;
                    }

                    .service-save-buttons {
                        display: grid;
                        grid-template-columns: 1fr;
                        gap: 10px;
                    }

                    .service-save-buttons button {
                        width: 100%;
                        margin: 0 !important;
                    }
                }
            `}</style>

            <h1 style={{ marginTop: 0, overflowWrap: 'anywhere' }}>
                Services Management
            </h1>

            <p>Manage pet grooming services and prices.</p>

            <button
                onClick={() => {
                    resetForm()
                    setShowForm(true)
                }}
                style={{
                    padding: '12px 18px',
                    backgroundColor: '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    marginBottom: '20px',
                    fontWeight: 'bold'
                }}
            >
                + Add Service
            </button>

            {showForm && (
                <form onSubmit={handleSubmit} className="service-form">
                    <h2>{editingId ? 'Edit Service' : 'Add New Service'}</h2>

                    <label>Service Name</label>
                    <input
                        className="service-input"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />

                    <label>Description</label>
                    <textarea
                        className="service-input"
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        rows="3"
                    />

                    <label>Price (₱)</label>
                    <input
                        className="service-input"
                        type="number"
                        name="price"
                        value={form.price}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        required
                    />

                    <label>Duration (minutes)</label>
                    <input
                        className="service-input"
                        type="number"
                        name="duration_minutes"
                        value={form.duration_minutes}
                        onChange={handleChange}
                        min="1"
                        required
                    />

                    <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        margin: '12px 0 18px'
                    }}>
                        <input
                            type="checkbox"
                            name="is_active"
                            checked={form.is_active}
                            onChange={handleChange}
                        />
                        Active Service
                    </label>

                    <div className="service-save-buttons">
                        <button
                            type="submit"
                            style={saveButtonStyle}
                        >
                            {editingId ? 'Update Service' : 'Save Service'}
                        </button>

                        <button
                            type="button"
                            onClick={resetForm}
                            style={cancelButtonStyle}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {loading ? (
                <p>Loading services...</p>
            ) : error ? (
                <p style={{ color: '#dc2626' }}>{error}</p>
            ) : services.length === 0 ? (
                <p style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '10px',
                    textAlign: 'center'
                }}>
                    No services found.
                </p>
            ) : (
                <>
                    {/* Desktop table */}
                    <div className="services-desktop">
                        <table className="services-search-table">
                            <thead>
                                <tr style={{ background: '#f8fafc' }}>
                                    {['ID', 'Service', 'Description', 'Price', 'Duration', 'Status', 'Actions'].map((heading) => (
                                        <th key={heading} style={cellStyle}>
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {services.map((service) => (
                                    <tr key={service.id}>
                                        <td style={cellStyle}>{service.id}</td>
                                        <td style={cellStyle}>{service.name}</td>
                                        <td style={cellStyle}>{service.description || 'N/A'}</td>
                                        <td style={cellStyle}>₱{Number(service.price).toFixed(2)}</td>
                                        <td style={cellStyle}>{service.duration_minutes} minutes</td>
                                        <td style={cellStyle}>
                                            {service.is_active ? 'Active' : 'Inactive'}
                                        </td>
                                        <td style={cellStyle}>
                                            <div className="service-actions">
                                                <button
                                                    className="service-edit"
                                                    onClick={() => handleEdit(service)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="service-delete"
                                                    onClick={() => handleDelete(service.id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile service cards */}
                    <div className="services-mobile">
                        {services.map((service) => (
                            <div key={service.id} className="service-mobile-card">
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '10px',
                                    flexWrap: 'wrap'
                                }}>
                                    <h3 style={{
                                        margin: 0,
                                        color: '#1e3a8a'
                                    }}>
                                        {service.name}
                                    </h3>

                                    <span style={{
                                        background: '#dbeafe',
                                        color: '#1d4ed8',
                                        padding: '5px 10px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        fontWeight: 'bold'
                                    }}>
                                        ID: {service.id}
                                    </span>
                                </div>

                                <p style={{ marginTop: '14px' }}>
                                    <strong>Description:</strong> {service.description || 'N/A'}
                                </p>

                                <p>
                                    <strong>Price:</strong> ₱{Number(service.price).toFixed(2)}
                                </p>

                                <p>
                                    <strong>Duration:</strong> {service.duration_minutes} minutes
                                </p>

                                <p>
                                    <strong>Status:</strong>{' '}
                                    <span style={{
                                        color: service.is_active ? '#15803d' : '#dc2626',
                                        fontWeight: 'bold'
                                    }}>
                                        {service.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </p>

                                <div className="service-actions">
                                    <button
                                        className="service-edit"
                                        onClick={() => handleEdit(service)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="service-delete"
                                        onClick={() => handleDelete(service.id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}

const cellStyle = {
    padding: '12px',
    border: '1px solid #ddd',
    textAlign: 'left',
    overflowWrap: 'anywhere'
}

const saveButtonStyle = {
    padding: '11px 15px',
    backgroundColor: '#16a34a',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    marginRight: '10px'
}

const cancelButtonStyle = {
    padding: '11px 15px',
    backgroundColor: '#6b7280',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer'
}

export default Services
