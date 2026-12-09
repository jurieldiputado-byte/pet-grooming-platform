import { useCallback, useEffect, useState } from 'react'
import api from '../../api/axios'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import AlertBanner from '../../components/AlertBanner'
import LoadingState from '../../components/LoadingState'
import EmptyState from '../../components/EmptyState'
import Modal from '../../components/Modal'
import { ImageIcon, PawIcon, ScissorsIcon } from '../../components/Icons'

function GroomingHistory() {
    const [records, setRecords] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedPhoto, setSelectedPhoto] = useState(null)

    const fetchRecords = useCallback(async () => {
        try {
            setError('')

            const response = await api.get('/grooming-records')
            setRecords(response.data.grooming_records || [])
        } catch (err) {
            console.error('Failed to load grooming history:', err)
            setError('Unable to load grooming history. Please try again.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        let active = true

        const loadInitialRecords = async () => {
            try {
                const response = await api.get('/grooming-records')
                if (!active) return
                setError('')
                setRecords(response.data.grooming_records || [])
            } catch (err) {
                if (!active) return
                console.error('Failed to load grooming history:', err)
                setError('Unable to load grooming history. Please try again.')
            } finally {
                if (active) setLoading(false)
            }
        }

        loadInitialRecords()

        return () => {
            active = false
        }
    }, [])

    // Convert stored Laravel photo paths into public URLs
    const getPhotoUrl = (photoPath) => {
        if (!photoPath) return null

        if (
            photoPath.startsWith('http://') ||
            photoPath.startsWith('https://')
        ) {
            return photoPath
        }

        const apiUrl = import.meta.env.VITE_API_URL ||
            'http://127.0.0.1:8000/api'

        const baseUrl = apiUrl.replace(/\/api\/?$/, '').replace(/\/$/, '')

        const cleanPath = photoPath
            .replace(/^\/+/, '')
            .replace(/^storage\//, '')

        const encodedPath = cleanPath
            .split('/')
            .map(segment => encodeURIComponent(segment))
            .join('/')

        return `${baseUrl}/storage/${encodedPath}`
    }

    const formatDate = (dateString) => {
        if (!dateString) return 'Date not available'

        const datePart = String(dateString).split('T')[0]
        const parts = datePart.split('-')

        if (parts.length !== 3) return dateString

        const [year, month, day] = parts

        const date = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        )

        if (Number.isNaN(date.getTime())) return dateString

        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    if (loading) {
        return (
            <div className="pc-page">
                <LoadingState message="Loading grooming history..." />
            </div>
        )
    }

    return (
        <div className="pc-page">
            <PageHeader
                eyebrow="Records & Photos"
                title="Grooming History"
                subtitle="See your pet's grooming journey and amazing transformations!"
            />

            {error && (
                <AlertBanner variant="error">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                        <span>{error}</span>
                        <button
                            type="button"
                            onClick={fetchRecords}
                            className="pc-btn pc-btn-danger pc-btn-sm"
                        >
                            Try Again
                        </button>
                    </div>
                </AlertBanner>
            )}

            {!error && records.length === 0 ? (
                <EmptyState
                    icon={<ScissorsIcon size={24} />}
                    title="No Grooming History Yet"
                    description="Your pet's completed grooming records and photos will appear here."
                />
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
                    gap: '20px',
                }}>
                    {records.map(record => {
                        const beforePhoto = getPhotoUrl(record.before_photo)
                        const afterPhoto = getPhotoUrl(record.after_photo)

                        return (
                            <article
                                key={record.id}
                                className="pc-card"
                                style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '18px' }}
                            >
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '10px',
                                    flexWrap: 'wrap',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{
                                            width: '38px',
                                            height: '38px',
                                            borderRadius: 'var(--pc-radius-sm)',
                                            background: 'var(--pc-sage-soft)',
                                            color: 'var(--pc-forest)',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                        }}>
                                            <PawIcon size={18} />
                                        </div>
                                        <div>
                                            <h2 style={{ margin: 0, fontSize: '18px' }}>
                                                {record.pet?.name || 'Unknown Pet'}
                                            </h2>
                                            <p style={{ margin: '2px 0 0', color: 'var(--pc-text-muted)', fontSize: '12.5px' }}>
                                                {formatDate(record.grooming_date)}
                                            </p>
                                        </div>
                                    </div>

                                    <StatusBadge status="completed" label="Completed" />
                                </div>

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                                    gap: '12px',
                                }}>
                                    <div style={{ minWidth: 0 }}>
                                        <h3 style={{
                                            fontSize: '12.5px',
                                            color: 'var(--pc-warning-text)',
                                            margin: '0 0 8px',
                                            textAlign: 'center',
                                        }}>
                                            Before Grooming
                                        </h3>

                                        {beforePhoto ? (
                                            <button
                                                type="button"
                                                onClick={() => setSelectedPhoto({
                                                    url: beforePhoto,
                                                    title: `${record.pet?.name || 'Pet'} - Before Grooming`
                                                })}
                                                style={photoButtonStyle}
                                            >
                                                <img
                                                    src={beforePhoto}
                                                    alt={`${record.pet?.name || 'Pet'} before grooming`}
                                                    style={photoStyle}
                                                    onError={(event) => {
                                                        event.currentTarget.style.display = 'none'
                                                        event.currentTarget.nextSibling.style.display = 'flex'
                                                    }}
                                                />

                                                <div style={photoErrorStyle}>
                                                    Photo unavailable
                                                </div>
                                            </button>
                                        ) : (
                                            <div style={noPhotoStyle}>
                                                <ImageIcon size={24} />
                                                <span>No before photo</span>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ minWidth: 0 }}>
                                        <h3 style={{
                                            fontSize: '12.5px',
                                            color: 'var(--pc-forest)',
                                            margin: '0 0 8px',
                                            textAlign: 'center',
                                        }}>
                                            After Grooming
                                        </h3>

                                        {afterPhoto ? (
                                            <button
                                                type="button"
                                                onClick={() => setSelectedPhoto({
                                                    url: afterPhoto,
                                                    title: `${record.pet?.name || 'Pet'} - After Grooming`
                                                })}
                                                style={photoButtonStyle}
                                            >
                                                <img
                                                    src={afterPhoto}
                                                    alt={`${record.pet?.name || 'Pet'} after grooming`}
                                                    style={photoStyle}
                                                    onError={(event) => {
                                                        event.currentTarget.style.display = 'none'
                                                        event.currentTarget.nextSibling.style.display = 'flex'
                                                    }}
                                                />

                                                <div style={photoErrorStyle}>
                                                    Photo unavailable
                                                </div>
                                            </button>
                                        ) : (
                                            <div style={noPhotoStyle}>
                                                <ImageIcon size={24} />
                                                <span>No after photo</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div style={{
                                    paddingTop: '14px',
                                    borderTop: '1px solid var(--pc-border)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '10px',
                                }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
                                        <div style={{ background: 'var(--pc-bg)', padding: '10px 12px', borderRadius: 'var(--pc-radius-sm)' }}>
                                            <span style={detailLabelStyle}>Groomer</span>
                                            <strong style={{ fontSize: '13.5px' }}>
                                                {record.groomer_profile?.user?.name || 'N/A'}
                                            </strong>
                                        </div>

                                        <div style={{ background: 'var(--pc-bg)', padding: '10px 12px', borderRadius: 'var(--pc-radius-sm)' }}>
                                            <span style={detailLabelStyle}>Services Performed</span>
                                            <strong style={{ fontSize: '13.5px' }}>
                                                {record.services_performed || 'N/A'}
                                            </strong>
                                        </div>
                                    </div>

                                    <div style={{ background: 'var(--pc-cream)', padding: '10px 12px', borderRadius: 'var(--pc-radius-sm)' }}>
                                        <span style={detailLabelStyle}>Grooming Notes</span>
                                        <p style={{
                                            margin: 0,
                                            color: 'var(--pc-text-secondary)',
                                            fontSize: '13px',
                                            lineHeight: 1.55,
                                            overflowWrap: 'anywhere',
                                        }}>
                                            {record.notes || 'No additional notes.'}
                                        </p>
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            )}

            <div className="pc-card-cream" style={{ padding: '14px 18px', fontSize: '13.5px', color: 'var(--pc-text-secondary)' }}>
                Total Grooming Records: <strong style={{ color: 'var(--pc-text)' }}>{records.length}</strong>
            </div>

            <Modal
                isOpen={Boolean(selectedPhoto)}
                onClose={() => setSelectedPhoto(null)}
                title={selectedPhoto?.title}
                size="lg"
            >
                {selectedPhoto && (
                    <img
                        src={selectedPhoto.url}
                        alt={selectedPhoto.title}
                        style={{
                            width: '100%',
                            maxHeight: '70vh',
                            objectFit: 'contain',
                            display: 'block',
                            borderRadius: 'var(--pc-radius-md)',
                            background: 'var(--pc-cream)',
                        }}
                    />
                )}
            </Modal>
        </div>
    )
}

const photoButtonStyle = {
    width: '100%',
    height: '190px',
    padding: 0,
    border: '1px solid var(--pc-border)',
    borderRadius: 'var(--pc-radius-md)',
    overflow: 'hidden',
    cursor: 'pointer',
    background: 'var(--pc-cream)',
    position: 'relative',
    display: 'block',
}

const photoStyle = {
    width: '100%',
    height: '190px',
    objectFit: 'cover',
    display: 'block',
}

const photoErrorStyle = {
    display: 'none',
    width: '100%',
    height: '190px',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--pc-text-muted)',
    fontSize: '13px',
}

const noPhotoStyle = {
    height: '190px',
    borderRadius: 'var(--pc-radius-md)',
    background: 'var(--pc-cream)',
    border: '1px dashed var(--pc-border-strong)',
    color: 'var(--pc-text-muted)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12.5px',
}

const detailLabelStyle = {
    display: 'block',
    color: 'var(--pc-text-muted)',
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    marginBottom: '4px',
}

export default GroomingHistory
