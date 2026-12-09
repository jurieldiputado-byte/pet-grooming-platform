
import { useEffect, useMemo, useRef, useState } from 'react'
import api from '../../api/axios'

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
).replace(/\/api\/?$/, '').replace(/\/$/, '')

function getPhotoUrl(path) {
    if (!path) return ''

    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path
    }

    const cleanPath = path
        .replace(/^\/+/, '')
        .replace(/^storage\//, '')

    const encodedPath = cleanPath
        .split('/')
        .map(segment => encodeURIComponent(segment))
        .join('/')

    return `${API_BASE_URL}/storage/${encodedPath}`
}

function formatDate(dateString) {
    if (!dateString) return 'N/A'

    const datePart = String(dateString).split('T')[0]
    const parts = datePart.split('-')

    if (parts.length !== 3) return dateString

    const [year, month, day] = parts
    const date = new Date(Number(year), Number(month) - 1, Number(day))

    if (Number.isNaN(date.getTime())) return dateString

    return date.toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    })
}

function GroomingRecords() {
    const [records, setRecords] = useState([])
    const [appointments, setAppointments] = useState([])

    const [loading, setLoading] = useState(true)
    const [loadingAppointments, setLoadingAppointments] = useState(false)
    const [saving, setSaving] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [showCreateForm, setShowCreateForm] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [selectedPhoto, setSelectedPhoto] = useState(null)

    const editPanelRef = useRef(null)

    const [form, setForm] = useState({
        appointment_id: '',
        services_performed: '',
        notes: '',
        before_photo: null,
        after_photo: null,
    })

    const [editForm, setEditForm] = useState({
        services_performed: '',
        notes: '',
        before_photo: null,
        after_photo: null,
        remove_before_photo: false,
        remove_after_photo: false,
    })

    const [beforePreview, setBeforePreview] = useState('')
    const [afterPreview, setAfterPreview] = useState('')
    const [editBeforePreview, setEditBeforePreview] = useState('')
    const [editAfterPreview, setEditAfterPreview] = useState('')

    const availableAppointments = useMemo(() => {
        const existingIds = new Set(
            records.map(record => String(record.appointment_id))
        )

        return appointments.filter(
            appointment => !existingIds.has(String(appointment.id))
        )
    }, [appointments, records])

    const selectedAppointment = appointments.find(
        appointment =>
            String(appointment.id) === String(form.appointment_id)
    )

    const revokePreview = url => {
        if (url && url.startsWith('blob:')) {
            URL.revokeObjectURL(url)
        }
    }

    const getErrorMessage = err => {
        const validationErrors = err.response?.data?.errors

        if (validationErrors) {
            return Object.values(validationErrors)[0]?.[0] ||
                'Please check the information you entered.'
        }

        return err.response?.data?.message ||
            'Something went wrong. Please try again.'
    }

    const fetchRecords = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get('/grooming-records')

            setRecords(response.data.grooming_records || [])
        } catch (err) {
            console.error('Failed to load grooming records:', err)
            setError(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    const fetchAppointments = async () => {
        try {
            setLoadingAppointments(true)

            const response = await api.get('/appointments')

            setAppointments(
                (response.data.appointments || []).filter(
                    appointment => appointment.status === 'completed'
                )
            )
        } catch (err) {
            console.error('Failed to load appointments:', err)
            setAppointments([])
        } finally {
            setLoadingAppointments(false)
        }
    }

    useEffect(() => {
        fetchRecords()
        fetchAppointments()

        return () => {
            revokePreview(beforePreview)
            revokePreview(afterPreview)
            revokePreview(editBeforePreview)
            revokePreview(editAfterPreview)
        }
    }, [])

    useEffect(() => {
        if (editingId !== null && editPanelRef.current) {
            editPanelRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            })
        }
    }, [editingId])

    const validatePhoto = file => {
        if (!file) return false

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ]

        if (!allowedTypes.includes(file.type)) {
            alert('Please select a JPG, PNG, or WEBP image.')
            return false
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('Each photo must not exceed 5 MB.')
            return false
        }

        return true
    }

    const handleCreatePhoto = (field, file) => {
        if (!file || !validatePhoto(file)) return

        const preview = URL.createObjectURL(file)

        if (field === 'before_photo') {
            revokePreview(beforePreview)
            setBeforePreview(preview)
        } else {
            revokePreview(afterPreview)
            setAfterPreview(preview)
        }

        setForm(previous => ({
            ...previous,
            [field]: file,
        }))
    }

    const handleEditPhoto = (field, file) => {
        if (!file || !validatePhoto(file)) return

        const preview = URL.createObjectURL(file)

        if (field === 'before_photo') {
            revokePreview(editBeforePreview)
            setEditBeforePreview(preview)
        } else {
            revokePreview(editAfterPreview)
            setEditAfterPreview(preview)
        }

        setEditForm(previous => ({
            ...previous,
            [field]: file,
            [field === 'before_photo'
                ? 'remove_before_photo'
                : 'remove_after_photo']: false,
        }))
    }

    const resetCreateForm = () => {
        revokePreview(beforePreview)
        revokePreview(afterPreview)

        setBeforePreview('')
        setAfterPreview('')

        setForm({
            appointment_id: '',
            services_performed: '',
            notes: '',
            before_photo: null,
            after_photo: null,
        })

        setShowCreateForm(false)
    }

    const handleCreateRecord = async event => {
        event.preventDefault()

        if (!form.appointment_id) {
            alert('Please select a completed appointment.')
            return
        }

        if (!form.services_performed.trim()) {
            alert('Please enter the services performed.')
            return
        }

        try {
            setSaving(true)
            setError('')
            setSuccess('')

            const formData = new FormData()

            formData.append('appointment_id', form.appointment_id)
            formData.append('services_performed', form.services_performed)
            formData.append('notes', form.notes)

            if (form.before_photo) {
                formData.append('before_photo', form.before_photo)
            }

            if (form.after_photo) {
                formData.append('after_photo', form.after_photo)
            }

            await api.post('/grooming-records', formData)

            setSuccess('Grooming record created successfully!')

            resetCreateForm()

            await fetchRecords()
            await fetchAppointments()
        } catch (err) {
            console.error('Failed to create grooming record:', err)
            setError(getErrorMessage(err))
        } finally {
            setSaving(false)
        }
    }

    const startEditing = record => {
        revokePreview(editBeforePreview)
        revokePreview(editAfterPreview)

        setShowCreateForm(false)
        setEditingId(record.id)

        setEditForm({
            services_performed: record.services_performed || '',
            notes: record.notes || '',
            before_photo: null,
            after_photo: null,
            remove_before_photo: false,
            remove_after_photo: false,
        })

        setEditBeforePreview('')
        setEditAfterPreview('')
        setError('')
        setSuccess('')
    }

    const cancelEditing = () => {
        revokePreview(editBeforePreview)
        revokePreview(editAfterPreview)

        setEditBeforePreview('')
        setEditAfterPreview('')
        setEditingId(null)

        setEditForm({
            services_performed: '',
            notes: '',
            before_photo: null,
            after_photo: null,
            remove_before_photo: false,
            remove_after_photo: false,
        })
    }

    const saveChanges = async event => {
        event.preventDefault()

        if (editingId === null) return

        if (!editForm.services_performed.trim()) {
            alert('Please enter the services performed.')
            return
        }

        try {
            setSaving(true)
            setError('')
            setSuccess('')

            const formData = new FormData()

            formData.append(
                'services_performed',
                editForm.services_performed
            )

            formData.append('notes', editForm.notes || '')

            if (editForm.before_photo) {
                formData.append('before_photo', editForm.before_photo)
            }

            if (editForm.after_photo) {
                formData.append('after_photo', editForm.after_photo)
            }

            if (editForm.remove_before_photo) {
                formData.append('remove_before_photo', '1')
            }

            if (editForm.remove_after_photo) {
                formData.append('remove_after_photo', '1')
            }

            formData.append('_method', 'PATCH')

            await api.post(
                `/grooming-records/${editingId}`,
                formData
            )

            setSuccess('Grooming record updated successfully!')

            cancelEditing()
            await fetchRecords()
        } catch (err) {
            console.error('Failed to update grooming record:', err)
            setError(getErrorMessage(err))
        } finally {
            setSaving(false)
        }
    }

    const openPhoto = (path, title) => {
        if (!path) return

        setSelectedPhoto({
            url: getPhotoUrl(path),
            title,
        })
    }

    const renderPhoto = (path, label, petName) => (
        <div className="pc-record-photo">
            <strong>{label}</strong>

            {path ? (
                <button
                    type="button"
                    className="pc-photo-preview-button"
                    onClick={() =>
                        openPhoto(
                            path,
                            `${petName || 'Pet'} - ${label}`
                        )
                    }
                >
                    <img
                        src={getPhotoUrl(path)}
                        alt={`${petName || 'Pet'} ${label}`}
                    />
                    <span>View photo</span>
                </button>
            ) : (
                <div className="pc-no-photo">
                    <span>📷</span>
                    <small>No photo uploaded</small>
                </div>
            )}
        </div>
    )

    const renderCreatePhotoInput = (field, label, preview) => (
        <div className="pc-record-field">
            <label>
                {label}
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={event => {
                        handleCreatePhoto(field, event.target.files?.[0])
                        event.target.value = ''
                    }}
                />
            </label>

            {preview && (
                <img
                    className="pc-record-preview"
                    src={preview}
                    alt={`${label} preview`}
                />
            )}

            <small>JPG, PNG, or WEBP. Maximum 5 MB.</small>
        </div>
    )

    const completedCount = records.length
    const withPhotosCount = records.filter(
        record => record.before_photo || record.after_photo
    ).length

    return (
        <div className="pc-page pc-grooming-records-page">
            <style>{`
                .pc-grooming-records-page {
                    width: 100%;
                    min-width: 0;
                    color: var(--pc-text, #29372e);
                }

                .pc-records-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 16px;
                    margin-bottom: 22px;
                }

                .pc-records-header h1 {
                    margin: 0 0 7px;
                    color: var(--pc-forest, #315c46);
                    font-size: 26px;
                    font-weight: 750;
                }

                .pc-records-header p {
                    margin: 0;
                    color: var(--pc-text-muted, #788078);
                    font-size: 14px;
                }

                .pc-record-btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    border: 1px solid transparent;
                    border-radius: 9px;
                    padding: 10px 15px;
                    font-size: 13px;
                    font-weight: 650;
                    cursor: pointer;
                    transition: .2s ease;
                }

                .pc-record-btn:disabled {
                    opacity: .55;
                    cursor: not-allowed;
                }

                .pc-record-btn-primary {
                    background: var(--pc-forest, #315c46);
                    color: white;
                }

                .pc-record-btn-primary:hover:not(:disabled) {
                    background: #244735;
                }

                .pc-record-btn-secondary {
                    background: #eef3ed;
                    color: #315c46;
                    border-color: #dce7dc;
                }

                .pc-record-btn-secondary:hover:not(:disabled) {
                    background: #e1ebe1;
                }

                .pc-record-btn-danger {
                    background: #fff0ed;
                    color: #ad5147;
                    border-color: #f4d8d2;
                }

                .pc-record-alert {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 12px;
                    padding: 13px 15px;
                    border-radius: 10px;
                    margin-bottom: 15px;
                    font-size: 13px;
                }

                .pc-record-alert.success {
                    background: #eaf4eb;
                    border: 1px solid #d3e6d4;
                    color: #315f3d;
                }

                .pc-record-alert.error {
                    background: #fff0ed;
                    border: 1px solid #f1d5cf;
                    color: #a44339;
                }

                .pc-record-alert button {
                    border: 0;
                    background: transparent;
                    color: inherit;
                    cursor: pointer;
                    font-size: 18px;
                    line-height: 1;
                }

                .pc-record-stats {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 14px;
                    margin-bottom: 20px;
                }

                .pc-record-stat {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    padding: 17px;
                    background: white;
                    border: 1px solid var(--pc-border, #e5e9e1);
                    border-radius: 13px;
                    box-shadow: 0 2px 8px rgba(40, 65, 45, .035);
                }

                .pc-record-stat-icon {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    width: 43px;
                    height: 43px;
                    flex-shrink: 0;
                    border-radius: 12px;
                    background: #edf4ed;
                    color: #315c46;
                    font-size: 20px;
                }

                .pc-record-stat strong {
                    display: block;
                    color: var(--pc-forest, #315c46);
                    font-size: 22px;
                    line-height: 1.2;
                }

                .pc-record-stat span {
                    display: block;
                    margin-top: 4px;
                    color: var(--pc-text-muted, #788078);
                    font-size: 12px;
                }

                .pc-record-panel {
                    padding: 20px;
                    margin-bottom: 20px;
                    background: white;
                    border: 1px solid var(--pc-border, #e5e9e1);
                    border-radius: 14px;
                    box-shadow: 0 2px 8px rgba(40, 65, 45, .035);
                }

                .pc-record-panel h2 {
                    margin: 0 0 6px;
                    color: var(--pc-forest, #315c46);
                    font-size: 18px;
                }

                .pc-record-panel-description {
                    margin: 0 0 20px;
                    color: var(--pc-text-muted, #788078);
                    font-size: 13px;
                }

                .pc-record-edit-panel {
                    scroll-margin-top: 25px;
                    border: 1px solid #b8d2bd;
                    background: #f8fbf7;
                }

                .pc-record-form-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 17px;
                }

                .pc-record-field {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    min-width: 0;
                }

                .pc-record-field.full {
                    grid-column: 1 / -1;
                }

                .pc-record-field label {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    color: #405348;
                    font-size: 13px;
                    font-weight: 650;
                }

                .pc-record-field input,
                .pc-record-field select,
                .pc-record-field textarea {
                    width: 100%;
                    min-width: 0;
                    padding: 11px 12px;
                    border: 1px solid #dce4da;
                    border-radius: 8px;
                    background: #fff;
                    color: #29372e;
                    font: inherit;
                    font-size: 13px;
                }

                .pc-record-field input:focus,
                .pc-record-field select:focus,
                .pc-record-field textarea:focus {
                    outline: 2px solid #c5ddc8;
                    border-color: #82a98a;
                }

                .pc-record-field textarea {
                    min-height: 95px;
                    resize: vertical;
                }

                .pc-record-field small {
                    color: #7a867d;
                    font-size: 11px;
                    font-weight: 400;
                }

                .pc-record-preview {
                    display: block;
                    width: 100%;
                    max-width: 280px;
                    height: 175px;
                    object-fit: cover;
                    border-radius: 9px;
                    border: 1px solid #dce4da;
                }

                .pc-record-actions {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 9px;
                    margin-top: 20px;
                }

                .pc-record-table-wrap {
                    width: 100%;
                    overflow-x: auto;
                    background: white;
                    border: 1px solid var(--pc-border, #e5e9e1);
                    border-radius: 13px;
                    box-shadow: 0 2px 8px rgba(40, 65, 45, .035);
                }

                .pc-record-table {
                    width: 100%;
                    min-width: 1050px;
                    border-collapse: collapse;
                }

                .pc-record-table th,
                .pc-record-table td {
                    padding: 13px 14px;
                    text-align: left;
                    vertical-align: middle;
                    border-bottom: 1px solid #edf0ea;
                    font-size: 12px;
                }

                .pc-record-table th {
                    background: #f3f7f1;
                    color: #46604d;
                    font-size: 11px;
                    font-weight: 750;
                    text-transform: uppercase;
                    letter-spacing: .35px;
                    white-space: nowrap;
                }

                .pc-record-table tbody tr:hover {
                    background: #fafcf9;
                }

                .pc-record-table tbody tr:last-child td {
                    border-bottom: 0;
                }

                .pc-record-table .record-id {
                    color: #315c46;
                    font-weight: 750;
                }

                .pc-record-photo-button {
                    padding: 7px 10px;
                    border: 1px solid #dce7dc;
                    border-radius: 7px;
                    background: #edf4ed;
                    color: #315c46;
                    font-size: 11px;
                    font-weight: 650;
                    cursor: pointer;
                }

                .pc-record-photo-button:hover {
                    background: #e0ebe0;
                }

                .pc-record-mobile {
                    display: none;
                }

                .pc-record-card {
                    padding: 17px;
                    margin-bottom: 13px;
                    background: white;
                    border: 1px solid var(--pc-border, #e5e9e1);
                    border-radius: 13px;
                    box-shadow: 0 2px 8px rgba(40, 65, 45, .035);
                }

                .pc-record-card-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 13px;
                }

                .pc-record-card-heading h3 {
                    margin: 0;
                    color: #315c46;
                    font-size: 17px;
                }

                .pc-record-id-pill {
                    padding: 5px 9px;
                    border-radius: 20px;
                    background: #edf4ed;
                    color: #315c46;
                    font-size: 11px;
                    font-weight: 700;
                    white-space: nowrap;
                }

                .pc-record-card p {
                    margin: 8px 0;
                    color: #657168;
                    font-size: 12px;
                    overflow-wrap: anywhere;
                }

                .pc-record-card p strong {
                    color: #3b5041;
                }

                .pc-record-photos {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 12px;
                    margin: 16px 0;
                }

                .pc-record-photo {
                    display: flex;
                    flex-direction: column;
                    gap: 7px;
                    min-width: 0;
                    color: #435348;
                    font-size: 12px;
                }

                .pc-photo-preview-button {
                    width: 100%;
                    padding: 0;
                    border: 1px solid #e0e7df;
                    border-radius: 9px;
                    overflow: hidden;
                    background: #f3f6f1;
                    cursor: pointer;
                    text-align: center;
                }

                .pc-photo-preview-button img {
                    display: block;
                    width: 100%;
                    height: 115px;
                    object-fit: cover;
                }

                .pc-photo-preview-button span {
                    display: block;
                    padding: 7px;
                    color: #49634e;
                    font-size: 11px;
                    font-weight: 600;
                }

                .pc-no-photo {
                    min-height: 115px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    border: 1px dashed #d8e1d5;
                    border-radius: 9px;
                    background: #f8faf7;
                    color: #879287;
                }

                .pc-no-photo span {
                    font-size: 23px;
                }

                .pc-no-photo small {
                    font-size: 10px;
                }

                .pc-remove-photo-option {
                    display: flex !important;
                    flex-direction: row !important;
                    align-items: center;
                    gap: 8px !important;
                    margin-top: 5px;
                    color: #a14e43 !important;
                    font-size: 12px !important;
                    font-weight: 500 !important;
                }

                .pc-remove-photo-option input {
                    width: auto;
                }

                .pc-record-empty {
                    padding: 42px 20px;
                    text-align: center;
                    background: white;
                    border: 1px solid var(--pc-border, #e5e9e1);
                    border-radius: 13px;
                    color: #788078;
                }

                .pc-record-empty-icon {
                    margin-bottom: 12px;
                    font-size: 30px;
                }

                .pc-record-empty strong {
                    display: block;
                    margin-bottom: 6px;
                    color: #315c46;
                    font-size: 15px;
                }

                .pc-photo-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 99999;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 20px;
                    background: rgba(20, 35, 25, .78);
                }

                .pc-photo-modal {
                    position: relative;
                    width: min(850px, 100%);
                    max-height: 90vh;
                    overflow: auto;
                    padding: 20px;
                    border-radius: 14px;
                    background: white;
                }

                .pc-photo-modal h3 {
                    margin: 0 40px 15px 0;
                    color: #315c46;
                    font-size: 16px;
                }

                .pc-photo-modal img {
                    display: block;
                    max-width: 100%;
                    max-height: 70vh;
                    margin: auto;
                    object-fit: contain;
                }

                .pc-photo-modal-close {
                    position: absolute;
                    top: 10px;
                    right: 12px;
                    width: 34px;
                    height: 34px;
                    border: 0;
                    border-radius: 50%;
                    background: #edf3ec;
                    color: #315c46;
                    font-size: 22px;
                    cursor: pointer;
                }

                @media (max-width: 768px) {
                    .pc-records-header h1 {
                        font-size: 23px;
                    }

                    .pc-record-table-desktop {
                        display: none;
                    }

                    .pc-record-mobile {
                        display: block;
                    }

                    .pc-record-form-grid {
                        grid-template-columns: 1fr;
                    }

                    .pc-record-field.full {
                        grid-column: auto;
                    }
                }

                @media (max-width: 480px) {
                    .pc-record-stats {
                        gap: 9px;
                    }

                    .pc-record-stat {
                        padding: 12px;
                        gap: 9px;
                    }

                    .pc-record-stat-icon {
                        width: 35px;
                        height: 35px;
                        font-size: 17px;
                    }

                    .pc-record-stat strong {
                        font-size: 19px;
                    }

                    .pc-record-stat span {
                        font-size: 10px;
                    }

                    .pc-record-panel {
                        padding: 15px;
                    }

                    .pc-record-photos {
                        grid-template-columns: 1fr 1fr;
                    }

                    .pc-records-header .pc-record-btn {
                        width: 100%;
                    }
                }
            `}</style>

            <div className="pc-records-header">
                <div>
                    <h1>Grooming Records</h1>
                    <p>
                        Manage completed grooming records and pet before-and-after photos.
                    </p>
                </div>

                <button
                    type="button"
                    className="pc-record-btn pc-record-btn-primary"
                    onClick={() => {
                        cancelEditing()
                        setShowCreateForm(previous => !previous)
                        setError('')
                        setSuccess('')
                    }}
                >
                    {showCreateForm ? 'Close Form' : '+ Add Grooming Record'}
                </button>
            </div>

            <div className="pc-record-stats">
                <div className="pc-record-stat">
                    <div className="pc-record-stat-icon">📋</div>
                    <div>
                        <strong>{completedCount}</strong>
                        <span>Total Grooming Records</span>
                    </div>
                </div>

                <div className="pc-record-stat">
                    <div className="pc-record-stat-icon">📸</div>
                    <div>
                        <strong>{withPhotosCount}</strong>
                        <span>Records With Photos</span>
                    </div>
                </div>
            </div>

            {error && (
                <div className="pc-record-alert error">
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={() => setError('')}
                        aria-label="Dismiss error"
                    >
                        ×
                    </button>
                </div>
            )}

            {success && (
                <div className="pc-record-alert success">
                    <span>{success}</span>
                    <button
                        type="button"
                        onClick={() => setSuccess('')}
                        aria-label="Dismiss success message"
                    >
                        ×
                    </button>
                </div>
            )}

            {showCreateForm && (
                <form
                    className="pc-record-panel"
                    onSubmit={handleCreateRecord}
                >
                    <h2>Create Grooming Record</h2>
                    <p className="pc-record-panel-description">
                        Add details and photos for a completed appointment.
                    </p>

                    <div className="pc-record-form-grid">
                        <div className="pc-record-field full">
                            <label htmlFor="appointment_id">
                                Completed Appointment
                                <select
                                    id="appointment_id"
                                    value={form.appointment_id}
                                    onChange={event =>
                                        setForm(previous => ({
                                            ...previous,
                                            appointment_id: event.target.value,
                                        }))
                                    }
                                    required
                                >
                                    <option value="">
                                        Select completed appointment
                                    </option>

                                    {availableAppointments.map(appointment => (
                                        <option
                                            key={appointment.id}
                                            value={appointment.id}
                                        >
                                            Appointment #{appointment.id} -{' '}
                                            {appointment.pet?.name || 'Pet'} -{' '}
                                            {appointment.user?.name || 'Customer'}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            {loadingAppointments && (
                                <small>Loading appointments...</small>
                            )}

                            {!loadingAppointments &&
                                availableAppointments.length === 0 && (
                                    <small>
                                        No completed appointments available without a grooming record.
                                    </small>
                                )}
                        </div>

                        {selectedAppointment && (
                            <div className="pc-record-field full">
                                <small>
                                    Pet: {selectedAppointment.pet?.name || 'N/A'}
                                    {' | '}
                                    Customer: {selectedAppointment.user?.name || 'N/A'}
                                    {' | '}
                                    Date: {formatDate(selectedAppointment.appointment_date)}
                                </small>
                            </div>
                        )}

                        <div className="pc-record-field full">
                            <label htmlFor="create_services">
                                Services Performed
                                <input
                                    id="create_services"
                                    value={form.services_performed}
                                    onChange={event =>
                                        setForm(previous => ({
                                            ...previous,
                                            services_performed: event.target.value,
                                        }))
                                    }
                                    placeholder="Example: Full Grooming, Nail Trimming"
                                    required
                                />
                            </label>
                        </div>

                        <div className="pc-record-field full">
                            <label htmlFor="create_notes">
                                Grooming Notes
                                <textarea
                                    id="create_notes"
                                    value={form.notes}
                                    onChange={event =>
                                        setForm(previous => ({
                                            ...previous,
                                            notes: event.target.value,
                                        }))
                                    }
                                    placeholder="Enter grooming notes..."
                                />
                            </label>
                        </div>

                        {renderCreatePhotoInput(
                            'before_photo',
                            'Before Grooming Photo',
                            beforePreview
                        )}

                        {renderCreatePhotoInput(
                            'after_photo',
                            'After Grooming Photo',
                            afterPreview
                        )}
                    </div>

                    <div className="pc-record-actions">
                        <button
                            type="submit"
                            className="pc-record-btn pc-record-btn-primary"
                            disabled={saving || loadingAppointments}
                        >
                            {saving ? 'Saving...' : 'Save Grooming Record'}
                        </button>

                        <button
                            type="button"
                            className="pc-record-btn pc-record-btn-secondary"
                            onClick={resetCreateForm}
                            disabled={saving}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {editingId !== null && (
                <form
                    ref={editPanelRef}
                    className="pc-record-panel pc-record-edit-panel"
                    onSubmit={saveChanges}
                >
                    <h2>Edit Grooming Record #{editingId}</h2>
                    <p className="pc-record-panel-description">
                        Update the grooming details or replace/remove the photos.
                    </p>

                    <div className="pc-record-form-grid">
                        <div className="pc-record-field full">
                            <label htmlFor="edit_services">
                                Services Performed
                                <input
                                    id="edit_services"
                                    value={editForm.services_performed}
                                    onChange={event =>
                                        setEditForm(previous => ({
                                            ...previous,
                                            services_performed: event.target.value,
                                        }))
                                    }
                                    required
                                />
                            </label>
                        </div>

                        <div className="pc-record-field">
                            <label>
                                Replace Before Photo
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={event => {
                                        handleEditPhoto(
                                            'before_photo',
                                            event.target.files?.[0]
                                        )
                                        event.target.value = ''
                                    }}
                                />
                            </label>

                            {editBeforePreview && (
                                <img
                                    className="pc-record-preview"
                                    src={editBeforePreview}
                                    alt="New before photo preview"
                                />
                            )}

                            <label className="pc-remove-photo-option">
                                <input
                                    type="checkbox"
                                    checked={editForm.remove_before_photo}
                                    onChange={event =>
                                        setEditForm(previous => ({
                                            ...previous,
                                            remove_before_photo: event.target.checked,
                                            before_photo: null,
                                        }))
                                    }
                                />
                                Remove existing before photo
                            </label>
                        </div>

                        <div className="pc-record-field">
                            <label>
                                Replace After Photo
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={event => {
                                        handleEditPhoto(
                                            'after_photo',
                                            event.target.files?.[0]
                                        )
                                        event.target.value = ''
                                    }}
                                />
                            </label>

                            {editAfterPreview && (
                                <img
                                    className="pc-record-preview"
                                    src={editAfterPreview}
                                    alt="New after photo preview"
                                />
                            )}

                            <label className="pc-remove-photo-option">
                                <input
                                    type="checkbox"
                                    checked={editForm.remove_after_photo}
                                    onChange={event =>
                                        setEditForm(previous => ({
                                            ...previous,
                                            remove_after_photo: event.target.checked,
                                            after_photo: null,
                                        }))
                                    }
                                />
                                Remove existing after photo
                            </label>
                        </div>

                        <div className="pc-record-field full">
                            <label htmlFor="edit_notes">
                                Grooming Notes
                                <textarea
                                    id="edit_notes"
                                    value={editForm.notes}
                                    onChange={event =>
                                        setEditForm(previous => ({
                                            ...previous,
                                            notes: event.target.value,
                                        }))
                                    }
                                    placeholder="Enter grooming notes..."
                                />
                            </label>
                        </div>
                    </div>

                    <div className="pc-record-actions">
                        <button
                            type="submit"
                            className="pc-record-btn pc-record-btn-primary"
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>

                        <button
                            type="button"
                            className="pc-record-btn pc-record-btn-secondary"
                            onClick={cancelEditing}
                            disabled={saving}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {loading ? (
                <div className="pc-record-empty">
                    Loading grooming records...
                </div>
            ) : records.length === 0 ? (
                <div className="pc-record-empty">
                    <div className="pc-record-empty-icon">🐾</div>
                    <strong>No grooming records found</strong>
                    Grooming records will appear here after they are created.
                </div>
            ) : (
                <>
                    <div className="pc-record-table-desktop">
                        <div className="pc-record-table-wrap">
                            <table className="pc-record-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Appointment</th>
                                        <th>Pet</th>
                                        <th>Customer</th>
                                        <th>Groomer</th>
                                        <th>Services</th>
                                        <th>Date</th>
                                        <th>Before Photo</th>
                                        <th>After Photo</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {records.map(record => (
                                        <tr key={record.id}>
                                            <td>
                                                <span className="record-id">
                                                    #{record.id}
                                                </span>
                                            </td>

                                            <td>#{record.appointment_id}</td>
                                            <td>{record.pet?.name || 'N/A'}</td>
                                            <td>{record.appointment?.user?.name || 'N/A'}</td>
                                            <td>{record.groomer_profile?.user?.name || 'N/A'}</td>
                                            <td>{record.services_performed || 'N/A'}</td>
                                            <td>{formatDate(record.grooming_date)}</td>

                                            <td>
                                                {record.before_photo ? (
                                                    <button
                                                        type="button"
                                                        className="pc-record-photo-button"
                                                        onClick={() =>
                                                            openPhoto(
                                                                record.before_photo,
                                                                `${record.pet?.name || 'Pet'} - Before Grooming`
                                                            )
                                                        }
                                                    >
                                                        View Photo
                                                    </button>
                                                ) : (
                                                    <span style={{ color: '#879287' }}>
                                                        No photo
                                                    </span>
                                                )}
                                            </td>

                                            <td>
                                                {record.after_photo ? (
                                                    <button
                                                        type="button"
                                                        className="pc-record-photo-button"
                                                        onClick={() =>
                                                            openPhoto(
                                                                record.after_photo,
                                                                `${record.pet?.name || 'Pet'} - After Grooming`
                                                            )
                                                        }
                                                    >
                                                        View Photo
                                                    </button>
                                                ) : (
                                                    <span style={{ color: '#879287' }}>
                                                        No photo
                                                    </span>
                                                )}
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="pc-record-btn pc-record-btn-primary"
                                                    onClick={() => startEditing(record)}
                                                >
                                                    Edit
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="pc-record-mobile">
                        {records.map(record => (
                            <div
                                className="pc-record-card"
                                key={record.id}
                            >
                                <div className="pc-record-card-heading">
                                    <h3>{record.pet?.name || 'Pet'}</h3>

                                    <span className="pc-record-id-pill">
                                        Record #{record.id}
                                    </span>
                                </div>

                                <p>
                                    <strong>Appointment:</strong>{' '}
                                    #{record.appointment_id}
                                </p>

                                <p>
                                    <strong>Customer:</strong>{' '}
                                    {record.appointment?.user?.name || 'N/A'}
                                </p>

                                <p>
                                    <strong>Groomer:</strong>{' '}
                                    {record.groomer_profile?.user?.name || 'N/A'}
                                </p>

                                <p>
                                    <strong>Services:</strong>{' '}
                                    {record.services_performed || 'N/A'}
                                </p>

                                <p>
                                    <strong>Notes:</strong>{' '}
                                    {record.notes || 'No notes'}
                                </p>

                                <p>
                                    <strong>Grooming Date:</strong>{' '}
                                    {formatDate(record.grooming_date)}
                                </p>

                                <div className="pc-record-photos">
                                    {renderPhoto(
                                        record.before_photo,
                                        'Before Grooming',
                                        record.pet?.name
                                    )}

                                    {renderPhoto(
                                        record.after_photo,
                                        'After Grooming',
                                        record.pet?.name
                                    )}
                                </div>

                                <button
                                    type="button"
                                    className="pc-record-btn pc-record-btn-primary"
                                    onClick={() => startEditing(record)}
                                >
                                    Edit Record / Photos
                                </button>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {selectedPhoto && (
                <div
                    className="pc-photo-modal-overlay"
                    onClick={() => setSelectedPhoto(null)}
                >
                    <div
                        className="pc-photo-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="pc-photo-modal-close"
                            onClick={() => setSelectedPhoto(null)}
                            aria-label="Close photo preview"
                        >
                            ×
                        </button>

                        <h3>{selectedPhoto.title}</h3>

                        <img
                            src={selectedPhoto.url}
                            alt={selectedPhoto.title}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}

export default GroomingRecords
