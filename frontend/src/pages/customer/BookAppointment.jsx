import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import EmptyState from '../../components/EmptyState'
import {
    ArrowRightIcon,
    CalendarIcon,
    CheckIcon,
    ClockIcon,
    PawIcon,
    ScissorsIcon,
} from '../../components/Icons'

function getLocalToday() {
    const today = new Date()
    return new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split('T')[0]
}

function BookAppointment() {
    const navigate = useNavigate()

    const [pets, setPets] = useState([])
    const [services, setServices] = useState([])
    const [slots, setSlots] = useState([])
    const [workingHours, setWorkingHours] = useState(null)

    const [loading, setLoading] = useState(true)
    const [slotsLoading, setSlotsLoading] = useState(false)
    const [booking, setBooking] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)
    const [assignedGroomer, setAssignedGroomer] = useState('')
    const [bookedAppointment, setBookedAppointment] = useState(null)
    const [bookedPetName, setBookedPetName] = useState('')

    const [form, setForm] = useState({
        pet_id: '',
        service_id: '',
        appointment_date: '',
        start_time: '',
        notes: ''
    })

    const [localToday] = useState(getLocalToday)

    useEffect(() => {
        const loadBookingData = async () => {
            try {
                setLoading(true)
                setError('')

                const petsResponse = await api.get('/pets')
                const customerPets = petsResponse.data.pets || []

                setPets(customerPets)

                if (customerPets.length === 0) {
                    navigate('/customer/pets?firstPet=1', {
                        replace: true
                    })
                    return
                }

                const servicesResponse = await api.get('/services')
                setServices(servicesResponse.data.services || [])

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load booking information. Please try again.'
                )
            } finally {
                setLoading(false)
            }
        }

        loadBookingData()
    }, [navigate])

    const handleChange = (e) => {
        const { name, value } = e.target

        setForm(prev => ({
            ...prev,
            [name]: value,
            ...(name === 'service_id' ||
                name === 'appointment_date'
                ? { start_time: '' }
                : {})
        }))

        setError('')

        if (
            name === 'service_id' ||
            name === 'appointment_date'
        ) {
            setSlots([])
            setWorkingHours(null)
        }
    }

    useEffect(() => {
        if (!form.service_id || !form.appointment_date) {
            return
        }

        let active = true

        const fetchAvailableSlots = async () => {
            try {
                setSlotsLoading(true)
                setError('')

                const response = await api.get('/appointment-available-slots', {
                    params: {
                        service_id: form.service_id,
                        appointment_date: form.appointment_date
                    }
                })

                if (!active) return
                setSlots(response.data.slots || [])
                setWorkingHours(response.data.working_hours || null)
            } catch (err) {
                if (!active) return
                setSlots([])
                setWorkingHours(null)

                setError(
                    err.response?.data?.message ||
                    'Unable to load available appointment times.'
                )
            } finally {
                if (active) setSlotsLoading(false)
            }
        }

        fetchAvailableSlots()

        return () => {
            active = false
        }
    }, [form.service_id, form.appointment_date])

    const getSlotTime = (slot) => {
        if (typeof slot === 'string') return slot
        return slot.start_time || slot.time || ''
    }

    const getSlotStatus = (slot) => {
        if (typeof slot === 'string') return 'available'
        return slot.status || 'available'
    }

    const formatTime = (time) => {
        if (!time) return ''

        const [hours, minutes] = time.split(':')
        const date = new Date()

        date.setHours(Number(hours), Number(minutes), 0)

        return date.toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit'
        })
    }

    const selectedService = services.find(
        service => String(service.id) === String(form.service_id)
    )

    const selectedPet = pets.find(
        pet => String(pet.id) === String(form.pet_id)
    )

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')

        if (!form.pet_id) {
            setError('Please select your pet.')
            return
        }

        if (!form.service_id) {
            setError('Please select a grooming service.')
            return
        }

        if (!form.appointment_date) {
            setError('Please select an appointment date.')
            return
        }

        if (!form.start_time) {
            setError('Please select an available appointment time.')
            return
        }

        try {
            setBooking(true)
            const petNameSnapshot = selectedPet?.name || 'Your registered pet'

            const response = await api.post('/appointments', {
                pet_id: Number(form.pet_id),
                service_id: Number(form.service_id),
                appointment_date: form.appointment_date,
                start_time: form.start_time,
                notes: form.notes
            })

            const appointment = response.data.appointment

            const groomerName =
                appointment?.groomerProfile?.user?.name ||
                appointment?.groomer_profile?.user?.name ||
                appointment?.groomerProfile?.name ||
                appointment?.groomer_profile?.name ||
                'Your assigned groomer'

            setAssignedGroomer(groomerName)
            setBookedAppointment(appointment || null)
            setBookedPetName(appointment?.pet?.name || petNameSnapshot)

            // Show the success screen
            setSuccess(true)

            // Clear the booking form
            setForm({
                pet_id: '',
                service_id: '',
                appointment_date: '',
                start_time: '',
                notes: ''
            })

            setSlots([])
            setWorkingHours(null)

        } catch (err) {
            const responseErrors = err.response?.data?.errors

            if (responseErrors) {
                setError(
                    Object.values(responseErrors).flat().join(' ')
                )
            } else {
                setError(
                    err.response?.data?.message ||
                    'Unable to book your appointment. Please try again.'
                )
            }
        } finally {
            setBooking(false)
        }
    }

    const handleBookAnother = () => {
        setSuccess(false)
        setAssignedGroomer('')
        setBookedAppointment(null)
        setBookedPetName('')
        setError('')
    }

    if (loading) {
        return (
            <div className="pc-page">
                <LoadingState message="Loading your booking information..." />
            </div>
        )
    }

    if (pets.length === 0) {
        return (
            <div className="pc-page" style={{ maxWidth: '640px' }}>
                <EmptyState
                    icon={<PawIcon size={26} />}
                    title="Register Your Pet First"
                    description="You need to register at least one pet before booking a grooming appointment."
                    action={(
                        <button
                            type="button"
                            onClick={() => navigate('/customer/pets?firstPet=1')}
                            className="pc-btn pc-btn-forest"
                        >
                            Register My Pet
                        </button>
                    )}
                />
            </div>
        )
    }

    // SUCCESS SCREEN
    if (success) {
        return (
            <div className="pc-page" style={{ maxWidth: '640px' }}>
                <div className="pc-card" style={{ textAlign: 'center', padding: 'clamp(24px, 4vw, 38px)' }}>
                    <div style={{
                        width: '68px',
                        height: '68px',
                        borderRadius: '50%',
                        background: 'var(--pc-success-bg)',
                        border: '1px solid var(--pc-success-border)',
                        color: 'var(--pc-forest)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '18px',
                    }}>
                        <CheckIcon size={32} />
                    </div>

                    <h1 style={{ margin: '0 0 8px', fontSize: '24px', color: 'var(--pc-forest)' }}>
                        Book an Appointment Successfully!
                    </h1>

                    <p style={{ margin: '0 0 22px', color: 'var(--pc-text-secondary)' }}>
                        Your grooming appointment has been submitted successfully.
                    </p>

                    <div style={{
                        textAlign: 'left',
                        background: 'var(--pc-cream)',
                        border: '1px solid var(--pc-border)',
                        padding: '18px 20px',
                        borderRadius: 'var(--pc-radius-md)',
                        marginBottom: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                    }}>
                        <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>Appointment Details</h3>

                        {bookedAppointment?.id && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                                <span style={{ color: 'var(--pc-text-muted)' }}>Appointment ID</span>
                                <strong>#{bookedAppointment.id}</strong>
                            </div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                            <span style={{ color: 'var(--pc-text-muted)' }}>Pet</span>
                            <strong>{bookedPetName || 'Your registered pet'}</strong>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                            <span style={{ color: 'var(--pc-text-muted)' }}>Groomer</span>
                            <strong>{assignedGroomer}</strong>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px' }}>
                            <span style={{ color: 'var(--pc-text-muted)' }}>Status</span>
                            <span className="pc-badge pc-badge--pending">
                                <span className="pc-badge-dot" />
                                <span>Pending Confirmation</span>
                            </span>
                        </div>
                    </div>

                    <p style={{ color: 'var(--pc-text-muted)', fontSize: '13.5px', margin: '0 0 20px' }}>
                        Please wait for your appointment to be confirmed.
                        You can check its status in My Appointments.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <button
                            type="button"
                            onClick={() => navigate('/customer/appointments')}
                            className="pc-btn pc-btn-forest pc-btn-lg"
                            style={{ width: '100%' }}
                        >
                            <span>Go to My Appointments</span>
                            <ArrowRightIcon size={16} />
                        </button>

                        <button
                            type="button"
                            onClick={handleBookAnother}
                            className="pc-btn pc-btn-outline"
                            style={{ width: '100%' }}
                        >
                            Book Another Appointment
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    const slotBadgeStyles = {
        available: {
            background: 'var(--pc-success-bg)',
            color: 'var(--pc-success-text)',
            border: '1px solid var(--pc-success-border)'
        },
        booked: {
            background: 'var(--pc-danger-bg)',
            color: 'var(--pc-danger-text)',
            border: '1px solid var(--pc-danger-border)'
        },
        lunch: {
            background: 'var(--pc-warning-bg)',
            color: 'var(--pc-warning-text)',
            border: '1px solid var(--pc-warning-border)'
        },
        past: {
            background: 'var(--pc-cream)',
            color: 'var(--pc-text-muted)',
            border: '1px solid var(--pc-border)'
        },
        unavailable: {
            background: 'var(--pc-cream)',
            color: 'var(--pc-text-muted)',
            border: '1px solid var(--pc-border)'
        }
    }

    return (
        <div className="pc-page">
            <PageHeader
                eyebrow="New Booking"
                title="Book an Appointment"
                subtitle="Choose your pet, grooming service, date, and time. PawCare will automatically assign an available groomer."
            />

            <AlertBanner variant="error" onClose={() => setError('')}>
                {error}
            </AlertBanner>

            <form onSubmit={handleSubmit} className="pc-booking-grid">
                {/* Left Column: Booking Steps */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
                    {/* Step 1 */}
                    <section className="pc-card">
                        <div className="pc-step-title">
                            <span className="pc-step-num">1</span>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '17px' }}>Select Your Pet</h2>
                                <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--pc-text-muted)' }}>
                                    Choose which pet is coming in for grooming.
                                </p>
                            </div>
                        </div>

                        <div className="pc-form-group" style={{ marginTop: '14px' }}>
                            <label className="pc-label" htmlFor="ba-pet">Choose Pet</label>
                            <select
                                id="ba-pet"
                                className="pc-select"
                                name="pet_id"
                                value={form.pet_id}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select your pet</option>

                                {pets.map(pet => (
                                    <option key={pet.id} value={pet.id}>
                                        {pet.name} ({pet.species})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </section>

                    {/* Step 2 */}
                    <section className="pc-card">
                        <div className="pc-step-title">
                            <span className="pc-step-num">2</span>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '17px' }}>Select Grooming Service</h2>
                                <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--pc-text-muted)' }}>
                                    Pick the grooming package best suited for your pet.
                                </p>
                            </div>
                        </div>

                        <div className="pc-form-group" style={{ marginTop: '14px' }}>
                            <label className="pc-label" htmlFor="ba-service">Grooming Service</label>
                            <select
                                id="ba-service"
                                className="pc-select"
                                name="service_id"
                                value={form.service_id}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select a service</option>

                                {services.map(service => (
                                    <option key={service.id} value={service.id}>
                                        {service.name} - ₱{service.price}
                                        {service.duration_minutes
                                            ? ` (${service.duration_minutes} minutes)`
                                            : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {selectedService && (
                            <div className="pc-card-cream" style={{ marginTop: '14px', padding: '14px 16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={{
                                            width: '34px',
                                            height: '34px',
                                            borderRadius: 'var(--pc-radius-sm)',
                                            background: 'var(--pc-sage-soft)',
                                            color: 'var(--pc-forest)',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}>
                                            <ScissorsIcon size={16} />
                                        </span>
                                        <div>
                                            <strong style={{ display: 'block', fontSize: '14.5px' }}>{selectedService.name}</strong>
                                            <span style={{ fontSize: '12.5px', color: 'var(--pc-text-muted)' }}>
                                                Duration: {selectedService.duration_minutes || 'Not specified'} minutes
                                            </span>
                                        </div>
                                    </div>

                                    <strong style={{ fontSize: '18px', color: 'var(--pc-forest)' }}>
                                        ₱{selectedService.price}
                                    </strong>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Step 3 */}
                    <section className="pc-card">
                        <div className="pc-step-title">
                            <span className="pc-step-num">3</span>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '17px' }}>Automatic Groomer Assignment</h2>
                                <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--pc-text-muted)' }}>
                                    Balanced assignment based on live groomer availability.
                                </p>
                            </div>
                        </div>

                        <div style={{
                            marginTop: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                            background: 'var(--pc-sage-soft)',
                            border: '1px solid var(--pc-sage-border)',
                            padding: '14px 16px',
                            borderRadius: 'var(--pc-radius-md)',
                        }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: 'var(--pc-radius-sm)',
                                background: 'var(--pc-surface)',
                                color: 'var(--pc-forest)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                <PawIcon size={20} />
                            </div>
                            <div>
                                <strong style={{ display: 'block', fontSize: '14px', color: 'var(--pc-forest)' }}>
                                    Let PawCare choose your groomer!
                                </strong>
                                <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--pc-text-secondary)' }}>
                                    An available groomer will be randomly assigned after you confirm your appointment.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Step 4 & 5 */}
                    <section className="pc-card">
                        <div className="pc-step-title">
                            <span className="pc-step-num">4</span>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '17px' }}>Select Date & Available Time</h2>
                                <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--pc-text-muted)' }}>
                                    Pick a date to view open grooming slots.
                                </p>
                            </div>
                        </div>

                        <div className="pc-form-group" style={{ marginTop: '14px', marginBottom: '18px' }}>
                            <label className="pc-label" htmlFor="ba-date">Preferred Date</label>
                            <input
                                id="ba-date"
                                className="pc-input"
                                type="date"
                                name="appointment_date"
                                value={form.appointment_date}
                                onChange={handleChange}
                                min={localToday}
                                required
                            />
                        </div>

                        {!form.service_id || !form.appointment_date ? (
                            <AlertBanner variant="info">
                                Please select a grooming service and date to see available appointment times.
                            </AlertBanner>
                        ) : slotsLoading ? (
                            <div style={{
                                padding: '18px',
                                borderRadius: 'var(--pc-radius-md)',
                                background: 'var(--pc-cream)',
                                color: 'var(--pc-text-secondary)',
                                fontSize: '13.5px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                            }}>
                                <ClockIcon size={17} />
                                <span>Checking available groomers and time slots...</span>
                            </div>
                        ) : (
                            <>
                                {workingHours && (
                                    <div style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '8px 12px',
                                        borderRadius: 'var(--pc-radius-pill)',
                                        background: 'var(--pc-cream)',
                                        border: '1px solid var(--pc-border)',
                                        fontSize: '12.5px',
                                        color: 'var(--pc-text-secondary)',
                                        marginBottom: '14px',
                                    }}>
                                        <ClockIcon size={14} />
                                        <span>
                                            <strong>Working Hours:</strong>{' '}
                                            {formatTime(workingHours.start || workingHours.start_time)}
                                            {' – '}
                                            {formatTime(workingHours.end || workingHours.end_time)}
                                        </span>
                                    </div>
                                )}

                                <div style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '14px',
                                    marginBottom: '14px',
                                    fontSize: '12.5px',
                                    color: 'var(--pc-text-secondary)',
                                }}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--pc-forest)' }} />
                                        Available
                                    </span>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--pc-danger)' }} />
                                        Booked
                                    </span>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--pc-sand)' }} />
                                        Lunch Break
                                    </span>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--pc-text-muted)' }} />
                                        Past / Unavailable
                                    </span>
                                </div>

                                {slots.length === 0 ? (
                                    <AlertBanner variant="warning">
                                        No available time slots were found for this date. Please choose another date.
                                    </AlertBanner>
                                ) : (
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))',
                                        gap: '10px',
                                    }}>
                                        {slots.map((slot, index) => {
                                            const time = getSlotTime(slot)
                                            const status = getSlotStatus(slot)
                                            const isAvailable = status === 'available'
                                            const isSelected = form.start_time === time

                                            const colors = slotBadgeStyles[status] || slotBadgeStyles.unavailable

                                            return (
                                                <button
                                                    key={`${time}-${index}`}
                                                    type="button"
                                                    disabled={!isAvailable}
                                                    onClick={() =>
                                                        setForm(prev => ({
                                                            ...prev,
                                                            start_time: time
                                                        }))
                                                    }
                                                    style={{
                                                        padding: '10px 8px',
                                                        borderRadius: 'var(--pc-radius-sm)',
                                                        fontSize: '12.5px',
                                                        fontWeight: 600,
                                                        background: isSelected ? 'var(--pc-forest)' : colors.background,
                                                        color: isSelected ? '#ffffff' : colors.color,
                                                        border: isSelected
                                                            ? '1px solid var(--pc-forest)'
                                                            : colors.border,
                                                        cursor: isAvailable ? 'pointer' : 'not-allowed',
                                                        opacity: isAvailable ? 1 : 0.78,
                                                    }}
                                                >
                                                    {formatTime(time)}
                                                    {status === 'lunch' && ' Lunch'}
                                                    {status === 'booked' && ' Booked'}
                                                    {isSelected && ' ✓'}
                                                </button>
                                            )
                                        })}
                                    </div>
                                )}

                                {form.start_time && (
                                    <div style={{
                                        marginTop: '14px',
                                        padding: '11px 14px',
                                        borderRadius: 'var(--pc-radius-sm)',
                                        background: 'var(--pc-sage-soft)',
                                        border: '1px solid var(--pc-sage-border)',
                                        color: 'var(--pc-forest)',
                                        fontSize: '13.5px',
                                        fontWeight: 600,
                                    }}>
                                        Selected Time: {formatTime(form.start_time)}
                                    </div>
                                )}
                            </>
                        )}
                    </section>

                    {/* Step 5 */}
                    <section className="pc-card">
                        <div className="pc-step-title">
                            <span className="pc-step-num">5</span>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '17px' }}>Additional Notes</h2>
                                <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--pc-text-muted)' }}>
                                    Special requests or helpful context for the groomer.
                                </p>
                            </div>
                        </div>

                        <div className="pc-form-group" style={{ marginTop: '14px' }}>
                            <label className="pc-label" htmlFor="ba-notes">Special Requests (Optional)</label>
                            <textarea
                                id="ba-notes"
                                className="pc-textarea"
                                name="notes"
                                value={form.notes}
                                onChange={handleChange}
                                placeholder="Enter special instructions or information about your pet..."
                                rows="4"
                            />
                        </div>
                    </section>
                </div>

                {/* Right Column: Sticky Summary */}
                <aside className="pc-booking-summary">
                    <div className="pc-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingBottom: '12px', borderBottom: '1px solid var(--pc-border)' }}>
                            <CalendarIcon size={19} style={{ color: 'var(--pc-forest)' }} />
                            <h3 style={{ margin: 0, fontSize: '17px' }}>Appointment Summary</h3>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', fontSize: '13.5px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                                <span style={{ color: 'var(--pc-text-muted)' }}>Pet</span>
                                <strong>{selectedPet?.name || 'Not selected'}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                                <span style={{ color: 'var(--pc-text-muted)' }}>Service</span>
                                <strong>{selectedService?.name || 'Not selected'}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                                <span style={{ color: 'var(--pc-text-muted)' }}>Groomer</span>
                                <strong>Automatically assigned</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                                <span style={{ color: 'var(--pc-text-muted)' }}>Date</span>
                                <strong>{form.appointment_date || 'Not selected'}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                                <span style={{ color: 'var(--pc-text-muted)' }}>Time</span>
                                <strong>
                                    {form.start_time ? formatTime(form.start_time) : 'Not selected'}
                                </strong>
                            </div>
                        </div>

                        <div style={{
                            padding: '14px',
                            borderRadius: 'var(--pc-radius-md)',
                            background: 'var(--pc-cream)',
                            border: '1px solid var(--pc-border)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}>
                            <span style={{ fontWeight: 600, color: 'var(--pc-text-secondary)' }}>Total Price</span>
                            <strong style={{ fontSize: '20px', color: 'var(--pc-forest)' }}>
                                {selectedService ? `₱${selectedService.price}` : 'Not available'}
                            </strong>
                        </div>

                        <button
                            type="submit"
                            disabled={booking || slotsLoading}
                            className="pc-btn pc-btn-forest pc-btn-lg"
                            style={{ width: '100%' }}
                        >
                            {booking
                                ? 'Assigning Groomer and Booking...'
                                : 'Confirm Appointment'}
                        </button>
                    </div>
                </aside>
            </form>

            <style>{`
                .pc-booking-grid {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) 340px;
                    gap: 20px;
                    align-items: start;
                }
                .pc-booking-summary {
                    position: sticky;
                    top: calc(var(--pc-topbar-height) + 20px);
                }
                .pc-step-title {
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                }
                .pc-step-num {
                    width: 28px;
                    height: 28px;
                    border-radius: 50%;
                    background: var(--pc-forest);
                    color: #ffffff;
                    font-size: 13px;
                    font-weight: 700;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }
                @media (max-width: 980px) {
                    .pc-booking-grid {
                        grid-template-columns: 1fr;
                    }
                    .pc-booking-summary {
                        position: static;
                    }
                }
            `}</style>
        </div>
    )
}

export default BookAppointment
