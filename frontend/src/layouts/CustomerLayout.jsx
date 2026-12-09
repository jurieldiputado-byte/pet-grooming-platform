import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import AppShell from '../components/AppShell'
import {
    CalendarIcon,
    DashboardIcon,
    HeartIcon,
    MessageIcon,
    PlusIcon,
    ScissorsIcon,
    StarIcon,
    UserIcon,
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

function CustomerLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const [notifications, setNotifications] = useState([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [notificationFilter, setNotificationFilter] = useState('all')
    const [notificationLoading, setNotificationLoading] = useState(false)

    const profilePictureUrl = getPictureUrl(user?.profile_picture)

    const menuItems = [
        { label: 'Dashboard', path: '/customer', icon: <DashboardIcon size={18} />, end: true },
        { label: 'My Profile', path: '/customer/profile', icon: <UserIcon size={18} /> },
        { label: 'My Pets', path: '/customer/pets', icon: <HeartIcon size={18} /> },
        { label: 'Book Appointment', path: '/customer/book-appointment', icon: <PlusIcon size={18} /> },
        { label: 'My Appointments', path: '/customer/appointments', icon: <CalendarIcon size={18} /> },
        { label: 'Grooming History', path: '/customer/grooming-history', icon: <ScissorsIcon size={18} /> },
        { label: 'Inquiries', path: '/customer/inquiries', icon: <MessageIcon size={18} /> },
        { label: 'Feedback', path: '/customer/feedback', icon: <StarIcon size={18} /> },
    ]

    const loadNotifications = useCallback(async (showLoading = false) => {
        try {
            if (showLoading) setNotificationLoading(true)

            const response = await api.get('/notifications')

            setNotifications(response.data.notifications || [])
            setUnreadCount(Number(response.data.unread_count || 0))
        } catch (error) {
            console.error('Unable to load notifications:', error)
        } finally {
            if (showLoading) setNotificationLoading(false)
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
                console.error('Unable to load notifications:', error)
            }
        }

        pollNotifications()

        const interval = setInterval(pollNotifications, 30000)

        return () => {
            active = false
            clearInterval(interval)
        }
    }, [])

    const markAsRead = async (id) => {
        try {
            const selected = notifications.find(
                item => String(item.id) === String(id)
            )

            await api.patch(`/notifications/${id}/read`)

            setNotifications(prev =>
                prev.map(item =>
                    String(item.id) === String(id)
                        ? { ...item, is_read: 1 }
                        : item
                )
            )

            if (
                selected &&
                (!selected.is_read || Number(selected.is_read) === 0)
            ) {
                setUnreadCount(prev => Math.max(0, prev - 1))
            }
        } catch (error) {
            console.error('Unable to mark notification as read:', error)
        }
    }

    const markAllAsRead = async () => {
        try {
            await api.patch('/notifications/read-all')

            setNotifications(prev =>
                prev.map(item => ({ ...item, is_read: 1 }))
            )

            setUnreadCount(0)
        } catch (error) {
            console.error('Unable to mark all notifications as read:', error)
        }
    }

    const formatNotificationDate = (dateValue) => {
        if (!dateValue) return 'Time unavailable'

        const normalizedDate = String(dateValue).replace(' ', 'T')
        const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(normalizedDate)

        const date = new Date(
            hasTimezone ? normalizedDate : `${normalizedDate}Z`
        )

        if (Number.isNaN(date.getTime())) return 'Time unavailable'

        return date.toLocaleString('en-PH', {
            timeZone: 'Asia/Manila',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        })
    }

    const handleNotificationClick = async (notification) => {
        if (!notification.is_read || Number(notification.is_read) === 0) {
            await markAsRead(notification.id)
        }

        const type = String(notification.type || '').toLowerCase()
        const title = String(notification.title || '').toLowerCase()

        if (type.includes('inquiry') || title.includes('inquiry')) {
            navigate('/customer/inquiries')
        } else if (type.includes('feedback') || title.includes('feedback')) {
            navigate('/customer/feedback')
        } else {
            navigate('/customer/appointments')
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

    return (
        <AppShell
            portalLabel="Customer Portal"
            menuLabel="MENU"
            menuItems={menuItems}
            footerTitle="Pet Care Made Easy"
            footerSubtitle="Your pet deserves the best!"
            headerTitle="Customer Dashboard"
            headerSubtitle="Welcome back! Manage your pets and appointments."
            user={user}
            roleLabel="Customer"
            profilePictureUrl={profilePictureUrl}
            notifications={notifications}
            unreadCount={unreadCount}
            loadingNotifications={notificationLoading}
            notificationFilter={notificationFilter}
            onChangeNotificationFilter={setNotificationFilter}
            onOpenNotifications={() => loadNotifications(true)}
            onNotificationClick={handleNotificationClick}
            onMarkAllRead={markAllAsRead}
            formatNotificationDate={formatNotificationDate}
            onOpenProfile={() => navigate('/customer/profile')}
            onLogout={handleLogout}
            logoutLabel="Sign Out"
        />
    )
}

export default CustomerLayout
