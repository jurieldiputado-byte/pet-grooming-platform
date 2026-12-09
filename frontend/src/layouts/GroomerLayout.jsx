import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import AppShell from '../components/AppShell'
import {
    CalendarIcon,
    ClipboardIcon,
    DashboardIcon,
    UserIcon,
} from '../components/Icons'

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
).replace(/\/api\/?$/, '')

function getPictureUrl(path) {
    if (!path) return ''

    if (/^https?:\/\//i.test(path)) {
        return path
    }

    return `${API_BASE_URL}/storage/${path.replace(/^\/+/, '')}`
}

function GroomerLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const [notifications, setNotifications] = useState([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [notificationLoading, setNotificationLoading] = useState(false)
    const [notificationFilter, setNotificationFilter] = useState('all')

    const profilePictureUrl = getPictureUrl(user?.profile_picture)

    const menuItems = [
        { label: 'Dashboard', path: '/groomer', icon: <DashboardIcon size={18} />, end: true },
        { label: 'My Appointments', path: '/groomer/appointments', icon: <CalendarIcon size={18} /> },
        { label: 'Grooming Records', path: '/groomer/grooming-records', icon: <ClipboardIcon size={18} /> },
        { label: 'My Profile', path: '/groomer/profile', icon: <UserIcon size={18} /> },
    ]

    const fetchNotifications = useCallback(async (showLoading = false) => {
        try {
            if (showLoading) setNotificationLoading(true)

            const response = await api.get('/notifications')

            setNotifications(response.data.notifications || [])
            setUnreadCount(Number(response.data.unread_count || 0))
        } catch (error) {
            console.error('Failed to load notifications:', error)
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
                console.error('Failed to load notifications:', error)
            }
        }

        pollNotifications()

        const interval = setInterval(pollNotifications, 30000)

        return () => {
            active = false
            clearInterval(interval)
        }
    }, [])

    const handleNotificationClick = async (notification) => {
        try {
            const isUnread =
                !notification.is_read ||
                Number(notification.is_read) === 0

            if (isUnread) {
                await api.patch(`/notifications/${notification.id}/read`)

                setNotifications(previous =>
                    previous.map(item =>
                        String(item.id) === String(notification.id)
                            ? { ...item, is_read: 1 }
                            : item
                    )
                )

                setUnreadCount(previous => Math.max(0, previous - 1))
            }

            navigate('/groomer/appointments')
        } catch (error) {
            console.error('Failed to mark notification as read:', error)
        }
    }

    const handleMarkAllAsRead = async () => {
        try {
            await api.patch('/notifications/read-all')

            setNotifications(previous =>
                previous.map(item => ({
                    ...item,
                    is_read: 1
                }))
            )

            setUnreadCount(0)
        } catch (error) {
            console.error('Failed to mark all notifications as read:', error)
        }
    }

    const formatDate = (dateValue) => {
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
            portalLabel="Groomer Portal"
            menuLabel="MENU"
            menuItems={menuItems}
            footerTitle="Pet Care Made Easy"
            footerSubtitle="Your pet deserves the best!"
            headerTitle="Groomer Dashboard"
            headerSubtitle="Welcome back! Manage your appointments and grooming records."
            user={user}
            roleLabel="Groomer"
            profilePictureUrl={profilePictureUrl}
            notifications={notifications}
            unreadCount={unreadCount}
            loadingNotifications={notificationLoading}
            notificationFilter={notificationFilter}
            onChangeNotificationFilter={setNotificationFilter}
            onOpenNotifications={() => fetchNotifications(true)}
            onNotificationClick={handleNotificationClick}
            onMarkAllRead={handleMarkAllAsRead}
            formatNotificationDate={formatDate}
            onOpenProfile={() => navigate('/groomer/profile')}
            onLogout={handleLogout}
            logoutLabel="Sign Out"
        />
    )
}

export default GroomerLayout
