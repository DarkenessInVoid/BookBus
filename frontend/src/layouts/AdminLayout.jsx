import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { Nav } from 'react-bootstrap';

export default function AdminLayout() {
  const user = JSON.parse(localStorage.getItem('user'));
  const location = useLocation();

  // Block normal customers (role_id === 4) or unauthenticated users
  if (!user || (user.role_id !== 1 && user.role_id !== 2)) {
    return <Navigate to="/login" replace />;
  }

  const navLinks = [
    { to: "/admin", icon: "bi-speedometer2", label: "Dashboard" },
    { to: "/admin/roles", icon: "bi-person-badge", label: "Manage Roles" },
    { to: "/admin/users", icon: "bi-people", label: "Manage Users" },
    { to: "/admin/operators", icon: "bi-briefcase", label: "Manage Operators" },
    { to: "/admin/buses", icon: "bi-bus-front", label: "Manage Fleet" },
    { to: "/admin/routes", icon: "bi-signpost-split", label: "Manage Routes" },
    { to: "/admin/templates", icon: "bi-robot", label: "Trip Automations" },
    { to: "/admin/states", icon: "bi-map", label: "Manage States" },
    { to: "/admin/cities", icon: "bi-building", label: "Manage Cities" },
    { to: "/", icon: "bi-box-arrow-left", label: "Back to Site" }
  ];

  return (
    <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      
      {/* Sidebar Navigation */}
      <div className="bg-white shadow-sm d-flex flex-column" style={{ width: '280px', zIndex: 10 }}>
        <div className="p-4 border-bottom d-flex align-items-center">
          <i className="bi bi-shield-lock text-primary fs-3 me-2"></i>
          <h4 className="fw-bold m-0 tracking-tight">Admin<span className="text-primary">Portal</span></h4>
        </div>
        
        <Nav className="flex-column p-3 gap-2 flex-grow-1">
          <div className="text-muted small fw-bold mb-2 ps-2 text-uppercase letter-spacing-1">General Systems</div>
          {navLinks.map(link => {
            const isActive = location.pathname === link.to && link.to !== '/';
            return (
              <Nav.Link 
                as={Link} 
                to={link.to} 
                key={link.to}
                className={`py-3 px-3 rounded-3 fw-semibold d-flex align-items-center ${isActive ? 'bg-danger text-white shadow-sm' : 'text-secondary hover-bg-light'}`}
                style={{ transition: 'all 0.2s ease-in-out' }}
              >
                <i className={`bi ${link.icon} fs-5 me-3`}></i> 
                {link.label}
              </Nav.Link>
            )
          })}
        </Nav>

        {/* Sidebar Footer Details */}
        <div className="p-4 border-top">
          <div className="d-flex align-items-center">
            <div className="bg-light border rounded-circle d-flex align-items-center justify-content-center me-3" style={{width:'45px', height:'45px'}}>
               <i className="bi bi-person-fill fs-4 text-secondary"></i>
            </div>
            <div>
               <p className="mb-0 fw-bold">{user.name}</p>
               <span className="badge bg-success bg-opacity-10 text-success border border-success">
                 {user.role_id === 1 ? 'Super Admin' : 'Admin'}
               </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Administrative Context */}
      <div className="flex-grow-1 position-relative d-flex flex-column">
        {/* Mobile Header (Hidden Desktop) */}
        <div className="d-md-none bg-white px-4 py-3 shadow-sm d-flex justify-content-between align-items-center mb-4">
          <h5 className="m-0 fw-bold">Admin Portal</h5>
          <div><i className="bi bi-list fs-2"></i></div>
        </div>

        {/* Child Router Output */}
        <div className="container-fluid p-4 p-md-5 overflow-auto">
          <Outlet />
        </div>
      </div>

    </div>
  );
}
