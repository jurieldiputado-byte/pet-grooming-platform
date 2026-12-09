import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import AppShell from '../components/AppShell'
import {
    CalendarIcon,
    ChartIcon,
    ClipboardIcon,
    CreditCardIcon,
    DashboardIcon,
    HeartIcon,
    MessageIcon,
    ScissorsIcon,
    StarIcon,
    UserCheckIcon,
    UsersIcon,
} from '../components/Icons'

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
).replace(/\/api\/?$/, '')

function getPictureUrl(path) {
    if (!path) return ''

    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path
    }

    return `${API_BASE_URL}/storage/${path.replace(/^\/+/, '')}`
}

function AdminLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const [notifications, setNotifications] = useState([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [loadingNotifications, setLoadingNotifications] = useState(false)

    const profilePictureUrl = getPictureUrl(user?.profile_picture)

    const fetchNotifications = useCallback(async (showLoading = false) => {
        try {
            if (showLoading) setLoadingNotifications(true)

            const response = await api.get('/notifications')

            setNotifications(response.data.notifications || [])
            setUnreadCount(Number(response.data.unread_count || 0))
        } catch (error) {
            console.error('Failed to load admin notifications:', error)
        } finally {
            if (showLoading) setLoadingNotifications(false)
        }
    }, [])

    useEffect(() => {
        let active = true

        const pollNotifications = async () => {
            try {
                const response = await api.get('/notifications')
                if (!active) return
                setNotifications(response.data.notifications || [])
                setUnreadCount(Number(response.data.unread_count || 0))
            } catch (error) {
                console.error('Failed to load admin notifications:', error)
            }
        }

        pollNotifications()

        const interval = setInterval(pollNotifications, 30000)

        return () => {
            active = false
            clearInterval(interval)
        }
    }, [])

    const isUnread = (notification) => Number(notification.is_read) === 0

    const formatDate = (date) => {
        if (!date) return ''

        const normalizedDate = /Z$|[+-]\d{2}:\d{2}$/.test(date)
            ? date
            : `${date.replace(' ', 'T')}Z`

        const parsedDate = new Date(normalizedDate)

        if (Number.isNaN(parsedDate.getTime())) {
            return ''
        }

        return parsedDate.toLocaleString('en-PH', {
            timeZone: 'Asia/Manila',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        })
    }

    const markAsRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`)
            await fetchNotifications()
        } catch (error) {
            console.error('Failed to mark notification as read:', error)
        }
    }

    const markAllAsRead = async () => {
        try {
            await api.patch('/notifications/read-all')
            await fetchNotifications()
        } catch (error) {
            console.error('Failed to mark all notifications as read:', error)
        }
    }

    const handleNotificationClick = async (notification) => {
        if (isUnread(notification)) {
            await markAsRead(notification.id)
        }

        const type = String(notification.type || '').toLowerCase()
        const title = String(notification.title || '').toLowerCase()
        const message = String(notification.message || '').toLowerCase()

        if (
            type.includes('inquiry') ||
            title.includes('inquiry') ||
            message.includes('inquiry')
        ) {
            navigate('/admin/inquiries')
        } else if (
            type.includes('feedback') ||
            title.includes('feedback') ||
            message.includes('feedback')
        ) {
            navigate('/admin/feedback')
        } else {
            navigate('/admin/appointments')
        }
    }

    const handleLogout = async () => {
        try {
            await logout()
            navigate('/login')
        } catch (error) {
            console.error('Logout failed:', error)
        }
    }

    const menuItems = [
        { label: 'Dashboard', path: '/admin', icon: <DashboardIcon size={18} />, end: true },
        { label: 'Income Reports', path: '/admin/income-reports', icon: <ChartIcon size={18} /> },
        { label: 'Payments', path: '/admin/payments', icon: <CreditCardIcon size={18} /> },
        { label: 'Appointments', path: '/admin/appointments', icon: <CalendarIcon size={18} /> },
        { label: 'Customers', path: '/admin/customers', icon: <UsersIcon size={18} /> },
        { label: 'Pets', path: '/admin/pets', icon: <HeartIcon size={18} /> },
        { label: 'Services', path: '/admin/services', icon: <ScissorsIcon size={18} /> },
        { label: 'Grooming Records', path: '/admin/grooming-records', icon: <ClipboardIcon size={18} /> },
        { label: 'Groomers', path: '/admin/groomers', icon: <UserCheckIcon size={18} /> },
        { label: 'Inquiries', path: '/admin/inquiries', icon: <MessageIcon size={18} /> },
        { label: 'Feedback', path: '/admin/feedback', icon: <StarIcon size={18} /> },
    ]

    return (
        <AppShell
            portalLabel="Admin Panel"
            menuLabel="MAIN MENU"
            menuItems={menuItems}
            footerTitle="PawCare"
            footerSubtitle="Pet Grooming Platform"
            headerTitle="Admin Dashboard"
            headerSubtitle="Welcome back! Manage your PawCare platform."
            user={user}
            roleLabel="Administrator"
            profilePictureUrl={profilePictureUrl}
            notifications={notifications}
            unreadCount={unreadCount}
            loadingNotifications={loadingNotifications}
            onOpenNotifications={() => fetchNotifications(true)}
            onNotificationClick={handleNotificationClick}
            onMarkAllRead={markAllAsRead}
            onRefreshNotifications={() => fetchNotifications(true)}
            formatNotificationDate={formatDate}
            onOpenProfile={() => navigate('/admin/profile')}
            onLogout={handleLogout}
            logoutLabel="Logout"
        />
    )
}

export default AdminLayout
