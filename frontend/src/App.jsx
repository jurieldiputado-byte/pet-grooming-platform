
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoadingState from './components/LoadingState'

// Authentication
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'

// Customer pages
import GettingStarted from './pages/customer/GettingStarted'
import CustomerDashboard from './pages/customer/CustomerDashboard'
import CustomerProfile from './pages/customer/CustomerProfile'
import MyPets from './pages/customer/MyPets'
import BookAppointment from './pages/customer/BookAppointment'
import MyAppointments from './pages/customer/MyAppointments'
import GroomingHistory from './pages/customer/GroomingHistory'
import CustomerInquiries from './pages/customer/Inquiries'
import CustomerFeedback from './pages/customer/Feedback'
import CustomerLayout from './layouts/CustomerLayout'

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProfile from './pages/admin/AdminProfile'
import AdminLayout from './layouts/AdminLayout'
import Appointments from './pages/admin/Appointments'
import Customers from './pages/admin/Customers'
import Pets from './pages/admin/Pets'
import Services from './pages/admin/Services'
import Groomers from './pages/admin/Groomers'
import Feedback from './pages/admin/Feedback'
import GroomingRecords from './pages/admin/GroomingRecords'
import IncomeReports from './pages/admin/IncomeReports'
import Inquiries from './pages/admin/Inquiries'
import Payments from './pages/admin/Payments'

// Groomer pages
import GroomerLayout from './layouts/GroomerLayout'
import GroomerDashboard from './pages/groomer/GroomerDashboard'
import GroomerAppointments from './pages/groomer/GroomerAppointments'
import GroomerGroomingRecords from './pages/groomer/GroomerGroomingRecords'
import GroomerProfile from './pages/groomer/GroomerProfile'


// PROTECTED ROUTE
function ProtectedRoute({ children, allowedRole }) {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                background: 'var(--pc-bg)',
                padding: '24px'
            }}>
                <LoadingState message="Loading PawCare..." />
            </div>
        )
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    if (user.role !== allowedRole) {
        return <Navigate to="/login" replace />
    }

    return children
}


// MAIN APP
function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>

                    {/* HOME */}
                    <Route
                        path="/"
                        element={<Navigate to="/login" replace />}
                    />

                    {/* AUTHENTICATION */}
                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    <Route
                        path="/forgot-password"
                        element={<ForgotPassword />}
                    />


                    {/* FIRST-TIME CUSTOMER GETTING STARTED */}
                    <Route
                        path="/customer/getting-started"
                        element={
                            <ProtectedRoute allowedRole="customer">
                                <GettingStarted />
                            </ProtectedRoute>
                        }
                    />


                    {/* CUSTOMER DASHBOARD AND SIDEBAR */}
                    <Route
                        path="/customer"
                        element={
                            <ProtectedRoute allowedRole="customer">
                                <CustomerLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<CustomerDashboard />} />

                        <Route path="profile" element={<CustomerProfile />} />

                        <Route path="pets" element={<MyPets />} />

                        <Route path="book-appointment" element={<BookAppointment />} />

                        <Route path="appointments" element={<MyAppointments />} />

                        <Route path="grooming-history" element={<GroomingHistory />} />

                        <Route path="inquiries" element={<CustomerInquiries />} />

                        <Route path="feedback" element={<CustomerFeedback />} />
                    </Route>


                    {/* ADMIN DASHBOARD AND SIDEBAR */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute allowedRole="admin">
                                <AdminLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<AdminDashboard />} />

                        <Route path="profile" element={<AdminProfile />} />

                        <Route path="income-reports" element={<IncomeReports />} />

                        <Route path="payments" element={<Payments />} />

                        <Route path="appointments" element={<Appointments />} />

                        <Route path="customers" element={<Customers />} />

                        <Route path="pets" element={<Pets />} />

                        <Route path="services" element={<Services />} />

                        <Route path="groomers" element={<Groomers />} />

                        <Route path="inquiries" element={<Inquiries />} />

                        <Route path="feedback" element={<Feedback />} />

                        <Route path="grooming-records" element={<GroomingRecords />} />
                    </Route>


                    {/* GROOMER DASHBOARD AND SIDEBAR */}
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


                    {/* UNKNOWN ROUTES */}
                    <Route
                        path="*"
                        element={<Navigate to="/login" replace />}
                    />

                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}

export default App
