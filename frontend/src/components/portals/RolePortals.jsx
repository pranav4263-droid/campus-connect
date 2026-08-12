import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  BriefcaseBusiness,
  ShieldCheck,
  UserCog,
  Folder,
  Bell,
  BookOpen,
  Users,
  Upload,
  Send,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';

const cardClass = 'metric-card';

const PortalCard = ({ icon: Icon, title, value, subtitle, accent, onClick, targetTab }) => (
  <div
    className={cardClass}
    onClick={onClick || (() => targetTab && window?.console?.log?.('Navigate to', targetTab))}
    style={{ cursor: 'pointer' }}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if ((e.key === 'Enter' || e.key === ' ') && onClick) {
        e.preventDefault();
        onClick();
      }
    }}
  >
    <div className={`metric-icon ${accent}`}>
      <Icon className="w-6 h-6" />
    </div>
    <div className="metric-data">
      <span className="metric-value">{value}</span>
      <span className="metric-label">{title}</span>
      <span className="text-xs text-gray-400 mt-1">{subtitle}</span>
    </div>
    <ArrowRight className="metric-arrow" />
  </div>
);

export const StudentPortal = ({ setActiveTab }) => {
  const { user } = useAuth();

  return (
    <div className="tab-pane">
      <div className="welcome-banner">
        <div className="welcome-content">
          <div className="role-pill-inline">
            <GraduationCap className="w-4 h-4 text-emerald-400" />
            <span>Student Portal</span>
          </div>
          <h1>Welcome, {user?.name || 'Student'}!</h1>
          <p>View your courses, upload assignments, track notices, and stay informed with student-only updates.</p>
          <div className="welcome-actions">
            <button type="button" className="btn-primary" onClick={() => setActiveTab?.('overview')}>
              <BookOpen className="w-4 h-4 mr-2" />
              My Courses
            </button>
            <button type="button" className="btn-secondary" onClick={() => setActiveTab?.('files')}>
              <Upload className="w-4 h-4 mr-2" />
              Upload Work
            </button>
          </div>
        </div>
      </div>

      <div className="metrics-grid">
        <PortalCard
          icon={BookOpen}
          title="Enrolled Courses"
          value="6"
          subtitle="Active this term"
          accent="icon-files"
          onClick={() => setActiveTab?.('overview')}
        />
        <PortalCard
          icon={Folder}
          title="Assignments"
          value="12"
          subtitle="Due this month"
          accent="icon-users"
          onClick={() => setActiveTab?.('files')}
        />
        <PortalCard
          icon={Bell}
          title="Unread Notices"
          value="3"
          subtitle="Campus updates"
          accent="icon-notif"
          onClick={() => setActiveTab?.('notifications')}
        />
        <PortalCard
          icon={CheckCircle}
          title="Attendance"
          value="92%"
          subtitle="Current record"
          accent="icon-socket-active"
          onClick={() => setActiveTab?.('profile')}
        />
      </div>
    </div>
  );
};

export const FacultyPortal = ({ setActiveTab }) => {
  const { user } = useAuth();

  return (
    <div className="tab-pane">
      <div className="welcome-banner">
        <div className="welcome-content">
          <div className="role-pill-inline">
            <UserCog className="w-4 h-4 text-violet-400" />
            <span>Faculty Portal</span>
          </div>
          <h1>Faculty dashboard for {user?.name || 'Professor'}.</h1>
          <p>Manage classes, review student work, post updates, and send academic notices to students or faculty.</p>
          <div className="welcome-actions">
            <button type="button" className="btn-primary" onClick={() => setActiveTab?.('users')}>
              <Users className="w-4 h-4 mr-2" />
              Student View
            </button>
            <button type="button" className="btn-accent" onClick={() => setActiveTab?.('notifications')}>
              <Send className="w-4 h-4 mr-2" />
              Send Notice
            </button>
          </div>
        </div>
      </div>

      <div className="metrics-grid">
        <PortalCard
          icon={Users}
          title="Students"
          value="140"
          subtitle="Under supervision"
          accent="icon-users"
          onClick={() => setActiveTab?.('users')}
        />
        <PortalCard
          icon={BookOpen}
          title="Courses"
          value="5"
          subtitle="Active sections"
          accent="icon-files"
          onClick={() => setActiveTab?.('overview')}
        />
        <PortalCard
          icon={Bell}
          title="Announcements"
          value="9"
          subtitle="Posted this week"
          accent="icon-notif"
          onClick={() => setActiveTab?.('notifications')}
        />
        <PortalCard
          icon={Upload}
          title="Uploads"
          value="28"
          subtitle="Submitted files"
          accent="icon-socket-active"
          onClick={() => setActiveTab?.('files')}
        />
      </div>
    </div>
  );
};

export const ManagerPortal = ({ setActiveTab }) => {
  const { user } = useAuth();

  return (
    <div className="tab-pane">
      <div className="welcome-banner">
        <div className="welcome-content">
          <div className="role-pill-inline">
            <BriefcaseBusiness className="w-4 h-4 text-amber-400" />
            <span>Manager Portal</span>
          </div>
          <h1>Operations control for {user?.name || 'Manager'}.</h1>
          <p>Monitor people, manage broadcasts, handle coordination activities, and keep the campus flow running smoothly.</p>
          <div className="welcome-actions">
            <button type="button" className="btn-primary" onClick={() => setActiveTab?.('users')}>
              <Users className="w-4 h-4 mr-2" />
              Team Overview
            </button>
            <button type="button" className="btn-secondary" onClick={() => setActiveTab?.('notifications')}>
              <Bell className="w-4 h-4 mr-4" />
              Broadcast Update
            </button>
          </div>
        </div>
      </div>

      <div className="metrics-grid">
        <PortalCard
          icon={Users}
          title="Team Members"
          value="24"
          subtitle="Active staff"
          accent="icon-users"
          onClick={() => setActiveTab?.('users')}
        />
        <PortalCard
          icon={Folder}
          title="Shared Files"
          value="71"
          subtitle="Department assets"
          accent="icon-files"
          onClick={() => setActiveTab?.('files')}
        />
        <PortalCard
          icon={Bell}
          title="Alerts"
          value="5"
          subtitle="Open actions"
          accent="icon-notif"
          onClick={() => setActiveTab?.('notifications')}
        />
        <PortalCard
          icon={ShieldCheck}
          title="Compliance"
          value="100%"
          subtitle="Policy status"
          accent="icon-socket-active"
          onClick={() => setActiveTab?.('profile')}
        />
      </div>
    </div>
  );
};

export const AdminPortal = ({ setActiveTab }) => {
  const { user } = useAuth();

  return (
    <div className="tab-pane">
      <div className="welcome-banner">
        <div className="welcome-content">
          <div className="role-pill-inline">
            <ShieldCheck className="w-4 h-4 text-rose-400" />
            <span>Admin Portal</span>
          </div>
          <h1>System administration dashboard for {user?.name || 'Admin'}.</h1>
          <p>Control users, roles, permissions, files, and campus-wide notifications from one secure admin console.</p>
          <div className="welcome-actions">
            <button type="button" className="btn-primary" onClick={() => setActiveTab?.('users')}>
              <Users className="w-4 h-4 mr-2" />
              Manage Users
            </button>
            <button type="button" className="btn-secondary" onClick={() => setActiveTab?.('files')}>
              <Folder className="w-4 h-4 mr-2" />
              Audit Files
            </button>
          </div>
        </div>
      </div>

      <div className="metrics-grid">
        <PortalCard
          icon={Users}
          title="Total Users"
          value="420"
          subtitle="All roles included"
          accent="icon-users"
          onClick={() => setActiveTab?.('users')}
        />
        <PortalCard
          icon={Folder}
          title="Uploaded Assets"
          value="1.8K"
          subtitle="Across campus"
          accent="icon-files"
          onClick={() => setActiveTab?.('files')}
        />
        <PortalCard
          icon={Bell}
          title="Broadcasts"
          value="64"
          subtitle="This month"
          accent="icon-notif"
          onClick={() => setActiveTab?.('notifications')}
        />
        <PortalCard
          icon={ShieldCheck}
          title="Security"
          value="Secure"
          subtitle="RBAC active"
          accent="icon-socket-active"
          onClick={() => setActiveTab?.('profile')}
        />
      </div>
    </div>
  );
};
