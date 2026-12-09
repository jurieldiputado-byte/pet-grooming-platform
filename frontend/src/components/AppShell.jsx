import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import pawcareLogo from '../assets/pawcare-logo.jpg'
import {
  BellIcon,
  ChevronDownIcon,
  ClockIcon,
  CloseIcon,
  LogoutIcon,
  MenuIcon,
  PawIcon,
  UserIcon,
} from './Icons'

function AvatarBadge({ name, pictureUrl, size = 'md' }) {
  const [failedUrl, setFailedUrl] = useState('')
  const initial = (name || 'U').charAt(0).toUpperCase()
  const showImage = Boolean(pictureUrl) && failedUrl !== pictureUrl

  return (
    <div className={`pc-avatar ${size === 'lg' ? 'pc-avatar--lg' : ''}`}>
      <span>{initial}</span>
      {showImage && (
        <img
          src={pictureUrl}
          alt={name ? `${name} profile` : 'Profile'}
          onError={() => setFailedUrl(pictureUrl)}
        />
      )}
    </div>
  )
}

function AppShell({
  portalLabel,
  menuLabel = 'Menu',
  menuItems = [],
  footerTitle = 'PawCare',
  footerSubtitle = 'Pet Grooming Platform',
  headerTitle,
  headerSubtitle,
  user,
  roleLabel,
  profilePictureUrl,
  notifications = [],
  unreadCount = 0,
  loadingNotifications = false,
  notificationFilter = 'all',
  onChangeNotificationFilter,
  onOpenNotifications,
  onNotificationClick,
  onMarkAllRead,
  onRefreshNotifications,
  formatNotificationDate,
  onOpenProfile,
  onLogout,
  logoutLabel = 'Sign Out',
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const topbarRightRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        topbarRightRef.current &&
        !topbarRightRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false)
        setProfileOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setNotificationsOpen(false)
        setProfileOpen(false)
        setSidebarOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const isUnread = (notification) =>
    !notification.is_read || Number(notification.is_read) === 0

  const filteredNotifications = notifications.filter((notification) => {
    if (notificationFilter === 'unread') {
      return isUnread(notification)
    }
    return true
  })

  const closeAllMenus = () => {
    setSidebarOpen(false)
    setNotificationsOpen(false)
    setProfileOpen(false)
  }

  return (
    <div className={`pc-shell ${sidebarOpen ? 'sidebar-open' : ''}`}>
      {sidebarOpen && (
        <div
          className="pc-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className="pc-sidebar" aria-label={`${portalLabel} navigation`}>
        <div className="pc-sidebar-brand">
          <img
            src={pawcareLogo}
            alt="PawCare Logo"
            className="pc-sidebar-logo"
          />
          <div>
            <h2>PawCare</h2>
            <span>{portalLabel}</span>
          </div>
        </div>

        <div className="pc-sidebar-section-label">{menuLabel}</div>

        <nav className="pc-sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={closeAllMenus}
              className={({ isActive }) =>
                `pc-nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="pc-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pc-sidebar-footer">
          <div className="pc-sidebar-footer-badge">
            <PawIcon size={18} />
          </div>
          <div>
            <strong>{footerTitle}</strong>
            <small>{footerSubtitle}</small>
          </div>
        </div>
      </aside>

      <div className="pc-shell-workspace">
        <header className="pc-topbar">
          <div className="pc-topbar-left">
            <button
              type="button"
              className="pc-hamburger"
              onClick={() => {
                setSidebarOpen((prev) => !prev)
                setNotificationsOpen(false)
                setProfileOpen(false)
              }}
              aria-label="Toggle navigation menu"
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <CloseIcon size={19} /> : <MenuIcon size={19} />}
            </button>

            <div className="pc-topbar-heading">
              <h1>{headerTitle}</h1>
              {headerSubtitle && <p>{headerSubtitle}</p>}
            </div>
          </div>

          <div className="pc-topbar-right" ref={topbarRightRef}>
            <div className="pc-dropdown-wrap">
              <button
                type="button"
                className="pc-icon-btn"
                onClick={() => {
                  const opening = !notificationsOpen
                  setNotificationsOpen(opening)
                  setProfileOpen(false)
                  setSidebarOpen(false)
                  if (opening && onOpenNotifications) {
                    onOpenNotifications()
                  }
                }}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <BellIcon size={18} />
                {unreadCount > 0 && (
                  <span className="pc-notif-badge">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="pc-popover pc-notif-popover">
                  <div className="pc-notif-head">
                    <div>
                      <h3>Notifications</h3>
                      <p>
                        {unreadCount} unread notification
                        {unreadCount !== 1 ? 's' : ''}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="pc-modal-close"
                      style={{ width: '28px', height: '28px' }}
                      onClick={() => setNotificationsOpen(false)}
                      aria-label="Close notifications"
                    >
                      <CloseIcon size={14} />
                    </button>
                  </div>

                  {onChangeNotificationFilter && (
                    <div className="pc-notif-filters">
                      <button
                        type="button"
                        className={`pc-pill-tab ${
                          notificationFilter === 'all' ? 'active' : ''
                        }`}
                        onClick={() => onChangeNotificationFilter('all')}
                      >
                        All ({notifications.length})
                      </button>

                      <button
                        type="button"
                        className={`pc-pill-tab ${
                          notificationFilter === 'unread' ? 'active' : ''
                        }`}
                        onClick={() => onChangeNotificationFilter('unread')}
                      >
                        Unread ({unreadCount})
                      </button>

                      {unreadCount > 0 && onMarkAllRead && (
                        <button
                          type="button"
                          className="pc-text-link-btn"
                          onClick={onMarkAllRead}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                  )}

                  {!onChangeNotificationFilter && unreadCount > 0 && onMarkAllRead && (
                    <div className="pc-notif-filters">
                      <span style={{ fontSize: '12px', color: 'var(--pc-text-muted)' }}>
                        Recent alerts
                      </span>
                      <button
                        type="button"
                        className="pc-text-link-btn"
                        onClick={onMarkAllRead}
                      >
                        Mark all read
                      </button>
                    </div>
                  )}

                  <div className="pc-notif-list">
                    {loadingNotifications && filteredNotifications.length === 0 ? (
                      <div
                        style={{
                          padding: '28px 16px',
                          textAlign: 'center',
                          fontSize: '13px',
                          color: 'var(--pc-text-muted)',
                        }}
                      >
                        Loading notifications...
                      </div>
                    ) : filteredNotifications.length === 0 ? (
                      <div
                        style={{
                          padding: '30px 16px',
                          textAlign: 'center',
                          color: 'var(--pc-text-muted)',
                        }}
                      >
                        <div style={{ marginBottom: '8px', color: 'var(--pc-sage)' }}>
                          <BellIcon size={24} />
                        </div>
                        <strong
                          style={{
                            display: 'block',
                            fontSize: '13.5px',
                            color: 'var(--pc-text)',
                          }}
                        >
                          {notificationFilter === 'unread'
                            ? 'All caught up!'
                            : 'No notifications yet'}
                        </strong>
                        <p style={{ margin: '4px 0 0', fontSize: '12px' }}>
                          {notificationFilter === 'unread'
                            ? 'You have no unread notifications.'
                            : 'New updates and reminders will appear here.'}
                        </p>
                      </div>
                    ) : (
                      filteredNotifications.map((notification) => {
                        const unread = isUnread(notification)

                        return (
                          <button
                            key={notification.id}
                            type="button"
                            className={`pc-notif-item ${unread ? 'unread' : ''}`}
                            onClick={async () => {
                              setNotificationsOpen(false)
                              if (onNotificationClick) {
                                await onNotificationClick(notification)
                              }
                            }}
                          >
                            <span className="pc-notif-item-icon">
                              <BellIcon size={15} />
                            </span>

                            <span className="pc-notif-item-body">
                              <span className="pc-notif-item-top">
                                <strong>{notification.title}</strong>
                                {unread && <span className="pc-unread-dot" />}
                              </span>

                              <p className="pc-notif-item-msg">
                                {notification.message}
                              </p>

                              <span className="pc-notif-item-meta">
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                  }}
                                >
                                  <ClockIcon size={11} />
                                  {formatNotificationDate
                                    ? formatNotificationDate(notification.created_at)
                                    : notification.created_at}
                                </span>
                                <span>{unread ? 'Unread' : 'Read'}</span>
                              </span>
                            </span>
                          </button>
                        )
                      })
                    )}
                  </div>

                  <div className="pc-notif-footer">
                    {onRefreshNotifications ? (
                      <button
                        type="button"
                        className="pc-text-link-btn"
                        style={{ marginLeft: 0 }}
                        onClick={onRefreshNotifications}
                      >
                        Refresh notifications
                      </button>
                    ) : (
                      <span>
                        Showing {filteredNotifications.length} of{' '}
                        {notifications.length} notifications
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="pc-dropdown-wrap">
              <button
                type="button"
                className="pc-profile-btn"
                onClick={() => {
                  setProfileOpen((prev) => !prev)
                  setNotificationsOpen(false)
                  setSidebarOpen(false)
                }}
                aria-expanded={profileOpen}
                aria-label="Account menu"
              >
                <AvatarBadge
                  name={user?.name || roleLabel}
                  pictureUrl={profilePictureUrl}
                />

                <div className="pc-profile-meta">
                  <strong>{user?.name || roleLabel}</strong>
                  <span>{roleLabel}</span>
                </div>

                <span
                  className="pc-profile-chevron"
                  style={{
                    color: 'var(--pc-text-muted)',
                    display: 'inline-flex',
                  }}
                >
                  <ChevronDownIcon size={15} />
                </span>
              </button>

              {profileOpen && (
                <div className="pc-popover pc-profile-popover">
                  <div className="pc-popover-user">
                    <AvatarBadge
                      name={user?.name || roleLabel}
                      pictureUrl={profilePictureUrl}
                      size="lg"
                    />
                    <div style={{ minWidth: 0 }}>
                      <strong>{user?.name || roleLabel}</strong>
                      <span>{user?.email || ''}</span>
                    </div>
                  </div>

                  {onOpenProfile && (
                    <button
                      type="button"
                      className="pc-popover-action"
                      onClick={() => {
                        setProfileOpen(false)
                        onOpenProfile()
                      }}
                    >
                      <UserIcon size={16} />
                      <span>My Profile</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="pc-popover-action pc-popover-action--danger"
                    onClick={() => {
                      setProfileOpen(false)
                      if (onLogout) onLogout()
                    }}
                  >
                    <LogoutIcon size={16} />
                    <span>{logoutLabel}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="pc-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppShell
