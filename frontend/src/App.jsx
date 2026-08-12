import React, { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Header } from './components/common/Header';
import { ToastContainer } from './components/common/Toast';
import { AuthPage } from './components/auth/AuthPage';
import { OverviewTab } from './components/dashboard/OverviewTab';
import { UsersTab } from './components/dashboard/UsersTab';
import { FilesTab } from './components/dashboard/FilesTab';
import { NotificationsTab } from './components/dashboard/NotificationsTab';
import { ProfileTab } from './components/dashboard/ProfileTab';
import {
  StudentPortal,
  FacultyPortal,
  ManagerPortal,
  AdminPortal,
} from './components/portals/RolePortals';
import './App.css';

function MainApp() {
  const { isAuthenticated, loading, isAdminOrManager, isFaculty, isManager, isAdmin, roleName } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [cursorPosition, setCursorPosition] = useState({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  useEffect(() => {
    const handlePointerMove = (event) => {
      setCursorPosition({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener('pointermove', handlePointerMove);
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  if (loading) {
    return (
      <div className="auth-container">
        <div className="table-loading">Initializing Campus Connect session...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  const renderRolePortal = () => {
    switch (roleName) {
      case 'student':
        return <StudentPortal setActiveTab={setActiveTab} />;
      case 'faculty':
        return <FacultyPortal setActiveTab={setActiveTab} />;
      case 'manager':
        return <ManagerPortal setActiveTab={setActiveTab} />;
      case 'admin':
        return <AdminPortal setActiveTab={setActiveTab} />;
      default:
        return <OverviewTab setActiveTab={setActiveTab} />;
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return isAdminOrManager ? <UsersTab /> : <OverviewTab setActiveTab={setActiveTab} />;
      case 'files':
        return <FilesTab />;
      case 'notifications':
        return <NotificationsTab />;
      case 'profile':
        return <ProfileTab />;
      case 'overview':
      default:
        return renderRolePortal();
    }
  };

  return (
    <div
      className="app-container"
      style={{
        '--cursor-x': `${cursorPosition.x}px`,
        '--cursor-y': `${cursorPosition.y}px`,
        '--pointer-x': `${cursorPosition.x}px`,
        '--pointer-y': `${cursorPosition.y}px`,
      }}
    >
      <div className="cursor-orb" aria-hidden="true" />
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <ToastContainer />
      <main className="main-content">{renderTabContent()}</main>
    </div>
  );
}

export default MainApp;
