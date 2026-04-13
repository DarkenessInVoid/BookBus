import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginId, password })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/');
      window.location.reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5" style={{ minHeight: 'calc(100vh - 200px)' }}>
      <Row className="justify-content-center align-items-center h-100">
        <Col md={5}>
          <Card className="border-0 shadow-sm rounded-4 p-4 transition-hover">
            <Card.Body>
              <h2 className="fw-bold mb-4 text-center text-dark">Welcome Back</h2>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleLogin}>
                <Form.Group className="mb-3">
                  <Form.Label className="text-muted fw-semibold">Email or Mobile Number</Form.Label>
                  <Form.Control 
                    type="text" 
                    size="lg" 
                    placeholder="Enter email or mobile number" 
                    required
                    className="bg-light"
                    value={loginId}
                    onChange={(e)=>setLoginId(e.target.value)}
                  />
                </Form.Group>
                <Form.Group className="mb-4">
                  <Form.Label className="text-muted fw-semibold">Password</Form.Label>
                  <Form.Control 
                    type="password" 
                    size="lg" 
                    placeholder="Enter your password" 
                    required
                    className="bg-light"
                    value={password}
                    onChange={(e)=>setPassword(e.target.value)}
                  />
                </Form.Group>
                <Button variant="danger" size="lg" className="btn-primary w-100 mb-3" type="submit" disabled={loading}>
                  {loading ? 'Authenticating...' : 'Sign In securely'}
                </Button>
                <div className="text-center text-muted">
                  Don't have an account? <Link to="/register" className="text-primary text-decoration-none fw-bold ms-1">Sign up</Link>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
