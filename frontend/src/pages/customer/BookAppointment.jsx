import { useEffect, useState } from 'react'
import api from '../../api/axios'

function BookAppointment() {
    const [pets, setPets] = useState([])
    const [services, setServices] = useState([])
    const [groomers, setGroomers] = useState([])
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const [form, setForm] = useState({
        pet_id: '',
        service_id: '',
        groomer_profile_id: '',
        appointment_date: '',
        start_time: '',
        notes: ''
    })

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [petsRes, servicesRes, groomersRes] = await Promise.all([
                    api.get('/pets'),
                    api.get('/services'),
                    api.get('/groomers')
                ])

                setPets(petsRes.data.pets || [])
                setServices(
                    (servicesRes.data.services || []).filter(service => service.is_active)
                )
                setGroomers(groomersRes.data.groomers || [])
            } catch (err) {
                setError('Unable to load booking information.')
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setMessage('')
        setError('')

       try {
    console.log('Booking form data:', form)

    await api.post('/appointments', form)

            setMessage('Appointment booked successfully!')

            setForm({
                pet_id: '',
                service_id: '',
                groomer_profile_id: '',
                appointment_date: '',
                start_time: '',
                notes: ''
            })
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to book appointment. Please check your information.'
            )
        }
    }

    if (loading) {
        return <div style={{ padding: '30px' }}>Loading booking information...</div>
    }

    return (
       <div style={{
    padding: '30px',
    maxWidth: '750px',
    width: '100%',
    margin: '0 auto',
}}>
            <h1>Book an Appointment</h1>
            <p>Schedule a grooming appointment for your pet.</p>

            {message && (
                <p style={{ color: 'green', background: '#e8f5e9', padding: '12px' }}>
                    {message}
                </p>
            )}

            {error && (
                <p style={{ color: 'red', background: '#ffebee', padding: '12px' }}>
                    {error}
                </p>
            )}

            <form onSubmit={handleSubmit} style={formStyle}>
                <label>Select Pet</label>
                <select
                    name="pet_id"
                    value={form.pet_id}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                >
                    <option value="">Choose your pet</option>
                    {pets.map(pet => (
                        <option key={pet.id} value={pet.id}>
                            {pet.name} ({pet.species})
                        </option>
                    ))}
                </select>

                <label>Select Grooming Service</label>
                <select
                    name="service_id"
                    value={form.service_id}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                >
                    <option value="">Choose a service</option>
                    {services.map(service => (
                        <option key={service.id} value={service.id}>
                            {service.name} - ₱{service.price} ({service.duration_minutes} minutes)
                        </option>
                    ))}
                </select>

                <label>Select Groomer</label>
                <select
                    name="groomer_profile_id"
                    value={form.groomer_profile_id}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                >
                    <option value="">Choose a groomer</option>
                    {groomers.map(groomer => (
                        <option key={groomer.id} value={groomer.id}>
                            {groomer.user?.name || 'Groomer'} - {groomer.specialization}
                        </option>
                    ))}
                </select>

                <label>Appointment Date</label>
                <input
                    type="date"
                    name="appointment_date"
                    value={form.appointment_date}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                    style={inputStyle}
                />

                <label>Start Time</label>
                <input
                    type="time"
                    name="start_time"
                    value={form.start_time}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                />

                <label>Additional Notes</label>
                <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Any special instructions for your pet?"
                    style={inputStyle}
                />

                <button type="submit" style={buttonStyle}>
                    Book Appointment
                </button>
            </form>
        </div>
    )
}

const formStyle = {
    background: '#fff',
    padding: '25px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
}

const inputStyle = {
    display: 'block',
    width: '100%',
    padding: '11px',
    margin: '8px 0 18px',
    boxSizing: 'border-box'
}

const buttonStyle = {
    width: '100%',
    padding: '12px',
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer'
}

export default BookAppointment