
import { useEffect, useState } from 'react'
import api from '../../api/axios'

function formatDate(date) {
    if (!date) return 'N/A'

    const [year, month, day] = date.slice(0, 10).split('-')

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    ).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    })
}

function getPhotoUrl(path) {
    if (!path) return ''

    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path
    }

    const cleanPath = path.replace(/^\/+/, '')
    const storagePath = cleanPath.startsWith('storage/')
        ? cleanPath
        : `storage/${cleanPath}`

    return `http://127.0.0.1:8000/${storagePath}`
}

function GroomerGroomingRecords() {
    const [records, setRecords] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [editingRecord, setEditingRecord] = useState(null)
    const [servicesPerformed, setServicesPerformed] = useState('')
    const [notes, setNotes] = useState('')
    const [beforePhoto, setBeforePhoto] = useState(null)
    const [afterPhoto, setAfterPhoto] = useState(null)
    const [removeBeforePhoto, setRemoveBeforePhoto] = useState(false)
    const [removeAfterPhoto, setRemoveAfterPhoto] = useState(false)
    const [saving, setSaving] = useState(false)

    const [previewPhoto, setPreviewPhoto] = useState(null)

    useEffect(() => {
        fetchRecords()
    }, [])

    const fetchRecords = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get('/grooming-records')
            setRecords(response.data.grooming_records || [])
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load grooming records.'
            )
        } finally {
            setLoading(false)
        }
    }

    const getBeforePhoto = record =>
        record.before_photo_url ||
        record.before_photo ||
        record.before_photo_path ||
        null

    const getAfterPhoto = record =>
        record.after_photo_url ||
        record.after_photo ||
        record.after_photo_path ||
        null

    const openEdit = record => {
        setEditingRecord(record)
        setServicesPerformed(record.services_performed || '')
        setNotes(record.notes || '')
        setBeforePhoto(null)
        setAfterPhoto(null)
        setRemoveBeforePhoto(false)
        setRemoveAfterPhoto(false)
        setError('')
        setSuccess('')
    }

    const closeEdit = () => {
        if (saving) return

        setEditingRecord(null)
        setBeforePhoto(null)
        setAfterPhoto(null)
        setRemoveBeforePhoto(false)
        setRemoveAfterPhoto(false)
    }

    const handlePhotoChange = (file, type) => {
        if (!file) return

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ]

        if (!allowedTypes.includes(file.type)) {
            setError('Please select a JPG, PNG, or WEBP image.')
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Each photo must be 5 MB or smaller.')
            return
        }

        setError('')

        if (type === 'before') {
            setBeforePhoto(file)
            setRemoveBeforePhoto(false)
        } else {
            setAfterPhoto(file)
            setRemoveAfterPhoto(false)
        }
    }

    const saveChanges = async event => {
        event.preventDefault()

        if (!editingRecord) return

        try {
            setSaving(true)
            setError('')
            setSuccess('')

            const formData = new FormData()

            formData.append('services_performed', servicesPerformed)
            formData.append('notes', notes || '')

            if (beforePhoto) {
                formData.append('before_photo', beforePhoto)
            }

            if (afterPhoto) {
                formData.append('after_photo', afterPhoto)
            }

            if (removeBeforePhoto) {
                formData.append('remove_before_photo', '1')
            }

            if (removeAfterPhoto) {
                formData.append('remove_after_photo', '1')
            }

            formData.append('_method', 'PATCH')

            await api.post(
                `/grooming-records/${editingRecord.id}`,
                formData
            )

            setEditingRecord(null)
            setSuccess('Grooming record updated successfully!')
            await fetchRecords()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update grooming record.'
            )
        } finally {
            setSaving(false)
        }
    }

    const photoButton = (path, label) => {
        if (!path) {
            return (
                <span className="gr-no-photo">
                    No photo
                </span>
            )
        }

        return (
            <button
                type="button"
                className="gr-photo-button"
                onClick={() => setPreviewPhoto(getPhotoUrl(path))}
            >
                {label}
            </button>
        )
    }

    if (loading) {
        return (
            <div className="gr-page">
                <div className="gr-loading">
                    Loading grooming records...
                </div>
            </div>
        )
    }

    return (
        <div className="gr-page">
            <style>{`
                .gr-page {
                    color: #293d32;
                    width: 100%;
                }

                .gr-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 16px;
                    margin-bottom: 24px;
                    flex-wrap: wrap;
                }

                .gr-header h1 {
                    margin: 0 0 7px;
                    font-size: 27px;
                    color: #254b37;
                }

                .gr-header p {
                    margin: 0;
                    color: #748078;
                    font-size: 14px;
                }

                .gr-refresh {
                    border: 1px solid #cbdacf;
                    background: #fff;
                    color: #315b40;
                    padding: 10px 16px;
                    border-radius: 9px;
                    cursor: pointer;
                    font-weight: 600;
                }

                .gr-refresh:hover {
                    background: #edf4ee;
                }

                .gr-stats {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 16px;
                    margin-bottom: 22px;
                }

                .gr-stat {
                    background: #fff;
                    border: 1px solid #e5ebe5;
                    border-radius: 13px;
                    padding: 19px;
                    box-shadow: 0 3px 12px rgba(35, 66, 45, .04);
                }

                .gr-stat span {
                    display: block;
                    color: #78847b;
                    font-size: 13px;
                    margin-bottom: 8px;
                }

                .gr-stat strong {
                    font-size: 27px;
                    color: #315b40;
                }

                .gr-alert {
                    padding: 12px 15px;
                    border-radius: 9px;
                    margin-bottom: 16px;
                    font-size: 14px;
                }

                .gr-error {
                    background: #fff0ed;
                    color: #a33d32;
                    border: 1px solid #f4d0c9;
                }

                .gr-success {
                    background: #edf7ef;
                    color: #28633b;
                    border: 1px solid #cce5d1;
                }

                .gr-card {
                    background: #fff;
                    border: 1px solid #e5ebe5;
                    border-radius: 14px;
                    padding: 20px;
                    box-shadow: 0 3px 14px rgba(35, 66, 45, .05);
                }

                .gr-card-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 10px;
                    margin-bottom: 17px;
                }

                .gr-card-heading h2 {
                    font-size: 17px;
                    margin: 0;
                    color: #315b40;
                }

                .gr-card-heading span {
                    font-size: 13px;
                    color: #7b867e;
                }

                .gr-table-wrap {
                    overflow-x: auto;
                    width: 100%;
                }

                .gr-table {
                    width: 100%;
                    border-collapse: collapse;
                    text-align: left;
                    min-width: 950px;
                }

                .gr-table th {
                    background: #f1f6f1;
                    color: #42634b;
                    font-size: 12px;
                    text-transform: uppercase;
                    letter-spacing: .4px;
                    padding: 13px 12px;
                    white-space: nowrap;
                }

                .gr-table td {
                    padding: 14px 12px;
                    border-bottom: 1px solid #edf0ed;
                    font-size: 13px;
                    color: #45544a;
                    vertical-align: middle;
                }

                .gr-table tbody tr:hover {
                    background: #fbfdfb;
                }

                .gr-id {
                    color: #315b40;
                    font-weight: 700;
                }

                .gr-pet {
                    color: #294d35;
                    font-weight: 700;
                }

                .gr-photo-actions {
                    display: flex;
                    gap: 7px;
                    flex-wrap: wrap;
                }

                .gr-photo-button {
                    border: 1px solid #d4e3d6;
                    color: #315b40;
                    background: #f1f7f1;
                    border-radius: 7px;
                    padding: 7px 9px;
                    font-size: 12px;
                    font-weight: 600;
                    cursor: pointer;
                    white-space: nowrap;
                }

                .gr-photo-button:hover {
                    background: #e3efe4;
                }

                .gr-no-photo {
                    color: #929b94;
                    font-size: 12px;
                }

                .gr-edit-button {
                    background: #315b40;
                    color: white;
                    border: none;
                    border-radius: 7px;
                    padding: 8px 12px;
                    font-size: 12px;
                    font-weight: 600;
                    cursor: pointer;
                }

                .gr-edit-button:hover {
                    background: #244832;
                }

                .gr-empty {
                    text-align: center;
                    padding: 35px 15px;
                    color: #7a857d;
                }

                .gr-modal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(20, 35, 25, .55);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 18px;
                    z-index: 9999;
                    overflow-y: auto;
                }

                .gr-modal {
                    background: white;
                    border-radius: 15px;
                    width: 100%;
                    max-width: 560px;
                    max-height: 92vh;
                    overflow-y: auto;
                    padding: 24px;
                    box-shadow: 0 15px 50px rgba(0,0,0,.2);
                }

                .gr-modal h2 {
                    margin: 0 0 7px;
                    color: #315b40;
                    font-size: 21px;
                }

                .gr-modal-subtitle {
                    margin: 0 0 20px;
                    color: #7b867e;
                    font-size: 13px;
                }

                .gr-field {
                    margin-bottom: 16px;
                }

                .gr-field label {
                    display: block;
                    font-size: 13px;
                    font-weight: 700;
                    color: #405a47;
                    margin-bottom: 7px;
                }

                .gr-field input,
                .gr-field textarea {
                    width: 100%;
                    box-sizing: border-box;
                    border: 1px solid #dce5dd;
                    border-radius: 8px;
                    padding: 11px 12px;
                    font: inherit;
                    font-size: 14px;
                    color: #34483a;
                    background: #fff;
                }

                .gr-field textarea {
                    min-height: 95px;
                    resize: vertical;
                }

                .gr-field input:focus,
                .gr-field textarea:focus {
                    outline: 2px solid #d5e7d8;
                    border-color: #7da889;
                }

                .gr-current-photo {
                    margin-top: 9px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    flex-wrap: wrap;
                }

                .gr-current-photo img {
                    width: 75px;
                    height: 65px;
                    object-fit: cover;
                    border-radius: 7px;
                    border: 1px solid #e1e8e1;
                }

                .gr-remove {
                    border: none;
                    background: #fff0ed;
                    color: #a33d32;
                    padding: 7px 9px;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .gr-modal-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                    margin-top: 22px;
                    flex-wrap: wrap;
                }

                .gr-cancel {
                    background: #f0f3f0;
                    color: #526057;
                    border: none;
                    border-radius: 8px;
                    padding: 10px 16px;
                    cursor: pointer;
                    font-weight: 600;
                }

                .gr-save {
                    background: #315b40;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    padding: 10px 17px;
                    cursor: pointer;
                    font-weight: 600;
                }

                .gr-save:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .gr-preview-image {
                    display: block;
                    max-width: 100%;
                    max-height: 75vh;
                    margin: 0 auto;
                    object-fit: contain;
                    border-radius: 9px;
                }

                .gr-preview-close {
                    display: block;
                    margin: 15px auto 0;
                    background: #315b40;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    padding: 9px 18px;
                    cursor: pointer;
                }

                @media (max-width: 650px) {
                    .gr-stats {
                        grid-template-columns: 1fr;
                    }

                    .gr-card {
                        padding: 13px;
                    }

                    .gr-header h1 {
                        font-size: 23px;
                    }

                    .gr-modal {
                        padding: 18px;
                    }
                }
            `}</style>

            <div className="gr-header">
                <div>
                    <h1>Grooming Records</h1>
                    <p>View completed grooming records and service details.</p>
                </div>

                <button
                    type="button"
                    className="gr-refresh"
                    onClick={fetchRecords}
                >
                    ↻ Refresh
                </button>
            </div>

            {error && (
                <div className="gr-alert gr-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="gr-alert gr-success">
                    {success}
                </div>
            )}

            <div className="gr-stats">
                <div className="gr-stat">
                    <span>Total Grooming Records</span>
                    <strong>{records.length}</strong>
                </div>

                <div className="gr-stat">
                    <span>Records With Photos</span>
                    <strong>
                        {records.filter(record =>
                            getBeforePhoto(record) || getAfterPhoto(record)
                        ).length}
                    </strong>
                </div>
            </div>

            <div className="gr-card">
                <div className="gr-card-heading">
                    <h2>Grooming Records List</h2>
                    <span>
                        Showing {records.length} records
                    </span>
                </div>

                {records.length === 0 ? (
                    <div className="gr-empty">
                        No grooming records found.
                    </div>
                ) : (
                    <div className="gr-table-wrap">
                        <table className="gr-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Pet Name</th>
                                    <th>Customer</th>
                                    <th>Services Performed</th>
                                    <th>Notes</th>
                                    <th>Grooming Date</th>
                                    <th>Before Photo</th>
                                    <th>After Photo</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {records.map(record => (
                                    <tr key={record.id}>
                                        <td className="gr-id">
                                            #{record.id}
                                        </td>

                                        <td className="gr-pet">
                                            {record.pet?.name || 'N/A'}
                                        </td>

                                        <td>
                                            {record.appointment?.user?.name || 'N/A'}
                                        </td>

                                        <td>
                                            {record.services_performed || 'N/A'}
                                        </td>

                                        <td>
                                            {record.notes || 'No notes'}
                                        </td>

                                        <td>
                                            {formatDate(record.grooming_date)}
                                        </td>

                                        <td>
                                            {photoButton(
                                                getBeforePhoto(record),
                                                'View Before'
                                            )}
                                        </td>

                                        <td>
                                            {photoButton(
                                                getAfterPhoto(record),
                                                'View After'
                                            )}
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="gr-edit-button"
                                                onClick={() => openEdit(record)}
                                            >
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {editingRecord && (
                <div
                    className="gr-modal-overlay"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) closeEdit()
                    }}
                >
                    <form className="gr-modal" onSubmit={saveChanges}>
                        <h2>Edit Grooming Record</h2>

                        <p className="gr-modal-subtitle">
                            Update record #{editingRecord.id}
                        </p>

                        <div className="gr-field">
                            <label>Services Performed</label>
                            <input
                                type="text"
                                value={servicesPerformed}
                                onChange={event =>
                                    setServicesPerformed(event.target.value)
                                }
                                required
                            />
                        </div>

                        <div className="gr-field">
                            <label>Notes</label>
                            <textarea
                                value={notes}
                                onChange={event => setNotes(event.target.value)}
                                placeholder="Enter grooming notes..."
                            />
                        </div>

                        <div className="gr-field">
                            <label>Before Photo</label>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={event =>
                                    handlePhotoChange(event.target.files?.[0], 'before')
                                }
                            />

                            {getBeforePhoto(editingRecord) && !removeBeforePhoto && (
                                <div className="gr-current-photo">
                                    <img
                                        src={getPhotoUrl(getBeforePhoto(editingRecord))}
                                        alt="Current before grooming"
                                    />

                                    <button
                                        type="button"
                                        className="gr-remove"
                                        onClick={() => setRemoveBeforePhoto(true)}
                                    >
                                        Remove Photo
                                    </button>
                                </div>
                            )}

                            {removeBeforePhoto && (
                                <p className="gr-no-photo">
                                    Before photo will be removed when saved.
                                    <button
                                        type="button"
                                        className="gr-remove"
                                        onClick={() => setRemoveBeforePhoto(false)}
                                    >
                                        Undo
                                    </button>
                                </p>
                            )}

                            {beforePhoto && (
                                <p className="gr-no-photo">
                                    Selected: {beforePhoto.name}
                                </p>
                            )}
                        </div>

                        <div className="gr-field">
                            <label>After Photo</label>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={event =>
                                    handlePhotoChange(event.target.files?.[0], 'after')
                                }
                            />

                            {getAfterPhoto(editingRecord) && !removeAfterPhoto && (
                                <div className="gr-current-photo">
                                    <img
                                        src={getPhotoUrl(getAfterPhoto(editingRecord))}
                                        alt="Current after grooming"
                                    />

                                    <button
                                        type="button"
                                        className="gr-remove"
                                        onClick={() => setRemoveAfterPhoto(true)}
                                    >
                                        Remove Photo
                                    </button>
                                </div>
                            )}

                            {removeAfterPhoto && (
                                <p className="gr-no-photo">
                                    After photo will be removed when saved.
                                    <button
                                        type="button"
                                        className="gr-remove"
                                        onClick={() => setRemoveAfterPhoto(false)}
                                    >
                                        Undo
                                    </button>
                                </p>
                            )}

                            {afterPhoto && (
                                <p className="gr-no-photo">
                                    Selected: {afterPhoto.name}
                                </p>
                            )}
                        </div>

                        <div className="gr-modal-actions">
                            <button
                                type="button"
                                className="gr-cancel"
                                onClick={closeEdit}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="gr-save"
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {previewPhoto && (
                <div
                    className="gr-modal-overlay"
                    onClick={() => setPreviewPhoto(null)}
                >
                    <div className="gr-modal" onClick={event => event.stopPropagation()}>
                        <img
                            src={previewPhoto}
                            alt="Grooming record"
                            className="gr-preview-image"
                        />

                        <button
                            type="button"
                            className="gr-preview-close"
                            onClick={() => setPreviewPhoto(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default GroomerGroomingRecords
