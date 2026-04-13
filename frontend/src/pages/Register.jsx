import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed processing');

      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5" style={{ minHeight: 'calc(100vh - 200px)' }}>
      <Row className="justify-content-center">
        <Col md={6}>
          <Card className="border-0 shadow-sm rounded-4 p-4 transition-hover">
            <Card.Body>
              <h2 className="fw-bold mb-4 text-center text-dark">Create an Account</h2>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleRegister}>
                <Form.Group className="mb-3">
                  <Form.Label className="text-muted fw-semibold">Full Name</Form.Label>
                  <Form.Control size="lg" type="text" placeholder="e.g. Akash" className="bg-light" required
                    onChange={(e)=>setFormData({...formData, name: e.target.value})}/>
                </Form.Group>
                <Row className="gx-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className="text-muted fw-semibold">Email address</Form.Label>
                      <Form.Control size="lg" type="email" placeholder="Email" className="bg-light" required
                        onChange={(e)=>setFormData({...formData, email: e.target.value})}/>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className="text-muted fw-semibold">Phone Number</Form.Label>
                      <Form.Control size="lg" type="tel" placeholder="Mobile" className="bg-light" required
                        onChange={(e)=>setFormData({...formData, phone: e.target.value})}/>
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="mb-4">
                  <Form.Label className="text-muted fw-semibold">Password</Form.Label>
                  <Form.Control size="lg" type="password" placeholder="Create a strong password" className="bg-light" required
                    onChange={(e)=>setFormData({...formData, password: e.target.value})}/>
                </Form.Group>
                <Button variant="danger" size="lg" className="w-100 mb-3 btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Creating Account...' : 'Sign Up'}
                </Button>
                <div className="text-center text-muted">
                  Already have an account? <Link to="/login" className="text-primary text-decoration-none fw-bold ms-1">Sign in</Link>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
