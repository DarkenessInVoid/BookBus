import { Navbar, Nav, Container, Button, Dropdown } from 'react-bootstrap';
import { NavLink, Link, useNavigate } from 'react-router-dom';

export default function Header() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <Navbar bg="white" expand="lg" sticky="top" className="navbar">
      <Container>
        <Navbar.Brand as={Link} to="/">
          <i className="bi bi-bus-front fs-2 me-2"></i> BookNow
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto fw-semibold align-items-center">
            <Nav.Link as={NavLink} to="/" className="text-dark me-3">Home</Nav.Link>
            <Nav.Link href="http://localhost:5000/api-docs" target="_blank" className="text-dark me-3">API Docs</Nav.Link>
            {user ? (
              <Dropdown align="end" className="ms-lg-3">
                <Dropdown.Toggle variant="light" className="rounded-pill fw-bold bg-light border shadow-sm px-4">
                  <i className="bi bi-person-circle text-primary me-2"></i>{user.name}
                </Dropdown.Toggle>
                <Dropdown.Menu className="border-0 shadow-sm mt-2 rounded-3">
                  <Dropdown.Item disabled className="small text-muted py-2">Profile ({user.phone})</Dropdown.Item>
                  <Dropdown.Divider />
                  { (user.role_id === 1 || user.role_id === 2) && (
                    <Dropdown.Item as={Link} to="/admin" className="fw-bold py-2 text-primary">
                      <i className="bi bi-shield-lock me-2"></i>Admin Dashboard
                    </Dropdown.Item>
                  )}
                  <Dropdown.Item onClick={handleLogout} className="text-danger fw-bold py-2"><i className="bi bi-box-arrow-right me-2"></i>Logout</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <Button as={Link} to="/login" variant="outline-danger" className="rounded-pill px-4 shadow-sm ms-lg-3 fw-bold">
                Sign In
              </Button>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
