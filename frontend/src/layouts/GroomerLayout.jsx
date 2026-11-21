import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function GroomerLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    const menuItems = [
        { name: 'Dashboard', path: '/groomer', icon: '📊' },
        { name: 'My Appointments', path: '/groomer/appointments', icon: '📅' },
        { name: 'Grooming Records', path: '/groomer/grooming-records', icon: '✂️' },
        { name: 'My Profile', path: '/groomer/profile', icon: '👤' },
    ]

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <aside className="sidebar">
                <h2 className="sidebar-brand">🐾 PawCare</h2>

                <p className="sidebar-label">GROOMER MENU</p>

                <nav className="sidebar-nav">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === '/groomer'}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <span>{item.icon}</span>
                            <span>{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-user">
                    <p>👤 {user?.name || 'Groomer'}</p>

                    <button
                        onClick={handleLogout}
                        className="sidebar-logout"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            <main style={{
                flex: 1,
                padding: '30px',
                background: '#f4f6f9',
                minWidth: 0,
            }}>
                <Outlet />
            </main>
        </div>
    )
}

export default GroomerLayout