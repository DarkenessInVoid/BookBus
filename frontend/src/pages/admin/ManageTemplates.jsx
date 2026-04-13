import { Card, Table, Badge, Spinner, Button, Modal, Form, Row, Col } from 'react-bootstrap';
import { useState, useEffect } from 'react';

export default function ManageScheduleTemplates() {
  const [templates, setTemplates] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
     bus_id: '', route_id: '', departure_time: '14:00', duration_minutes: 360, 
     base_fare: 500, recurrence: 'daily', day_of_week: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tplRes, busRes, routRes] = await Promise.all([
        fetch('http://localhost:5000/api/admin/templates'),
        fetch('http://localhost:5000/api/admin/buses'),
        fetch('http://localhost:5000/api/admin/routes')
      ]);
      setTemplates(await tplRes.json());
      setBuses(await busRes.json());
      setRoutes(await routRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openAddModal = () => {
    setFormData({ bus_id: '', route_id: '', departure_time: '14:00', duration_minutes: 360, base_fare: 500, recurrence: 'daily', day_of_week: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const p = {...formData};
      if(p.recurrence === 'daily') p.day_of_week = null; 

      const res = await fetch('http://localhost:5000/api/admin/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p)
      });
      
      if(res.ok) {
        setShowModal(false);
        fetchData();
        alert("Template successfully created! Live schedules have been propagated for the next 30 days.");
      } else {
        const error = await res.json();
        alert(error.error || "Operation failed.");
      }
    } catch(err) { console.error(err); }
  };

  const formatDay = (val) => {
      if(val === null || val === '') return 'N/A';
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return days[val];
  };

  return (
    <>
      <div className="mb-4 d-flex justify-content-between align-items-end">
         <div>
             <h2 className="fw-bold tracking-tight mb-1"><i className="bi bi-robot me-2 text-primary"></i>Trip Automations</h2>
             <p className="text-muted mb-0">Create recurring trip routines. Our algorithms will automatically deploy live schedules 30 days into the future.</p>
         </div>
         <Button variant="primary" className="fw-bold shadow-sm" onClick={openAddModal}>
            <i className="bi bi-clock-history me-2"></i> Create Cron Template
         </Button>
      </div>

      <Card className="border-0 shadow-sm rounded-4">
        <Card.Body className="p-0">
           {loading ? <div className="p-5 text-center"><Spinner animation="border" /></div> : (
             <Table size="lg" hover responsive className="m-0 align-middle">
               <thead className="bg-light">
                 <tr>
                   <th className="py-3 px-4 text-muted">ID</th>
                   <th className="py-3 px-4 text-muted">Mapping</th>
                   <th className="py-3 px-4 text-muted">Logistics</th>
                   <th className="py-3 px-4 text-muted">Ruleset Engine</th>
                   <th className="py-3 px-4 text-muted">Status</th>
                 </tr>
               </thead>
               <tbody>
                 {templates.map(r => (
                   <tr key={r.id}>
                     <td className="px-4 fw-bold text-muted">SYS-{r.id}</td>
                     <td className="px-4">
                        <span className="fw-bold d-block">{r.origin_name} <i className="bi bi-arrow-right mx-1 text-muted"></i> {r.destination_name}</span>
                        <div className="small text-muted mt-1"><i className="bi bi-bus-front-fill me-1"></i>{r.registration_no}</div>
                     </td>
                     <td className="px-4 text-muted">
                        <div className="fw-semibold text-dark"><i className="bi bi-clock text-primary me-2"></i>{r.departure_time} Departs</div>
                        <div className="small mt-1"><i className="bi bi-hourglass-split me-2"></i>{r.duration_minutes}m Drive</div>
                     </td>
                     <td className="px-4">
                        <div className="d-flex align-items-center">
                            {r.recurrence === 'daily' ? 
                                <Badge bg="success" className="px-3 rounded-pill bg-opacity-10 text-success border border-success">DAILY</Badge> 
                                : <Badge bg="warning" className="px-3 rounded-pill bg-opacity-10 text-warning border border-warning">WEEKLY</Badge>}
                            <span className="ms-2 fw-semibold small text-muted">
                               {r.recurrence === 'weekly' ? `Every ${formatDay(r.day_of_week)}` : 'Every Day'}
                            </span>
                        </div>
                     </td>
                     <td className="px-4">
                        <Badge bg={r.status === 'active' ? 'primary' : 'secondary'}>{r.status.toUpperCase()}</Badge>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </Table>
           )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" backdrop="static">
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton className="border-0 pb-0">
            <Modal.Title className="fw-bold tracking-tight">Deploy Schedule Template</Modal.Title>
          </Modal.Header>
          <Modal.Body className="py-4">
             <Row className="g-3">
               <Col md={6}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Physical Bus</Form.Label>
                    <Form.Select required className="bg-light" value={formData.bus_id} onChange={e=>setFormData({...formData, bus_id: e.target.value})}>
                      <option value="">-- Assign a Vehicle --</option>
                      {buses.map(b => (
                         <option key={b.id} value={b.id}>{b.registration_no} ({b.operator_name})</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
               </Col>
               <Col md={6}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Geography Route Network</Form.Label>
                    <Form.Select required className="bg-light" value={formData.route_id} onChange={e=>{
                         const rt = routes.find(r => r.id.toString() === e.target.value);
                         setFormData({...formData, route_id: e.target.value, duration_minutes: rt ? rt.duration_minutes : 360});
                    }}>
                      <option value="">-- Connect Master Route --</option>
                      {routes.map(r => (
                         <option key={r.id} value={r.id}>{r.origin_name} to {r.destination_name} ({r.distance_km} KM)</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
               </Col>

               <Col md={4}>
                  <Form.Group>
                     <Form.Label className="text-muted fw-semibold">Departs At</Form.Label>
                     <Form.Control type="time" required className="bg-light fw-bold text-primary" value={formData.departure_time} onChange={e=>setFormData({...formData, departure_time: e.target.value})} />
                  </Form.Group>
               </Col>
               <Col md={4}>
                  <Form.Group>
                     <Form.Label className="text-muted fw-semibold">Estimated Net Durations</Form.Label>
                     <div className="input-group drop-shadow-sm">
                        <Form.Control type="number" min="10" required className="bg-light" value={formData.duration_minutes} onChange={e=>setFormData({...formData, duration_minutes: e.target.value})} />
                        <span className="input-group-text bg-white border-left-0 text-muted">Min</span>
                     </div>
                  </Form.Group>
               </Col>
               <Col md={4}>
                  <Form.Group>
                     <Form.Label className="text-muted fw-semibold">Base Fare (Multiplier)</Form.Label>
                     <div className="input-group drop-shadow-sm">
                        <span className="input-group-text bg-white border-right-0 text-muted">₹</span>
                        <Form.Control type="number" min="1" step="0.01" required className="bg-light border-left-0" value={formData.base_fare} onChange={e=>setFormData({...formData, base_fare: e.target.value})} />
                     </div>
                  </Form.Group>
               </Col>

               <Col md={12}>
                   <hr/>
               </Col>

               <Col md={6}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-bold">Algorithmic Recurrence Rule</Form.Label>
                    <Form.Select required className="border-primary text-primary fw-bold" value={formData.recurrence} onChange={e=>setFormData({...formData, recurrence: e.target.value})}>
                      <option value="daily">Execute Every Single Day</option>
                      <option value="weekly">Execute Only On Specific Weekday</option>
                    </Form.Select>
                  </Form.Group>
               </Col>
               <Col md={6}>
                  <Form.Group>
                    <Form.Label className={`fw-bold ${formData.recurrence === 'weekly' ? 'text-dark' : 'text-muted'}`}>Specific Weekday</Form.Label>
                    <Form.Select required={formData.recurrence === 'weekly'} disabled={formData.recurrence !== 'weekly'} className="bg-light" value={formData.day_of_week} onChange={e=>setFormData({...formData, day_of_week: e.target.value})}>
                      <option value="">-- Require Match --</option>
                      <option value="0">Sunday</option>
                      <option value="1">Monday</option>
                      <option value="2">Tuesday</option>
                      <option value="3">Wednesday</option>
                      <option value="4">Thursday</option>
                      <option value="5">Friday</option>
                      <option value="6">Saturday</option>
                    </Form.Select>
                  </Form.Group>
               </Col>

             </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 bg-light rounded-bottom-4 py-3">
            <Button variant="outline-secondary" className="fw-bold px-4 rounded-pill" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" className="fw-bold px-4 rounded-pill"><i className="bi bi-broadcast me-2"></i>Dispatch Cron Job</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
