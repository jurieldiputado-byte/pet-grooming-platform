import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminLayout from './layouts/AdminLayout'
import Appointments from './pages/admin/Appointments'
import Customers from './pages/admin/Customers'
import Pets from './pages/admin/Pets'
import Services from './pages/admin/Services'
import Groomers from './pages/admin/Groomers'
import Feedback from './pages/admin/Feedback'
import GroomingRecords from './pages/admin/GroomingRecords'
import CustomerDashboard from './pages/customer/CustomerDashboard'
import MyPets from './pages/customer/MyPets'
import BookAppointment from './pages/customer/BookAppointment'
import MyAppointments from './pages/customer/MyAppointments'
import GroomingHistory from './pages/customer/GroomingHistory'
import CustomerLayout from './layouts/CustomerLayout'
import GroomerLayout from './layouts/GroomerLayout'
import GroomerDashboard from './pages/groomer/GroomerDashboard'
import GroomerAppointments from './pages/groomer/GroomerAppointments'
import GroomerGroomingRecords from './pages/groomer/GroomerGroomingRecords'
import GroomerProfile from './pages/groomer/GroomerProfile'
import Inquiries from './pages/admin/Inquiries'
import CustomerInquiries from './pages/customer/Inquiries'
import CustomerFeedback from './pages/customer/Feedback'

function ProtectedRoute({ children, allowedRole }) {
    const { user, loading } = useAuth()

    if (loading) {
        return <div>Loading...</div>
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    if (user.role !== allowedRole) {
        return <Navigate to="/login" replace />
    }

    return children
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Home */}
                    <Route
                        path="/"
                        element={<Navigate to="/login" />}
                    />

                    {/* Authentication */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

{/* Customer Dashboard */}
{/* Customer Dashboard and Sidebar */}
<Route
    path="/customer"
    element={
        <ProtectedRoute allowedRole="customer">
            <CustomerLayout />
        </ProtectedRoute>
    }
>
    <Route path="feedback" element={<CustomerFeedback />} />
    <Route index element={<CustomerDashboard />} />
    <Route path="pets" element={<MyPets />} />
    <Route path="book-appointment" element={<BookAppointment />} />
    <Route path="appointments" element={<MyAppointments />} />
    <Route path="grooming-history" element={<GroomingHistory />} />
    <Route path="inquiries" element={<CustomerInquiries />} />
</Route>

{/* Admin Dashboard and Sidebar */}

<Route
    path="/admin"
    element={
        <ProtectedRoute allowedRole="admin">
            <AdminLayout />
        </ProtectedRoute>
    }
>
    <Route index element={<AdminDashboard />} />                  
    <Route path="appointments" element={<Appointments />} />
    <Route path="customers" element={<Customers />} />
    <Route path="pets" element={<Pets />} />
    <Route path="services" element={<Services />}/>
    <Route path="groomers" element={<Groomers />}/>
    
<Route path="inquiries" element={<Inquiries />}/>   

    <Route path="feedback" element={<Feedback />}/>
    <Route path="grooming-records"element={<GroomingRecords />}/>
</Route>

                    {/* Groomer Dashboard */}
<Route
    path="/groomer"
    element={
        <ProtectedRoute allowedRole="groomer">
            <GroomerLayout />
        </ProtectedRoute>
    }
>
    <Route index element={<GroomerDashboard />} />
    <Route path="appointments" element={<GroomerAppointments />} />
    <Route path="grooming-records" element={<GroomerGroomingRecords />} />
    <Route path="profile" element={<GroomerProfile />} />
</Route>

                    {/* Unknown Routes */}
                    <Route
                        path="*"
                        element={<Navigate to="/login" />}
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}

export default App