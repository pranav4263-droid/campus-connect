import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { api } from '../../services/api';
import { playUiSound } from '../../utils/uiSound';
import {
  Shield,
  Activity,
  Bell,
  LogOut,
  User as UserIcon,
  LayoutDashboard,
  Users,
  Folder,
  Send,
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';

export const Header = ({ activeTab, setActiveTab }) => {
  const { user, logout, isAdminOrManager } = useAuth();
  const { isConnected, notifications, unreadCount, markAsRead } = useSocket();
  const [health, setHealth] = useState({ online: false, checking: true });
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const checkApiHealth = async () => {
      try {
        const res = await api.getHealth();
        if (isMounted) {
          setHealth({ online: res.success, checking: false });
        }
      } catch {
        if (isMounted) {
          setHealth({ online: false, checking: false });
        }
      }
    };

    checkApiHealth();
    const interval = setInterval(checkApiHealth, 20000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    ...(isAdminOrManager ? [{ id: 'users', label: 'Users & RBAC', icon: Users }] : []),
    { id: 'files', label: 'File Hub', icon: Folder },
    { id: 'notifications', label: 'Notifications', icon: Send, badge: unreadCount },
    { id: 'profile', label: 'My Account', icon: UserIcon },
  ];

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin':
        return 'badge-admin';
      case 'manager':
        return 'badge-manager';
      default:
        return 'badge-user';
    }
  };

  return (
    <header className="app-header">
      <div className="header-container">
        {/* Brand */}
        <div className="brand-group" onClick={() => setActiveTab('overview')}>
          <div className="brand-icon">
            <Shield className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <div className="brand-title">
              Campus <span>Connect</span>
            </div>
            <div className="brand-sub">Node.js + Express + RBAC</div>
          </div>
        </div>

        {/* Live System Status Badges */}
        <div className="status-indicators">
          {/* API Health Pill */}
          <div className={`status-pill ${health.online ? 'pill-green' : 'pill-red'}`} title="Backend API Health status">
            <Activity className="w-3.5 h-3.5" />
            <span>API: {health.checking ? 'Checking...' : health.online ? 'Online' : 'Offline'}</span>
          </div>

          {/* Socket.io Connection Pill */}
          <div className={`status-pill ${isConnected ? 'pill-blue' : 'pill-amber'}`} title="Real-time Socket.io Connection">
            <Zap className="w-3.5 h-3.5" />
            <span>Socket: {isConnected ? 'Live' : 'Connecting'}</span>
          </div>
        </div>

        {/* Nav Tabs */}
        <nav className="main-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${isActive ? 'nav-active' : ''}`}
                onMouseEnter={() => playUiSound('hover')}
                onFocus={() => playUiSound('hover')}
                onClick={() => {
                  playUiSound('tab');
                  setActiveTab(item.id);
                }}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="user-controls">
          {/* Quick Notification Bell */}
          <div className="notif-bell-wrap">
            <button
              type="button"
              className="icon-btn"
              onMouseEnter={() => playUiSound('hover')}
              onFocus={() => playUiSound('hover')}
              onClick={() => {
                playUiSound('select');
                setShowNotifDrawer(!showNotifDrawer);
              }}
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && <span className="bell-badge">{unreadCount}</span>}
            </button>

            {/* Quick Dropdown Menu */}
            {showNotifDrawer && (
              <div className="notif-dropdown">
                <div className="notif-dropdown-header">
                  <span>Recent Notifications</span>
                  <button
                    type="button"
                    className="text-xs text-indigo-400 hover:underline"
                    onClick={() => {
                      setShowNotifDrawer(false);
                      setActiveTab('notifications');
                    }}
                  >
                    View all
                  </button>
                </div>
                <div className="notif-dropdown-list">
                  {notifications.length === 0 ? (
                    <div className="empty-notif">No notifications yet</div>
                  ) : (
                    notifications.slice(0, 5).map((n) => (
                      <div
                        key={n._id}
                        className={`notif-item ${!n.read ? 'unread' : ''}`}
                        onClick={() => {
                          if (!n.read) markAsRead(n._id);
                        }}
                      >
                        <div className="notif-item-header">
                          <span className={`notif-tag tag-${n.type || 'info'}`}>{n.type || 'info'}</span>
                          <span className="notif-time">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="notif-msg">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Pill */}
          {user && (
            <div className="user-pill" onClick={() => setActiveTab('profile')}>
              <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className={`role-badge ${getRoleBadgeColor(user.role)}`}>{user.role}</span>
              </div>
            </div>
          )}

          {/* Logout Button */}
          <button
            type="button"
            className="btn-logout"
            onMouseEnter={() => playUiSound('hover')}
            onFocus={() => playUiSound('hover')}
            onClick={() => {
              playUiSound('select');
              logout();
            }}
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hide-mobile">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
