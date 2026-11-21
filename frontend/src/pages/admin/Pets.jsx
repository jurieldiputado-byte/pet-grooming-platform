import { useEffect, useState } from 'react'
import api from '../../api/axios'

function Pets() {
    const [pets, setPets] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        fetchPets()
    }, [])

    const fetchPets = async () => {
        try {
            setLoading(true)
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
        `${pet.name} ${pet.species} ${pet.breed || ''}`
            .toLowerCase()
            .includes(search.toLowerCase())
    )

    return (
        <div style={{ padding: '25px' }}>
            <h1>Pets Management</h1>
            <p>View and manage registered pets.</p>

            <input
                type="text"
                placeholder="Search pet name, species, or breed..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                    padding: '10px',
                    width: '100%',
                    maxWidth: '400px',
                    marginBottom: '20px'
                }}
            />

            {loading ? (
                <p>Loading pets...</p>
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
                            <th>ID</th>
                            <th>Pet Name</th>
                            <th>Species</th>
                            <th>Breed</th>
                            <th>Gender</th>
                            <th>Owner</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredPets.length > 0 ? (
                            filteredPets.map((pet) => (
                                <tr key={pet.id}>
                                    <td>{pet.id}</td>
                                    <td>{pet.name}</td>
                                    <td>{pet.species}</td>
                                    <td>{pet.breed || 'N/A'}</td>
                                    <td>{pet.gender || 'N/A'}</td>
                                    <td>{pet.user?.name || 'N/A'}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                                    No pets found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}
        </div>
    )
}

export default Pets