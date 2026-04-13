import { Card, Table, Badge, Spinner, Button, Modal, Form, Row, Col } from 'react-bootstrap';
import { useState, useEffect } from 'react';

export default function ManageBuses() {
  const [buses, setBuses] = useState([]);
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  
  const [formData, setFormData] = useState({
    id: '', operator_id: '', registration_no: '', bus_type: 'AC_SEATER', 
    total_seats: 40, amenities: [], manufacture_year: new Date().getFullYear(), status: 'active'
  });

  const fetchBusesAndOperators = async () => {
    try {
      setLoading(true);
      const [busRes, opRes] = await Promise.all([
         fetch('http://localhost:5000/api/admin/buses'),
         fetch('http://localhost:5000/api/admin/operators')
      ]);
      setBuses(await busRes.json());
      setOperators(await opRes.json());
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchBusesAndOperators(); }, []);

  const openAddModal = () => {
    setIsEdit(false);
    setFormData({ id: '', operator_id: '', registration_no: '', bus_type: 'AC_SEATER', total_seats: 40, amenities: [], manufacture_year: new Date().getFullYear(), status: 'active' });
    setShowModal(true);
  };

  const openEditModal = (bus) => {
    setIsEdit(true);
    let am = bus.amenities;
    if (typeof am === 'string') {
        try { am = JSON.parse(am); } catch(e) { am = []; }
    }
    setFormData({ ...bus, amenities: am || [] });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = isEdit ? 'PUT' : 'POST';
      const url = isEdit ? `http://localhost:5000/api/admin/buses/${formData.id}` : 'http://localhost:5000/api/admin/buses';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if(res.ok) {
        setShowModal(false);
        fetchBusesAndOperators();
      } else {
        const error = await res.json();
        alert(error.error || "Operation failed.");
      }
    } catch(err) { console.error(err); }
  };

  const handleAmenityChange = (e) => {
     const value = e.target.value;
     const newArr = formData.amenities.includes(value) ? formData.amenities.filter(a => a !== value) : [...formData.amenities, value];
     setFormData({...formData, amenities: newArr});
  };

  return (
    <>
      <div className="mb-4 d-flex justify-content-between align-items-end">
         <div>
             <h2 className="fw-bold tracking-tight mb-1">Manage Buses</h2>
             <p className="text-muted mb-0">Overview of all registered heavy vehicles active in the fleet.</p>
         </div>
         <Button variant="danger" className="fw-bold shadow-sm" onClick={openAddModal}>
            <i className="bi bi-plus-lg me-2"></i> Register New Bus
         </Button>
      </div>

      <Card className="border-0 shadow-sm rounded-4">
        <Card.Body className="p-0">
           {loading ? <div className="p-5 text-center"><Spinner animation="border" /></div> : (
             <Table size="lg" hover responsive className="m-0 align-middle">
               <thead className="bg-light">
                 <tr>
                   <th className="py-3 px-4 text-muted">Operator</th>
                   <th className="py-3 px-4 text-muted">Reg Number</th>
                   <th className="py-3 px-4 text-muted">Vehicle Type</th>
                   <th className="py-3 px-4 text-muted">Seats</th>
                   <th className="py-3 px-4 text-muted">Status</th>
                   <th className="py-3 px-4 text-muted text-end">Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {buses.map(b => (
                   <tr key={b.id}>
                     <td className="px-4 fw-bold">{b.operator_name}</td>
                     <td className="px-4 text-primary fw-semibold">{b.registration_no}</td>
                     <td className="px-4 text-muted">{b.bus_type.replace(/_/g, ' ')}</td>
                     <td className="px-4 fw-bold">{b.total_seats}</td>
                     <td className="px-4">
                         <Badge bg={b.status === 'active' ? 'success' : (b.status === 'maintenance' ? 'danger' : 'warning')} className="bg-opacity-10 text-success border border-success px-3 py-2 rounded-pill">
                           {b.status.toUpperCase()}
                         </Badge>
                     </td>
                     <td className="px-4 text-end">
                        <Button variant="light" size="sm" className="border text-primary" onClick={() => openEditModal(b)}>
                           <i className="bi bi-pencil-fill"></i> Edit
                        </Button>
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
            <Modal.Title className="fw-bold tracking-tight">{isEdit ? 'Update Bus Details' : 'Register New Bus'}</Modal.Title>
          </Modal.Header>
          <Modal.Body className="py-4">
             <Row className="g-3">
               <Col md={6}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Select Operator</Form.Label>
                    <Form.Select required className="bg-light" value={formData.operator_id} onChange={e=>setFormData({...formData, operator_id: e.target.value})}>
                      <option value="">-- Choose Operator --</option>
                      {operators.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </Form.Select>
                  </Form.Group>
               </Col>
               <Col md={6}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Registration Number</Form.Label>
                    <Form.Control type="text" className="bg-light" placeholder="e.g. MH01AB1234" required value={formData.registration_no} onChange={e=>setFormData({...formData, registration_no: e.target.value.toUpperCase()})} />
                  </Form.Group>
               </Col>
               <Col md={6}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Bus Type</Form.Label>
                    <Form.Select required className="bg-light" value={formData.bus_type} onChange={e=>setFormData({...formData, bus_type: e.target.value})}>
                      <option value="AC_SEATER">AC Seater</option>
                      <option value="NON_AC_SEATER">Non-AC Seater</option>
                      <option value="AC_SLEEPER">AC Sleeper</option>
                      <option value="NON_AC_SLEEPER">Non-AC Sleeper</option>
                      <option value="VOLVO">Volvo (Premium)</option>
                      <option value="PRIMO">Primo (Luxury)</option>
                    </Form.Select>
                  </Form.Group>
               </Col>
               <Col md={3}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Total Seats</Form.Label>
                    <Form.Control type="number" className="bg-light" min="10" max="60" required value={formData.total_seats} onChange={e=>setFormData({...formData, total_seats: e.target.value})} />
                  </Form.Group>
               </Col>
               <Col md={3}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Manu. Year</Form.Label>
                    <Form.Control type="number" className="bg-light" min="1990" max="2100" required value={formData.manufacture_year} onChange={e=>setFormData({...formData, manufacture_year: e.target.value})} />
                  </Form.Group>
               </Col>
               <Col md={6}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold d-block">Amenities Tracking</Form.Label>
                    <div className="d-flex flex-wrap gap-3 mt-2">
                       {['wifi', 'water_bottle', 'blanket', 'charging_port', 'reading_light', 'tv'].map(amenity => (
                         <Form.Check 
                            key={amenity}
                            type="checkbox" 
                            label={amenity.replace('_', ' ')}
                            value={amenity}
                            checked={formData.amenities.includes(amenity)}
                            onChange={handleAmenityChange}
                            className="text-capitalize text-muted fw-semibold"
                         />
                       ))}
                    </div>
                  </Form.Group>
               </Col>
               <Col md={6}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Fleet Deployment Status</Form.Label>
                    <Form.Select required className="bg-light border-0 py-2 shadow-sm" value={formData.status} onChange={e=>setFormData({...formData, status: e.target.value})}>
                      <option value="active">Active (Deployable)</option>
                      <option value="maintenance">In Maintenance</option>
                      <option value="inactive">Inactive / Decommissioned</option>
                    </Form.Select>
                  </Form.Group>
               </Col>
             </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 bg-light rounded-bottom-4 py-3">
            <Button variant="outline-secondary" className="fw-bold px-4 rounded-pill" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="danger" type="submit" className="fw-bold px-4 rounded-pill">{isEdit ? 'Save Changes' : 'Register Bus'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
