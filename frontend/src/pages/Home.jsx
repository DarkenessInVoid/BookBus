import { Container, Row, Col, Form, Button, ListGroup } from 'react-bootstrap';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const CITIES = [
  "Bengaluru", "Mumbai", "Pune", "Hyderabad", 
  "Delhi", "Chennai", "Kolkata", "Ahmedabad", "Surat", "Jaipur",
  "Lucknow", "Kanpur", "Nagpur", "Indore", "Thane", "Bhopal"
];

export default function Home() {
  const [searchParams, setSearchParams] = useState({ origin: '', destination: '', date: '' });
  const [showOrigin, setShowOrigin] = useState(false);
  const [showDest, setShowDest] = useState(false);
  
  const navigate = useNavigate();
  const originRef = useRef();
  const destRef = useRef();

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (originRef.current && !originRef.current.contains(event.target)) setShowOrigin(false);
      if (destRef.current && !destRef.current.contains(event.target)) setShowDest(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if(searchParams.origin && searchParams.destination && searchParams.date) {
        navigate(`/schedules?origin=${encodeURIComponent(searchParams.origin)}&destination=${encodeURIComponent(searchParams.destination)}&date=${encodeURIComponent(searchParams.date)}`);
    } else {
        alert("Please select origin, destination, and date.");
    }
  };

  const filteredOrigin = CITIES.filter(c => c.toLowerCase().includes(searchParams.origin.toLowerCase()));
  const filteredDest = CITIES.filter(c => c.toLowerCase().includes(searchParams.destination.toLowerCase()));

  return (
    <>
      <section className="hero-section">
        <Container className="position-relative">
          <h1 className="display-4 fw-bold mb-4">India's Premium Bus Ticket Booking</h1>
          <p className="lead fs-4 fw-light mb-5">Discover thousands of routes and highly-rated operators instantly.</p>
        </Container>
      </section>

      <Container style={{ marginBottom: "100px" }}>
        <div className="search-card">
          <Form onSubmit={handleSearch}>
            <Row className="g-3 align-items-end">
              
              <Col md={3} ref={originRef} className="position-relative">
                <Form.Label className="text-muted fw-semibold ps-2"><i className="bi bi-geo-alt me-1"></i> From</Form.Label>
                <Form.Control 
                  size="lg" 
                  type="text" 
                  placeholder="Origin City" 
                  required 
                  className="bg-light"
                  value={searchParams.origin}
                  onFocus={() => setShowOrigin(true)}
                  onChange={(e) => {
                    setSearchParams({...searchParams, origin: e.target.value});
                    setShowOrigin(true);
                  }}
                  autoComplete="off"
                />
                {showOrigin && searchParams.origin && filteredOrigin.length > 0 && (
                  <ListGroup className="position-absolute w-100 shadow-lg mt-1" style={{ top: '100%', zIndex: 1000, maxHeight: '220px', overflowY: 'auto' }}>
                    {filteredOrigin.map(city => (
                      <ListGroup.Item 
                        key={city} 
                        action 
                        className="py-3 border-0 border-bottom"
                        onClick={() => {
                          setSearchParams({...searchParams, origin: city});
                          setShowOrigin(false);
                        }}
                      >
                        <i className="bi bi-geo-alt text-muted me-2"></i><span className="fw-semibold">{city}</span>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                )}
              </Col>

              <Col md={3} ref={destRef} className="position-relative">
                <Form.Label className="text-muted fw-semibold ps-2"><i className="bi bi-geo me-1"></i> To</Form.Label>
                <Form.Control 
                  size="lg" 
                  type="text" 
                  placeholder="Destination City" 
                  required 
                  className="bg-light"
                  value={searchParams.destination}
                  onFocus={() => setShowDest(true)}
                  onChange={(e) => {
                    setSearchParams({...searchParams, destination: e.target.value});
                    setShowDest(true);
                  }}
                  autoComplete="off"
                />
                {showDest && searchParams.destination && filteredDest.length > 0 && (
                  <ListGroup className="position-absolute w-100 shadow-lg mt-1" style={{ top: '100%', zIndex: 1000, maxHeight: '220px', overflowY: 'auto' }}>
                    {filteredDest.map(city => (
                      <ListGroup.Item 
                        key={city} 
                        action 
                        className="py-3 border-0 border-bottom"
                        onClick={() => {
                          setSearchParams({...searchParams, destination: city});
                          setShowDest(false);
                        }}
                      >
                        <i className="bi bi-geo text-muted me-2"></i><span className="fw-semibold">{city}</span>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                )}
              </Col>

              <Col md={3}>
                <Form.Label className="text-muted fw-semibold ps-2"><i className="bi bi-calendar-event me-1"></i> Date</Form.Label>
                <Form.Control 
                  size="lg" 
                  type="date" 
                  required 
                  className="bg-light pointer"
                  value={searchParams.date}
                  onChange={(e) => setSearchParams({...searchParams, date: e.target.value})}
                />
              </Col>

              <Col md={3} className="d-grid">
                <Button variant="primary" size="lg" type="submit">
                  <i className="bi bi-search me-2"></i> Search Buses
                </Button>
              </Col>

            </Row>
          </Form>
        </div>

        <Row className="mt-5 pt-5 text-center g-4">
          <Col md={4}>
            <div className="p-4 bg-white rounded-4 shadow-sm h-100 border border-light transition-hover">
              <i className="bi bi-shield-check text-success fs-1"></i>
              <h3 className="h5 mt-3 fw-bold">Primo Certified</h3>
              <p className="text-muted fw-light mb-0">On-time performance and exceptional service globally certified.</p>
            </div>
          </Col>
          <Col md={4}>
            <div className="p-4 bg-white rounded-4 shadow-sm h-100 border border-light transition-hover">
              <i className="bi bi-currency-rupee text-primary fs-1"></i>
              <h3 className="h5 mt-3 fw-bold">Best Offers</h3>
              <p className="text-muted fw-light mb-0">Get huge discounts, cashbacks, and special festival offers exclusively with us.</p>
            </div>
          </Col>
          <Col md={4}>
            <div className="p-4 bg-white rounded-4 shadow-sm h-100 border border-light transition-hover">
              <i className="bi bi-headset text-info fs-1"></i>
              <h3 className="h5 mt-3 fw-bold">24/7 Support</h3>
              <p className="text-muted fw-light mb-0">Seamless customer assistance round the clock to ensure hassle-free travel.</p>
            </div>
          </Col>
        </Row>
      </Container>
    </>
  );
}
