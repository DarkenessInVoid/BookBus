import { Row, Col, Card } from 'react-bootstrap';

export default function AdminDashboard() {
  return (
    <>
      <div className="mb-5">
         <h2 className="fw-bold tracking-tight mb-1">Dashboard</h2>
         <p className="text-muted">Overview of your backend systems</p>
      </div>

      <Row className="g-4">
        <Col md={4}>
           <Card className="border-0 shadow-sm rounded-4 h-100">
             <Card.Body className="p-4 d-flex align-items-center justify-content-between">
                <div>
                   <h6 className="text-muted fw-bold text-uppercase mb-2">Total Operators</h6>
                   <h2 className="fw-bold m-0 text-dark">42</h2>
                </div>
                <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle d-flex align-items-center justify-content-center" style={{width:'60px', height:'60px'}}>
                   <i className="bi bi-buildings fs-3"></i>
                </div>
             </Card.Body>
           </Card>
        </Col>
        
        <Col md={4}>
           <Card className="border-0 shadow-sm rounded-4 h-100">
             <Card.Body className="p-4 d-flex align-items-center justify-content-between">
                <div>
                   <h6 className="text-muted fw-bold text-uppercase mb-2">Active Schedules</h6>
                   <h2 className="fw-bold m-0 text-dark">1,208</h2>
                </div>
                <div className="bg-success bg-opacity-10 text-success p-3 rounded-circle d-flex align-items-center justify-content-center" style={{width:'60px', height:'60px'}}>
                   <i className="bi bi-calendar-check fs-3"></i>
                </div>
             </Card.Body>
           </Card>
        </Col>

        <Col md={4}>
           <Card className="border-0 shadow-sm rounded-4 h-100">
             <Card.Body className="p-4 d-flex align-items-center justify-content-between">
                <div>
                   <h6 className="text-muted fw-bold text-uppercase mb-2">Total Users</h6>
                   <h2 className="fw-bold m-0 text-dark">14,920</h2>
                </div>
                <div className="bg-info bg-opacity-10 text-info p-3 rounded-circle d-flex align-items-center justify-content-center" style={{width:'60px', height:'60px'}}>
                   <i className="bi bi-people fs-3"></i>
                </div>
             </Card.Body>
           </Card>
        </Col>
      </Row>

      <div className="mt-5">
         <Card className="border-0 shadow-sm rounded-4">
           <Card.Body className="p-5 text-center">
             <h4 className="fw-bold text-dark">Use the Sidebar</h4>
             <p className="text-muted lead mb-0">Navigate to Manage States or Manage Cities to populate your master geo-locations index.</p>
           </Card.Body>
         </Card>
      </div>
    </>
  );
}
