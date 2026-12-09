
import { useEffect, useState } from 'react'
import api from '../../api/axios'

function Pets() {
    const [pets, setPets] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [error, setError] = useState('')
    const [selectedPet, setSelectedPet] = useState(null)

    useEffect(() => {
        fetchPets()
    }, [])

    const fetchPets = async () => {
        try {
            setLoading(true)
            setError('')
            const response = await api.get('/pets')
            setPets(response.data.pets || [])
        } catch (err) {
            setError('Failed to load pets.')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const filteredPets = pets.filter((pet) =>
        `${pet.name || ''} ${pet.species || ''} ${pet.breed || ''} ${pet.user?.name || ''}`
            .toLowerCase()
            .includes(search.toLowerCase())
    )

    const displayValue = (value) => {
        if (value === null || value === undefined || value === '') {
            return 'N/A'
        }
        return value
    }

    const formatDate = (date) => {
        if (!date) return 'N/A'

        const parsedDate = new Date(`${date}T00:00:00`)

        if (Number.isNaN(parsedDate.getTime())) return date

        return parsedDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    const pageStyle = {
        padding: 'clamp(12px, 3vw, 25px)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        minWidth: 0
    }

    const cellStyle = {
        padding: '13px 12px',
        borderBottom: '1px solid #e8eee9',
        textAlign: 'left',
        overflowWrap: 'anywhere'
    }

    const cardStyle = {
        background: '#fff',
        border: '1px solid #e5ebe6',
        borderRadius: '12px',
        padding: '16px',
        boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
        minWidth: 0
    }

    const detailRowStyle = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '16px',
        padding: '12px 0',
        borderBottom: '1px solid #edf1ed',
        flexWrap: 'wrap'
    }

    const detailLabelStyle = {
        color: '#647568',
        fontSize: '13px',
        fontWeight: 600
    }

    const detailValueStyle = {
        color: '#263a2e',
        fontSize: '14px',
        fontWeight: 600,
        textAlign: 'right',
        overflowWrap: 'anywhere'
    }

    const DetailRow = ({ label, value }) => (
        <div style={detailRowStyle}>
            <span style={detailLabelStyle}>{label}</span>
            <span style={detailValueStyle}>{displayValue(value)}</span>
        </div>
    )

    return (
        <div style={pageStyle}>
            <style>{`
                .pets-desktop-table {
                    display: block;
                    width: 100%;
                    overflow-x: auto;
                    background: white;
                    border-radius: 12px;
                    border: 1px solid #e5ebe6;
                }

                .pets-mobile-list {
                    display: none;
                }

                .pets-search {
                    display: block;
                    width: 100%;
                    max-width: 400px;
                    padding: 12px 14px;
                    margin-bottom: 20px;
                    border: 1px solid #dce5dc;
                    border-radius: 9px;
                    box-sizing: border-box;
                    font-size: 15px;
                    outline: none;
                }

                .pets-search:focus {
                    border-color: #668b70;
                    box-shadow: 0 0 0 3px rgba(102,139,112,0.12);
                }

                .pet-view-button {
                    background: #e8f1e9;
                    color: #315b3b;
                    border: 1px solid #d5e5d7;
                    border-radius: 7px;
                    padding: 7px 12px;
                    font-size: 12px;
                    font-weight: 700;
                    cursor: pointer;
                    white-space: nowrap;
                }

                .pet-view-button:hover {
                    background: #d8e9da;
                }

                .pet-close-button {
                    background: #f0f3f0;
                    color: #405346;
                    border: none;
                    border-radius: 8px;
                    padding: 10px 16px;
                    font-weight: 600;
                    cursor: pointer;
                }

                .pet-close-button:hover {
                    background: #e4eae4;
                }

                .pet-modal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(22, 37, 27, 0.55);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 16px;
                    z-index: 9999;
                    overflow-y: auto;
                }

                .pet-modal {
                    background: #fff;
                    width: 100%;
                    max-width: 520px;
                    max-height: 90vh;
                    overflow-y: auto;
                    border-radius: 16px;
                    padding: 24px;
                    box-sizing: border-box;
                    box-shadow: 0 15px 45px rgba(0,0,0,0.2);
                }

                @media (max-width: 768px) {
                    .pets-desktop-table {
                        display: none;
                    }

                    .pets-mobile-list {
                        display: grid;
                        grid-template-columns: minmax(0, 1fr);
                        gap: 14px;
                    }

                    .pets-mobile-list p {
                        overflow-wrap: anywhere;
                        margin: 9px 0;
                    }

                    .pets-search {
                        max-width: 100%;
                    }

                    .pet-modal {
                        padding: 19px;
                    }
                }
            `}</style>

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '8px'
            }}>
                <div>
                    <h1 style={{ marginTop: 0, color: '#294b35' }}>
                        Pets Management
                    </h1>
                    <p style={{ color: '#718074', marginTop: 0 }}>
                        View and manage registered pets.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchPets}
                    style={{
                        background: '#315b3b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '10px 15px',
                        cursor: 'pointer',
                        fontWeight: 600
                    }}
                >
                    Refresh
                </button>
            </div>

            <input
                className="pets-search"
                type="text"
                placeholder="Search pet name, species, breed, or owner..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {!loading && !error && (
                <p style={{
                    color: '#718074',
                    fontSize: '13px',
                    marginBottom: '12px'
                }}>
                    Showing {filteredPets.length} of {pets.length} pets
                </p>
            )}

            {loading ? (
                <p>Loading pets...</p>
            ) : error ? (
                <div style={{
                    background: '#fff1f0',
                    color: '#b42318',
                    padding: '15px',
                    borderRadius: '9px'
                }}>
                    {error}
                    <button
                        type="button"
                        onClick={fetchPets}
                        style={{ marginLeft: '10px' }}
                    >
                        Try Again
                    </button>
                </div>
            ) : filteredPets.length === 0 ? (
                <p style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '10px',
                    textAlign: 'center'
                }}>
                    No pets found.
                </p>
            ) : (
                <>
                    {/* Desktop table */}
                    <div className="pets-desktop-table">
                        <table style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            backgroundColor: 'white'
                        }}>
                            <thead>
                                <tr style={{
                                    background: '#f3f7f3',
                                    color: '#405346'
                                }}>
                                    {[
                                        'ID',
                                        'Pet Name',
                                        'Species',
                                        'Breed',
                                        'Gender',
                                        'Owner',
                                        'Action'
                                    ].map((heading) => (
                                        <th key={heading} style={cellStyle}>
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPets.map((pet) => (
                                    <tr key={pet.id}>
                                        <td style={cellStyle}>#{pet.id}</td>
                                        <td style={cellStyle}>
                                            <strong>{pet.name}</strong>
                                        </td>
                                        <td style={cellStyle}>
                                            {displayValue(pet.species)}
                                        </td>
                                        <td style={cellStyle}>
                                            {displayValue(pet.breed)}
                                        </td>
                                        <td style={cellStyle}>
                                            {displayValue(pet.gender)}
                                        </td>
                                        <td style={cellStyle}>
                                            {displayValue(pet.user?.name)}
                                        </td>
                                        <td style={cellStyle}>
                                            <button
                                                type="button"
                                                className="pet-view-button"
                                                onClick={() => setSelectedPet(pet)}
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile pet cards */}
                    <div className="pets-mobile-list">
                        {filteredPets.map((pet) => (
                            <div key={pet.id} style={cardStyle}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '10px',
                                    flexWrap: 'wrap',
                                    marginBottom: '12px'
                                }}>
                                    <h3 style={{
                                        margin: 0,
                                        color: '#315b3b',
                                        overflowWrap: 'anywhere'
                                    }}>
                                        {pet.name}
                                    </h3>

                                    <span style={{
                                        background: '#e8f1e9',
                                        color: '#315b3b',
                                        padding: '5px 10px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        fontWeight: 'bold'
                                    }}>
                                        ID: {pet.id}
                                    </span>
                                </div>

                                <p><strong>Species:</strong> {displayValue(pet.species)}</p>
                                <p><strong>Breed:</strong> {displayValue(pet.breed)}</p>
                                <p><strong>Gender:</strong> {displayValue(pet.gender)}</p>
                                <p><strong>Owner:</strong> {displayValue(pet.user?.name)}</p>

                                <button
                                    type="button"
                                    className="pet-view-button"
                                    style={{ marginTop: '10px', width: '100%', padding: '10px' }}
                                    onClick={() => setSelectedPet(pet)}
                                >
                                    View Details
                                </button>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Pet Details Modal */}
            {selectedPet && (
                <div
                    className="pet-modal-overlay"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setSelectedPet(null)
                        }
                    }}
                >
                    <div
                        className="pet-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="pet-modal-title"
                    >
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '12px',
                            marginBottom: '20px'
                        }}>
                            <div>
                                <p style={{
                                    color: '#78917c',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    margin: '0 0 5px'
                                }}>
                                    PET INFORMATION
                                </p>
                                <h2
                                    id="pet-modal-title"
                                    style={{
                                        color: '#294b35',
                                        margin: 0,
                                        fontSize: '22px'
                                    }}
                                >
                                    {selectedPet.name}
                                </h2>
                            </div>

                            <span style={{
                                background: '#e8f1e9',
                                color: '#315b3b',
                                borderRadius: '20px',
                                padding: '6px 11px',
                                fontSize: '12px',
                                fontWeight: 700
                            }}>
                                #{selectedPet.id}
                            </span>
                        </div>

                        <h3 style={{
                            color: '#315b3b',
                            fontSize: '15px',
                            marginBottom: '5px'
                        }}>
                            Pet Details
                        </h3>

                        <DetailRow label="Pet Name" value={selectedPet.name} />
                        <DetailRow label="Species" value={selectedPet.species} />
                        <DetailRow label="Breed" value={selectedPet.breed} />
                        <DetailRow label="Gender" value={selectedPet.gender} />
                        <DetailRow
                            label="Birth Date"
                            value={formatDate(selectedPet.birth_date)}
                        />

                        <h3 style={{
                            color: '#315b3b',
                            fontSize: '15px',
                            marginTop: '24px',
                            marginBottom: '5px'
                        }}>
                            Owner Information
                        </h3>

                        <DetailRow
                            label="Owner Name"
                            value={selectedPet.user?.name}
                        />
                        <DetailRow
                            label="Owner Email"
                            value={selectedPet.user?.email}
                        />
                        <DetailRow
                            label="Owner ID"
                            value={selectedPet.user?.id}
                        />

                        <div style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            marginTop: '24px'
                        }}>
                            <button
                                type="button"
                                className="pet-close-button"
                                onClick={() => setSelectedPet(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Pets
