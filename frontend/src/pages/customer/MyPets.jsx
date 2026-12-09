import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import EmptyState from '../../components/EmptyState'
import {
    ArrowRightIcon,
    CloseIcon,
    EditIcon,
    HeartIcon,
    PawIcon,
    PlusIcon,
    TrashIcon,
} from '../../components/Icons'

const dogBreeds = [
    'Aspin', 'Beagle', 'Belgian Malinois', 'Bichon Frise',
    'Border Collie', 'Boston Terrier', 'Boxer', 'Bulldog',
    'Chihuahua', 'Chow Chow', 'Cocker Spaniel', 'Dachshund',
    'Dalmatian', 'Doberman Pinscher', 'French Bulldog',
    'German Shepherd', 'Golden Retriever', 'Great Dane',
    'Jack Russell Terrier', 'Labrador Retriever', 'Maltese',
    'Miniature Pinscher', 'Pomeranian', 'Poodle', 'Pug',
    'Rottweiler', 'Samoyed', 'Shih Tzu', 'Siberian Husky',
    'Yorkshire Terrier', 'Mixed Breed'
]

const catBreeds = [
    'Abyssinian', 'American Shorthair', 'Bengal', 'Birman',
    'British Shorthair', 'Burmese', 'Devon Rex',
    'Exotic Shorthair', 'Himalayan', 'Maine Coon', 'Manx',
    'Munchkin', 'Norwegian Forest Cat', 'Persian', 'Ragdoll',
    'Russian Blue', 'Scottish Fold', 'Siamese', 'Sphynx',
    'Turkish Angora', 'Domestic Shorthair', 'Domestic Longhair',
    'Puspin', 'Mixed Breed'
]

const emptyForm = {
    name: '',
    species: '',
    breed: '',
    gender: '',
    height: '',
    weight: '',
    birth_date: '',
    notes: ''
}

const emptyErrors = {
    name: '',
    species: '',
    height: '',
    weight: '',
    birth_date: ''
}

function getLocalTodayString() {
    return new Date(
        Date.now() - new Date().getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10)
}

function MyPets() {
    const location = useLocation()
    const navigate = useNavigate()

    const isFirstPetFlow =
        new URLSearchParams(location.search).get('firstPet') === '1'

    const [pets, setPets] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [editingPet, setEditingPet] = useState(null)
    const [firstPetSuccess, setFirstPetSuccess] = useState(false)
    const [form, setForm] = useState({ ...emptyForm })
    const [fieldErrors, setFieldErrors] = useState({ ...emptyErrors })
    const [maxBirthDate] = useState(getLocalTodayString)

    const fetchPets = useCallback(async () => {
        try {
            const response = await api.get('/pets')
            const fetchedPets = response.data.pets || []

            setPets(fetchedPets)

            if (isFirstPetFlow && fetchedPets.length === 0) {
                setShowForm(true)
            }

            return fetchedPets
        } catch {
            setError('Unable to load your pets.')
            return []
        } finally {
            setLoading(false)
        }
    }, [isFirstPetFlow])

    useEffect(() => {
        let active = true

        const loadInitialPets = async () => {
            try {
                const response = await api.get('/pets')
                if (!active) return
                const fetchedPets = response.data.pets || []

                setPets(fetchedPets)

                if (isFirstPetFlow && fetchedPets.length === 0) {
                    setShowForm(true)
                }
            } catch {
                if (!active) return
                setError('Unable to load your pets.')
            } finally {
                if (active) setLoading(false)
            }
        }

        loadInitialPets()

        return () => {
            active = false
        }
    }, [isFirstPetFlow])

    const handleChange = (e) => {
        const { name, value } = e.target

        setForm(prev => ({
            ...prev,
            [name]: value,
            ...(name === 'species' ? { breed: '' } : {})
        }))

        if (name in fieldErrors) {
            setFieldErrors(prev => ({
                ...prev,
                [name]: ''
            }))
        }
    }

    const resetForm = () => {
        setForm({ ...emptyForm })
        setEditingPet(null)
        setFieldErrors({ ...emptyErrors })
        setError('')
    }

    const validateForm = () => {
        const errors = { ...emptyErrors }

        if (!form.name.trim()) {
            errors.name = 'Pet name is required.'
        } else if (form.name.trim().length > 100) {
            errors.name = 'Pet name must not exceed 100 characters.'
        }

        if (!form.species) {
            errors.species = 'Please select your pet type.'
        } else if (!['Dog', 'Cat'].includes(form.species)) {
            errors.species = 'Please select a valid pet type.'
        }

        if (form.height !== '') {
            if (Number.isNaN(Number(form.height))) {
                errors.height = 'Please enter a valid height.'
            } else if (Number(form.height) < 0) {
                errors.height = 'Height cannot be negative.'
            }
        }

        if (form.weight !== '') {
            if (Number.isNaN(Number(form.weight))) {
                errors.weight = 'Please enter a valid weight.'
            } else if (Number(form.weight) < 0) {
                errors.weight = 'Weight cannot be negative.'
            }
        }

        if (form.birth_date) {
            const today = new Date()
            today.setHours(0, 0, 0, 0)

            const selectedDate = new Date(
                `${form.birth_date}T00:00:00`
            )

            if (Number.isNaN(selectedDate.getTime())) {
                errors.birth_date = 'Please enter a valid birth date.'
            } else if (selectedDate > today) {
                errors.birth_date = 'Birth date cannot be in the future.'
            }
        }

        setFieldErrors(errors)

        return errors
    }

    const showFirstError = (errors) => {
        const firstError = Object.values(errors).find(
            message => message !== ''
        )

        if (firstError) {
            alert(
                'Please check your information.\n\n' +
                firstError
            )
            return true
        }

        return false
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')

        const errors = validateForm()

        if (showFirstError(errors)) {
            return
        }

        setSaving(true)

        try {
            const cleanedForm = {
                ...form,
                name: form.name.trim(),
                height: form.height === '' ? null : form.height,
                weight: form.weight === '' ? null : form.weight,
                breed: form.breed.trim() || null,
                gender: form.gender || null,
                birth_date: form.birth_date || null,
                notes: form.notes.trim() || null
            }

            if (editingPet) {
                await api.put(
                    `/pets/${editingPet.id}`,
                    cleanedForm
                )

                alert('Pet updated successfully!')

                resetForm()
                setShowForm(false)
                await fetchPets()
            } else {
                await api.post('/pets', cleanedForm)

                const updatedPets = await fetchPets()

                resetForm()
                setShowForm(false)

                if (isFirstPetFlow && updatedPets.length > 0) {
                    setFirstPetSuccess(true)
                } else {
                    alert('Pet added successfully!')
                }
            }
        } catch (err) {
            const validationErrors = err.response?.data?.errors

            if (validationErrors) {
                const updatedErrors = { ...emptyErrors }
                const otherErrors = []

                Object.entries(validationErrors).forEach(
                    ([field, messages]) => {
                        const message = Array.isArray(messages)
                            ? messages[0]
                            : messages

                        if (field in updatedErrors) {
                            updatedErrors[field] = message
                        } else {
                            otherErrors.push(message)
                        }
                    }
                )

                setFieldErrors(updatedErrors)

                const firstError = Object.values(updatedErrors).find(
                    message => message !== ''
                )

                if (firstError) {
                    alert(
                        'Please check your information.\n\n' +
                        firstError
                    )
                } else if (otherErrors.length > 0) {
                    alert(
                        'Please check your information.\n\n' +
                        otherErrors[0]
                    )
                }
            } else {
                const message =
                    err.response?.data?.message ||
                    'Something went wrong. Please check your information.'

                setError(message)
                alert(message)
            }
        } finally {
            setSaving(false)
        }
    }

    const handleEdit = (pet) => {
        setEditingPet(pet)

        setForm({
            name: pet.name || '',
            species: pet.species || '',
            breed: pet.breed || '',
            gender: pet.gender || '',
            height: pet.height ?? '',
            weight: pet.weight ?? '',
            birth_date: pet.birth_date
                ? pet.birth_date.slice(0, 10)
                : '',
            notes: pet.notes || ''
        })

        setFieldErrors({ ...emptyErrors })
        setError('')
        setShowForm(true)
        setFirstPetSuccess(false)
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this pet?')) {
            return
        }

        try {
            await api.delete(`/pets/${id}`)
            alert('Pet deleted successfully!')
            await fetchPets()
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Unable to delete pet.'
            )
        }
    }

    const availableBreeds =
        form.species === 'Dog'
            ? dogBreeds
            : form.species === 'Cat'
                ? catBreeds
                : []

    const renderFieldError = (field) => {
        if (!fieldErrors[field]) return null

        return (
            <p className="pc-field-error">
                {fieldErrors[field]}
            </p>
        )
    }

    if (loading) {
        return (
            <div className="pc-page">
                <LoadingState message="Loading pets..." />
            </div>
        )
    }

    return (
        <div className="pc-page">
            <PageHeader
                eyebrow="Pet Profiles"
                title="My Pets"
                subtitle="View and manage your registered pets."
                actions={
                    !firstPetSuccess && (
                        <button
                            type="button"
                            onClick={() => {
                                if (showForm) {
                                    resetForm()
                                    setShowForm(false)
                                } else {
                                    resetForm()
                                    setShowForm(true)
                                }
                            }}
                            className={`pc-btn ${showForm ? 'pc-btn-secondary' : 'pc-btn-forest'}`}
                        >
                            {showForm ? (
                                <>
                                    <CloseIcon size={16} />
                                    <span>Close Form</span>
                                </>
                            ) : (
                                <>
                                    <PlusIcon size={16} />
                                    <span>Add New Pet</span>
                                </>
                            )}
                        </button>
                    )
                }
            />

            <AlertBanner variant="error" onClose={() => setError('')}>
                {error}
            </AlertBanner>

            {firstPetSuccess && (
                <div
                    className="pc-card"
                    style={{
                        background: 'var(--pc-success-bg)',
                        borderColor: 'var(--pc-success-border)',
                        textAlign: 'center',
                        padding: '32px 24px',
                    }}
                >
                    <div style={{
                        width: '56px',
                        height: '56px',
                        margin: '0 auto 14px',
                        borderRadius: '50%',
                        background: 'var(--pc-surface)',
                        border: '1px solid var(--pc-success-border)',
                        color: 'var(--pc-forest)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        <PawIcon size={28} />
                    </div>

                    <h2 style={{ margin: '0 0 8px' }}>
                        Your Pet Has Been Registered!
                    </h2>

                    <p style={{ margin: '0 auto 6px', maxWidth: '460px', color: 'var(--pc-text-secondary)' }}>
                        Great job! Your pet&apos;s information has been
                        successfully saved in PawCare.
                    </p>

                    <p style={{ margin: '0 auto 20px', maxWidth: '460px', color: 'var(--pc-text-secondary)' }}>
                        You can now proceed to book your first
                        grooming appointment.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate('/customer/book-appointment')}
                        className="pc-btn pc-btn-forest pc-btn-lg"
                    >
                        <span>Next: Book Appointment</span>
                        <ArrowRightIcon size={17} />
                    </button>
                </div>
            )}

            {!firstPetSuccess && showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="pc-card"
                    style={{ maxWidth: '780px', display: 'flex', flexDirection: 'column', gap: '16px' }}
                    noValidate
                >
                    <div className="pc-card-header" style={{ marginBottom: '4px' }}>
                        <div>
                            <h2 className="pc-card-title" style={{ fontSize: '19px' }}>
                                {editingPet ? 'Edit Pet' : 'Register Your Pet'}
                            </h2>
                            <p className="pc-card-subtitle">
                                Enter accurate details so our groomers can care for your pet safely.
                            </p>
                        </div>
                    </div>

                    <div className="pc-form-group">
                        <label className="pc-label" htmlFor="pet-name">Pet Name *</label>
                        <input
                            id="pet-name"
                            className="pc-input"
                            name="name"
                            placeholder="Enter pet name"
                            value={form.name}
                            onChange={handleChange}
                            maxLength={100}
                            style={fieldErrors.name ? { borderColor: 'var(--pc-danger)' } : undefined}
                        />
                        {renderFieldError('name')}
                    </div>

                    <div className="pc-grid-2">
                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="pet-species">1. Select Pet Type *</label>
                            <select
                                id="pet-species"
                                className="pc-select"
                                name="species"
                                value={form.species}
                                onChange={handleChange}
                                style={fieldErrors.species ? { borderColor: 'var(--pc-danger)' } : undefined}
                            >
                                <option value="">
                                    Please select pet type first
                                </option>
                                <option value="Dog">Dog</option>
                                <option value="Cat">Cat</option>
                            </select>
                            {renderFieldError('species')}
                        </div>

                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="pet-breed">2. Select or Search Breed</label>
                            <input
                                id="pet-breed"
                                className="pc-input"
                                type="text"
                                name="breed"
                                list="breed-options"
                                placeholder={
                                    form.species
                                        ? 'Type to search breeds...'
                                        : 'Please select pet type first'
                                }
                                value={form.breed}
                                onChange={handleChange}
                                disabled={!form.species}
                                style={!form.species ? { background: 'var(--pc-cream)' } : undefined}
                            />

                            <datalist id="breed-options">
                                {availableBreeds.map(breed => (
                                    <option key={breed} value={breed} />
                                ))}
                            </datalist>

                            <p className="pc-field-hint">
                                {form.species
                                    ? `Choose from ${availableBreeds.length} available ${form.species.toLowerCase()} breeds or type a breed name.`
                                    : 'Select Dog or Cat first to view available breeds.'}
                            </p>
                        </div>
                    </div>

                    <div className="pc-grid-2">
                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="pet-gender">Gender</label>
                            <select
                                id="pet-gender"
                                className="pc-select"
                                name="gender"
                                value={form.gender}
                                onChange={handleChange}
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                        </div>

                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="pet-birthdate">Birth Date</label>
                            <input
                                id="pet-birthdate"
                                className="pc-input"
                                type="date"
                                name="birth_date"
                                value={form.birth_date}
                                onChange={handleChange}
                                max={maxBirthDate}
                                style={fieldErrors.birth_date ? { borderColor: 'var(--pc-danger)' } : undefined}
                            />
                            {renderFieldError('birth_date')}
                        </div>
                    </div>

                    <div className="pc-grid-2">
                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="pet-height">Height (cm)</label>
                            <input
                                id="pet-height"
                                className="pc-input"
                                type="number"
                                name="height"
                                placeholder="Enter height in centimeters"
                                value={form.height}
                                onChange={handleChange}
                                min="0"
                                step="0.1"
                                style={fieldErrors.height ? { borderColor: 'var(--pc-danger)' } : undefined}
                            />
                            {renderFieldError('height')}
                        </div>

                        <div className="pc-form-group">
                            <label className="pc-label" htmlFor="pet-weight">Weight (kg)</label>
                            <input
                                id="pet-weight"
                                className="pc-input"
                                type="number"
                                name="weight"
                                placeholder="Enter weight in kilograms"
                                value={form.weight}
                                onChange={handleChange}
                                min="0"
                                step="0.1"
                                style={fieldErrors.weight ? { borderColor: 'var(--pc-danger)' } : undefined}
                            />
                            {renderFieldError('weight')}
                        </div>
                    </div>

                    <div className="pc-form-group">
                        <label className="pc-label" htmlFor="pet-notes">Additional Notes</label>
                        <textarea
                            id="pet-notes"
                            className="pc-textarea"
                            name="notes"
                            rows="3"
                            placeholder="Allergies, temperament, or special care instructions..."
                            value={form.notes}
                            onChange={handleChange}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', paddingTop: '4px' }}>
                        <button
                            type="submit"
                            disabled={saving}
                            className="pc-btn pc-btn-forest"
                        >
                            {saving
                                ? 'Saving...'
                                : editingPet
                                    ? 'Update Pet'
                                    : 'Save Pet'}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                resetForm()
                                setShowForm(false)
                            }}
                            disabled={saving}
                            className="pc-btn pc-btn-secondary"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {pets.length === 0 ? (
                <EmptyState
                    icon={<HeartIcon size={24} />}
                    title="No pets registered yet"
                    description="You haven't registered any pets yet. Add your pet to start booking grooming appointments."
                    action={
                        !showForm && !firstPetSuccess && (
                            <button
                                type="button"
                                className="pc-btn pc-btn-forest"
                                onClick={() => {
                                    resetForm()
                                    setShowForm(true)
                                }}
                            >
                                <PlusIcon size={16} />
                                <span>Add Your First Pet</span>
                            </button>
                        )
                    }
                />
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))',
                    gap: '18px',
                }}>
                    {pets.map(pet => (
                        <div
                            key={pet.id}
                            className="pc-card"
                            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
                        >
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                gap: '12px',
                                paddingBottom: '12px',
                                borderBottom: '1px solid var(--pc-border)',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: 'var(--pc-radius-md)',
                                        background: 'var(--pc-sage-soft)',
                                        color: 'var(--pc-forest)',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                    }}>
                                        <PawIcon size={20} />
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <h2 style={{ margin: 0, fontSize: '18px', overflowWrap: 'anywhere' }}>
                                            {pet.name}
                                        </h2>
                                        <span style={{ fontSize: '12.5px', color: 'var(--pc-text-muted)' }}>
                                            {pet.breed || 'Breed not specified'}
                                        </span>
                                    </div>
                                </div>

                                <span className="pc-badge pc-badge--confirmed">
                                    {pet.species}
                                </span>
                            </div>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                                gap: '10px',
                                fontSize: '13px',
                            }}>
                                <div style={{ background: 'var(--pc-bg)', padding: '9px 11px', borderRadius: 'var(--pc-radius-sm)' }}>
                                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--pc-text-muted)' }}>Gender</span>
                                    <strong>{pet.gender || 'Not specified'}</strong>
                                </div>
                                <div style={{ background: 'var(--pc-bg)', padding: '9px 11px', borderRadius: 'var(--pc-radius-sm)' }}>
                                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--pc-text-muted)' }}>Birth Date</span>
                                    <strong>{pet.birth_date ? pet.birth_date.slice(0, 10) : 'Not specified'}</strong>
                                </div>
                                <div style={{ background: 'var(--pc-bg)', padding: '9px 11px', borderRadius: 'var(--pc-radius-sm)' }}>
                                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--pc-text-muted)' }}>Height</span>
                                    <strong>{pet.height ? `${pet.height} cm` : 'Not specified'}</strong>
                                </div>
                                <div style={{ background: 'var(--pc-bg)', padding: '9px 11px', borderRadius: 'var(--pc-radius-sm)' }}>
                                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--pc-text-muted)' }}>Weight</span>
                                    <strong>{pet.weight ? `${pet.weight} kg` : 'Not specified'}</strong>
                                </div>
                            </div>

                            <div style={{
                                fontSize: '13px',
                                color: 'var(--pc-text-secondary)',
                                background: 'var(--pc-cream)',
                                padding: '10px 12px',
                                borderRadius: 'var(--pc-radius-sm)',
                                lineHeight: 1.45,
                            }}>
                                <strong style={{ color: 'var(--pc-text)' }}>Notes: </strong>
                                {pet.notes || 'None'}
                            </div>

                            <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '4px' }}>
                                <button
                                    type="button"
                                    onClick={() => handleEdit(pet)}
                                    className="pc-btn pc-btn-outline pc-btn-sm"
                                    style={{ flex: 1 }}
                                >
                                    <EditIcon size={14} />
                                    <span>Edit</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(pet.id)}
                                    className="pc-btn pc-btn-danger pc-btn-sm"
                                    style={{ flex: 1 }}
                                >
                                    <TrashIcon size={14} />
                                    <span>Delete</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default MyPets
