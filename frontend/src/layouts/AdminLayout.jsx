import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function AdminLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    const menuItems = [
        { name: 'Dashboard', path: '/admin', icon: '📊' },
        { name: 'Appointments', path: '/admin/appointments', icon: '📅' },
        { name: 'Customers', path: '/admin/customers', icon: '👥' },
        { name: 'Pets', path: '/admin/pets', icon: '🐶' },
        { name: 'Services', path: '/admin/services', icon: '✂️' },
        { name: 'Grooming Records', path: '/admin/grooming-records', icon: '📋' },
        { name: 'Groomers', path: '/admin/groomers', icon: '🧑‍⚕️' },
        { name: 'Inquiries', path: '/admin/inquiries', icon: '💬' },
        { name: 'Feedback', path: '/admin/feedback', icon: '⭐' },
    ]

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <aside className="sidebar">
                <h2 className="sidebar-brand">🐾 PawCare</h2>

                <p className="sidebar-label">ADMIN MENU</p>

                <nav className="sidebar-nav">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === '/admin'}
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
                    <p>👤 {user?.name || 'Administrator'}</p>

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

export default AdminLayout