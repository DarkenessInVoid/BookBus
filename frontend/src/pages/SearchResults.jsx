import { Container, Row, Col, Card, Badge, Spinner, Alert, Button } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const origin = searchParams.get('origin');
  const destination = searchParams.get('destination');
  const date = searchParams.get('date');

  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBuses = async () => {
      try {
        setLoading(true);
        const res = await fetch(`http://localhost:5000/api/schedules/search?origin=${origin}&destination=${destination}&date=${date}`);
        if (!res.ok) throw new Error('Failed to fetch buses. Make sure the backend server is running via `npm run dev` in the backend folder.');
        const data = await res.json();
        setBuses(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    if (origin && destination && date) {
      fetchBuses();
    } else {
      setLoading(false);
      setError("Please provide origin, destination, and date.");
    }
  }, [origin, destination, date]);

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="bg-light min-vh-100 py-5">
      <Container>
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
          <h2 className="fw-bold fs-3 mb-3 mb-md-0">
            {origin} <i className="bi bi-arrow-right text-muted mx-2"></i> {destination}
          </h2>
          <Badge bg="secondary" className="fs-6 py-2 px-3 fw-normal shadow-sm">
             <i className="bi bi-calendar-event me-2"></i>
             {date ? new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'Invalid Date'}
          </Badge>
        </div>

        {loading ? (
          <div className="text-center py-5 mt-5">
            <Spinner animation="border" variant="danger" style={{ width: '3rem', height: '3rem', borderWidth: '0.3rem' }} />
            <h5 className="mt-4 fw-bold text-dark">Searching premium fleet...</h5>
          </div>
        ) : error ? (
          <Alert variant="danger" className="border-0 shadow-sm p-4 rounded-4 text-center mt-4">
             <i className="bi bi-exclamation-triangle fs-1 d-block mb-3"></i>
             <h5>Connection Error</h5>
             <p className="mb-0">{error}</p>
          </Alert>
        ) : buses.length === 0 ? (
          <Alert variant="warning" className="border-0 shadow-sm text-center py-5 rounded-4 mt-4">
             <i className="bi bi-emoji-frown fs-1 d-block mb-3 text-warning"></i>
             <h4 className="fw-bold">Oops! No buses found</h4>
             <p className="mb-0 text-muted">We couldn't find any schedules for this route on the selected date. Please try another day.</p>
          </Alert>
        ) : (
          <Row className="g-4 mt-2">
            {buses.map(bus => (
              <Col xs={12} key={bus.schedule_id}>
                <Card className="border-0 shadow-sm rounded-4 overflow-hidden transition-hover">
                  <Card.Body className="p-4">
                    <Row className="align-items-center">
                      <Col md={3} className="border-end">
                        <h4 className="fw-bold mb-1">{bus.operator_name}</h4>
                        <div className="text-muted small mb-2">{bus.bus_type}</div>
                        <Badge bg="success" className="bg-opacity-10 text-success border border-success fw-bold p-1 px-2">
                          <i className="bi bi-star-fill me-1"></i> {bus.rating}
                        </Badge>
                        <span className="text-muted small ms-2 fw-semibold">({bus.total_reviews} reviews)</span>
                      </Col>
                      <Col md={5} className="text-center my-4 my-md-0">
                        <div className="d-flex justify-content-center align-items-center">
                          <div className="text-end me-4">
                            <h3 className="fw-bold mb-0 text-dark">{formatTime(bus.departure_at)}</h3>
                            <small className="text-muted fw-semibold">{bus.origin_city}</small>
                          </div>
                          <div className="text-muted px-2 text-center" style={{ width: '100px'}}>
                            <small className="d-block fw-semibold">{Math.floor(bus.duration_minutes / 60)}h {bus.duration_minutes % 60}m</small>
                            <div className="border-top border-2 border-secondary overflow-visible position-relative my-2">
                                <i className="bi bi-circle-fill text-secondary position-absolute top-50 start-50 translate-middle" style={{fontSize: '0.4rem'}}></i>
                            </div>
                          </div>
                          <div className="text-start ms-4">
                            <h3 className="fw-bold mb-0 text-dark">{formatTime(bus.arrival_at)}</h3>
                            <small className="text-muted fw-semibold">{bus.destination_city}</small>
                          </div>
                        </div>
                      </Col>
                      <Col md={1} className="text-center my-3 my-md-0 d-none d-md-block">
                         <div className="text-muted small d-flex flex-column align-items-center">
                           <i className="bi bi-people-fill text-primary fs-3 mb-1"></i>
                           <span className="fw-bold">{bus.available_seats}</span>
                           <span>Seats Left</span>
                         </div>
                      </Col>
                      <Col md={3} className="text-md-end text-center border-start ps-md-4">
                        <h2 className="fw-bold text-dark mb-3">₹{bus.base_fare}</h2>
                        <Button variant="danger" className="w-100 fw-bold py-2 rounded-3 shadow-sm btn-primary">SELECT SEATS</Button>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </div>
  );
}
