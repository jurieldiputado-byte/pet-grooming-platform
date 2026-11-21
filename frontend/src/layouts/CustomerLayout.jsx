import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function CustomerLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    const menuItems = [
        { name: 'Dashboard', path: '/customer', icon: '📊' },
        { name: 'My Pets', path: '/customer/pets', icon: '🐶' },
        { name: 'Book Appointment', path: '/customer/book-appointment', icon: '📅' },
        { name: 'My Appointments', path: '/customer/appointments', icon: '📝' },
        { name: 'Grooming History', path: '/customer/grooming-history', icon: '✂️' },
        { name: 'Inquiries', path: '/customer/inquiries', icon: '💬' },
        { name: 'Feedback', path: '/customer/feedback', icon: '⭐' },
    ]

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <aside style={{
                width: '250px',
                background: '#243447',
                color: 'white',
                padding: '25px 15px',
            }}>
               <h2 style={{
    textAlign: 'center',
    marginBottom: '35px',
    color: '#ffffff',
}}>
    🐾 PawCare
</h2>

                <p style={{ color: '#aab7c4', paddingLeft: '12px' }}>
                    CUSTOMER MENU
                </p>

                <nav>
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === '/customer'}
                            style={({ isActive }) => ({
                                display: 'block',
                                padding: '13px',
                                margin: '6px 0',
                                borderRadius: '8px',
                                color: 'white',
                                textDecoration: 'none',
                                background: isActive ? '#3498db' : 'transparent',
                            })}
                        >
                            {item.icon} &nbsp; {item.name}
                        </NavLink>
                    ))}
                </nav>

                <div style={{ marginTop: '40px', padding: '12px' }}>
                    <p style={{
    color: '#ffffff',
    fontWeight: '600',
}}>
    👤 {user?.name || 'Customer'}
</p>

                    <button
                        onClick={handleLogout}
                        style={{
                            width: '100%',
                            padding: '12px',
                            marginTop: '15px',
                            border: 'none',
                            borderRadius: '8px',
                            background: '#e74c3c',
                            color: 'white',
                            cursor: 'pointer',
                        }}
                    >
                        Logout
                    </button>
                </div>
            </aside>

            <main style={{
                flex: 1,
                padding: '30px',
                background: '#f4f6f9',
            }}>
                <Outlet />
            </main>
        </div>
    )
}

export default CustomerLayout