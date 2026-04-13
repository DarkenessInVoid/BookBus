import { Container } from 'react-bootstrap';

export default function Footer() {
  return (
    <footer className="mt-auto py-4" style={{ backgroundColor: 'var(--secondary)', color: 'white' }}>
      <Container className="text-center">
        <p className="mb-0 fw-light">&copy; 2026 BookNow (redBus Clone). All rights reserved.</p>
        <div className="mt-2 text-white-50 small">
          Crafted with React-Bootstrap and Node.js
        </div>
      </Container>
    </footer>
  );
}
