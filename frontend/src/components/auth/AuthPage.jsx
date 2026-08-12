import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Lock, Mail, User as UserIcon, ArrowRight, CheckCircle2, Zap, Sparkles } from 'lucide-react';
import { playUiSound } from '../../utils/uiSound';

export const AuthPage = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [cursorPosition, setCursorPosition] = useState({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  useEffect(() => {
    const handlePointerMove = (event) => {
      setCursorPosition({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener('pointermove', handlePointerMove);
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrorMsg(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password, form.role);
        setSuccessMsg('Account created successfully! Welcome to Campus Connect.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (email, password, role = 'student') => {
    setMode('login');
    setForm({ name: '', email, password, role });
    setErrorMsg(null);
  };

  return (
    <div
      className="auth-container"
      style={{
        '--pointer-x': `${cursorPosition.x}px`,
        '--pointer-y': `${cursorPosition.y}px`,
      }}
    >
      <div className="auth-wrapper">
        {/* Left Hero Section */}
        <div className="auth-hero">
          <div className="hero-badge">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Campus Connect Platform</span>
          </div>

          <h1 className="hero-title">
            Modern Academic Collaboration & Real-Time Communications
          </h1>
          
          <p className="hero-description">
            Experience complete integration with JWT authentication, role-based user management, instant file sharing, and live WebSocket push notifications.
          </p>

          <div className="feature-list">
            <div className="feature-item">
              <div className="feature-icon"><Shield className="w-5 h-5" /></div>
              <div>
                <strong>Role-Based Access Control</strong>
                <p>Granular permissions for Admin, Manager, Student, and Faculty roles.</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon"><Zap className="w-5 h-5" /></div>
              <div>
                <strong>Real-Time Socket.io Updates</strong>
                <p>Instant live notifications and system broadcasts.</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon"><CheckCircle2 className="w-5 h-5" /></div>
              <div>
                <strong>Secure File Storage</strong>
                <p>Seamless document uploading and owner authorization.</p>
              </div>
            </div>
          </div>

          {/* Quick Demo Credentials */}
          <div className="demo-accounts-card">
            <div className="demo-title">
              <span>Test Demo Accounts (Click to Fill):</span>
            </div>
            <div className="demo-buttons">
              <button
                type="button"
                className="demo-btn demo-admin"
                onMouseEnter={() => playUiSound('hover')}
                onFocus={() => playUiSound('hover')}
                onClick={() => {
                  playUiSound('select');
                  fillDemoAccount('admin@campus.edu', 'admin123');
                }}
              >
                <span>👑 Admin</span>
                <code>admin@campus.edu</code>
              </button>
              <button
                type="button"
                className="demo-btn demo-manager"
                onMouseEnter={() => playUiSound('hover')}
                onFocus={() => playUiSound('hover')}
                onClick={() => {
                  playUiSound('select');
                  fillDemoAccount('manager@campus.edu', 'manager123');
                }}
              >
                <span>🛡️ Manager</span>
                <code>manager@campus.edu</code>
              </button>
              <button
                type="button"
                className="demo-btn demo-user"
                onMouseEnter={() => playUiSound('hover')}
                onFocus={() => playUiSound('hover')}
                onClick={() => {
                  playUiSound('select');
                  fillDemoAccount('student@campus.edu', 'student123', 'student');
                }}
              >
                <span>🎓 Student</span>
                <code>student@campus.edu</code>
              </button>
              <button
                type="button"
                className="demo-btn demo-manager"
                onMouseEnter={() => playUiSound('hover')}
                onFocus={() => playUiSound('hover')}
                onClick={() => {
                  playUiSound('select');
                  fillDemoAccount('faculty@campus.edu', 'faculty123', 'faculty');
                }}
              >
                <span>👩‍🏫 Faculty</span>
                <code>faculty@campus.edu</code>
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="auth-card">
          <div className="auth-tabs">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onMouseEnter={() => playUiSound('hover')}
              onFocus={() => playUiSound('hover')}
              onClick={() => {
                playUiSound('tab');
                setMode('login');
                setErrorMsg(null);
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onMouseEnter={() => playUiSound('hover')}
              onFocus={() => playUiSound('hover')}
              onClick={() => {
                playUiSound('tab');
                setMode('register');
                setErrorMsg(null);
              }}
            >
              Create Account
            </button>
          </div>

          {errorMsg && (
            <div className="auth-alert error">
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="auth-alert success">
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <div className="input-wrap">
                  <UserIcon className="input-icon" />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Jane Doe"
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-wrap">
                <Mail className="input-icon" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@campus.edu"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrap">
                <Lock className="input-icon" />
                <input
                  id="password"
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="role">Role</label>
                <div className="input-wrap select-wrap">
                  <UserIcon className="input-icon" />
                  <select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                  >
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary auth-submit"
              disabled={loading}
              onMouseEnter={() => playUiSound('hover')}
              onFocus={() => playUiSound('hover')}
              onClick={() => playUiSound('select')}
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In to Portal' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
              <button
                type="button"
                className="link-btn"
                onMouseEnter={() => playUiSound('hover')}
                onFocus={() => playUiSound('hover')}
                onClick={() => {
                  playUiSound('tab');
                  setMode(mode === 'login' ? 'register' : 'login');
                }}
              >
                {mode === 'login' ? 'Register here' : 'Sign in here'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
