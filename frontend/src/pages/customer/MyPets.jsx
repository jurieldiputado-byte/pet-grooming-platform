import { useEffect, useState } from 'react'
import api from '../../api/axios'

function MyPets() {
    const [pets, setPets] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [editingPet, setEditingPet] = useState(null)

    const [form, setForm] = useState({
        name: '',
        species: '',
        breed: '',
        gender: '',
        birth_date: '',
        notes: ''
    })

    const fetchPets = async () => {
        try {
            const response = await api.get('/pets')
            setPets(response.data.pets || [])
        } catch (err) {
            setError('Unable to load your pets.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchPets()
    }, [])

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            if (editingPet) {
                await api.put(`/pets/${editingPet.id}`, form)
                alert('Pet updated successfully!')
            } else {
                await api.post('/pets', form)
                alert('Pet added successfully!')
            }

            setForm({
                name: '',
                species: '',
                breed: '',
                gender: '',
                birth_date: '',
                notes: ''
            })

            setEditingPet(null)
            setShowForm(false)
            fetchPets()
        } catch (err) {
            alert(err.response?.data?.message || 'Something went wrong.')
        }
    }

    const handleEdit = (pet) => {
        setEditingPet(pet)
        setForm({
            name: pet.name || '',
            species: pet.species || '',
            breed: pet.breed || '',
            gender: pet.gender || '',
            birth_date: pet.birth_date
                ? pet.birth_date.slice(0, 10)
                : '',
            notes: pet.notes || ''
        })
        setShowForm(true)
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this pet?')) {
            return
        }

        try {
            await api.delete(`/pets/${id}`)
            alert('Pet deleted successfully!')
            fetchPets()
        } catch (err) {
            alert(err.response?.data?.message || 'Unable to delete pet.')
        }
    }

    if (loading) {
        return <div style={{ padding: '30px' }}>Loading pets...</div>
    }

    return (
        <div style={{ padding: '30px' }}>
            <h1>My Pets</h1>
            <p>View and manage your registered pets.</p>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            <button
                onClick={() => {
                    setEditingPet(null)
                    setForm({
                        name: '',
                        species: '',
                        breed: '',
                        gender: '',
                        birth_date: '',
                        notes: ''
                    })
                    setShowForm(!showForm)
                }}
                style={buttonStyle}
            >
                {showForm ? 'Close Form' : '+ Add New Pet'}
            </button>

            {showForm && (
                <form onSubmit={handleSubmit} style={formStyle}>
                    <h2>{editingPet ? 'Edit Pet' : 'Add New Pet'}</h2>

                    <input
                        name="name"
                        placeholder="Pet Name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                    />

                    <select
                        name="species"
                        value={form.species}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                    >
                        <option value="">Select Species</option>
                        <option value="Dog">Dog</option>
                        <option value="Cat">Cat</option>
                        <option value="Other">Other</option>
                    </select>

                    <input
                        name="breed"
                        placeholder="Breed"
                        value={form.breed}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <select
                        name="gender"
                        value={form.gender}
                        onChange={handleChange}
                        style={inputStyle}
                    >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>

                    <label>Birth Date</label>
                    <input
                        type="date"
                        name="birth_date"
                        value={form.birth_date}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <textarea
                        name="notes"
                        placeholder="Additional Notes"
                        value={form.notes}
                        onChange={handleChange}
                        style={inputStyle}
                    />

                    <button type="submit" style={buttonStyle}>
                        {editingPet ? 'Update Pet' : 'Save Pet'}
                    </button>
                </form>
            )}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: '20px',
                marginTop: '25px'
            }}>
                {pets.length === 0 ? (
                    <p>You haven't registered any pets yet.</p>
                ) : (
                    pets.map(pet => (
                        <div key={pet.id} style={cardStyle}>
                            <h2>{pet.name}</h2>
                            <p><strong>Species:</strong> {pet.species}</p>
                            <p><strong>Breed:</strong> {pet.breed || 'N/A'}</p>
                            <p><strong>Gender:</strong> {pet.gender || 'N/A'}</p>
                            <p><strong>Birth Date:</strong> {pet.birth_date || 'N/A'}</p>
                            <p><strong>Notes:</strong> {pet.notes || 'None'}</p>

                            <button
                                onClick={() => handleEdit(pet)}
                                style={buttonStyle}
                            >
                                Edit
                            </button>

                            <button
                                onClick={() => handleDelete(pet.id)}
                                style={{
                                    ...buttonStyle,
                                    background: '#dc3545',
                                    marginLeft: '8px'
                                }}
                            >
                                Delete
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

const cardStyle = {
    background: '#fff',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
}

const formStyle = {
    background: '#fff',
    padding: '20px',
    borderRadius: '10px',
    marginTop: '20px',
    maxWidth: '500px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
}

const inputStyle = {
    display: 'block',
    width: '100%',
    padding: '10px',
    margin: '10px 0',
    boxSizing: 'border-box'
}

const buttonStyle = {
    padding: '10px 16px',
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
}

export default MyPets