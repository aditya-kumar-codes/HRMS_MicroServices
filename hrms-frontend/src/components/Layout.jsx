import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { empName } from '../utils.js';

const LINKS = [
  { to: '/dashboard', text: 'Dashboard' },
  { to: '/employees', text: 'Employees', admin: true },
  { to: '/attendance', text: 'Attendance' },
  { to: '/payroll/structure', text: 'Salary structure', admin: true },
  { to: '/payroll/calculate', text: 'Run payroll', admin: true },
  { to: '/payroll/history', text: 'Payroll history' },
  { to: '/profile', text: 'My profile' },
];

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" aria-hidden="true" />
          <span>HRMS</span>
          <span className="brand-sub">Portal</span>
        </div>
        <nav aria-label="Primary navigation">
          {LINKS.filter((l) => !l.admin || isAdmin).map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.text}
            </NavLink>
          ))}
        </nav>
        <div className="me">
          <div className="me-info">
            <div className="me-head">
              <span className="me-name">{empName(user)}</span>
              <span className="role-pill">{isAdmin ? 'Admin' : 'Staff'}</span>
            </div>
            <div className="me-sub">{user.email}</div>
          </div>
          <button className="btn ghost small" onClick={handleLogout}>Log out</button>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
