import { Card, Table, Badge, Spinner, Button, Modal, Form, Row, Col } from 'react-bootstrap';
import { useState, useEffect } from 'react';

export default function ManageRoutes() {
  const [routes, setRoutes] = useState([]);
  const [operators, setOperators] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [formData, setFormData] = useState({
     id: '', operator_id: '', origin_city_id: '', destination_city_id: '', 
     distance_km: '', duration_minutes: '', is_popular: 0
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [routeRes, opRes, cityRes] = await Promise.all([
        fetch('http://localhost:5000/api/admin/routes'),
        fetch('http://localhost:5000/api/admin/operators'),
        fetch('http://localhost:5000/api/admin/cities')
      ]);
      setRoutes(await routeRes.json());
      setOperators(await opRes.json());
      setCities(await cityRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openAddModal = () => {
    setIsEdit(false);
    setFormData({ id: '', operator_id: '', origin_city_id: '', destination_city_id: '', distance_km: '', duration_minutes: '', is_popular: 0 });
    setShowModal(true);
  };

  const openEditModal = (r) => {
    setIsEdit(true);
    setFormData({
       id: r.id, operator_id: r.operator_id, origin_city_id: r.origin_city_id, 
       destination_city_id: r.destination_city_id, distance_km: r.distance_km, 
       duration_minutes: r.duration_minutes, is_popular: r.is_popular
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.origin_city_id === formData.destination_city_id) {
       return alert("Origin and Destination cannot be the exact same city!");
    }
    try {
      const method = isEdit ? 'PUT' : 'POST';
      const url = isEdit ? `http://localhost:5000/api/admin/routes/${formData.id}` : 'http://localhost:5000/api/admin/routes';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if(res.ok) {
        setShowModal(false);
        fetchData();
      } else {
        const error = await res.json();
        alert(error.error || "Operation failed.");
      }
    } catch(err) { console.error(err); }
  };

  return (
    <>
      <div className="mb-4 d-flex justify-content-between align-items-end">
         <div>
             <h2 className="fw-bold tracking-tight mb-1">Manage Routes</h2>
             <p className="text-muted mb-0">Review logical mappings connecting Master Cities to Operators.</p>
         </div>
         <Button variant="danger" className="fw-bold shadow-sm" onClick={openAddModal}>
            <i className="bi bi-plus-lg me-2"></i> Register New Line
         </Button>
      </div>

      <Card className="border-0 shadow-sm rounded-4">
        <Card.Body className="p-0">
           {loading ? <div className="p-5 text-center"><Spinner animation="border" /></div> : (
             <Table size="lg" hover responsive className="m-0 align-middle">
               <thead className="bg-light">
                 <tr>
                   <th className="py-3 px-4 text-muted">Route Vector</th>
                   <th className="py-3 px-4 text-muted">Authorized Operator</th>
                   <th className="py-3 px-4 text-muted">Distance</th>
                   <th className="py-3 px-4 text-muted">Duration</th>
                   <th className="py-3 px-4 text-muted">Popularity</th>
                   <th className="py-3 px-4 text-muted text-end">Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {routes.map(r => (
                   <tr key={r.id}>
                     <td className="px-4">
                        <span className="fw-bold text-dark">{r.origin_name}</span>
                        <i className="bi bi-arrow-right mx-2 text-muted"></i>
                        <span className="fw-bold text-dark">{r.destination_name}</span>
                     </td>
                     <td className="px-4 text-primary fw-bold text-truncate" style={{maxWidth:'200px'}}>{r.operator_name}</td>
                     <td className="px-4 text-muted fw-semibold">{r.distance_km} KM</td>
                     <td className="px-4 text-muted">{Math.floor(r.duration_minutes / 60)}h {r.duration_minutes % 60}m</td>
                     <td className="px-4">
                        {r.is_popular ? <Badge bg="danger" className="rounded-pill px-3">Hot Route</Badge> : <span className="text-muted small">Standard</span>}
                     </td>
                     <td className="px-4 text-end">
                        <Button variant="light" size="sm" className="border text-primary fw-semibold" onClick={() => openEditModal(r)}>
                           <i className="bi bi-pencil-fill me-2"></i> Edit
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
            <Modal.Title className="fw-bold tracking-tight">{isEdit ? 'Update Journey Line' : 'Register Journey Line'}</Modal.Title>
          </Modal.Header>
          <Modal.Body className="py-4">
             <Row className="g-3">
               <Col md={12}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Executing Operator (Vendor)</Form.Label>
                    <Form.Select required className="bg-light" value={formData.operator_id} onChange={e=>setFormData({...formData, operator_id: e.target.value})}>
                      <option value="">-- Assign Operator Matrix --</option>
                      {operators.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </Form.Select>
                  </Form.Group>
               </Col>
               
               <Col md={6}>
                  <Form.Group className="p-3 bg-light rounded-3 border">
                     <Form.Label className="text-muted fw-bold mb-1"><i className="bi bi-geo-alt-fill text-danger me-2"></i>Origin City</Form.Label>
                     <p className="small text-muted mb-2">Departing geometry point.</p>
                     <Form.Select required value={formData.origin_city_id} onChange={e=>setFormData({...formData, origin_city_id: e.target.value})} className="border-0 shadow-sm">
                       <option value="">-- Connect Origin City --</option>
                       {cities.map(ct => <option key={ct.id} value={ct.id}>{ct.name} - {ct.state_name}</option>)}
                     </Form.Select>
                  </Form.Group>
               </Col>

               <Col md={6}>
                  <Form.Group className="p-3 bg-light rounded-3 border">
                     <Form.Label className="text-muted fw-bold mb-1"><i className="bi bi-geo-alt-fill text-primary me-2"></i>Destination City</Form.Label>
                     <p className="small text-muted mb-2">Arrival geometry mapping.</p>
                     <Form.Select required value={formData.destination_city_id} onChange={e=>setFormData({...formData, destination_city_id: e.target.value})} className="border-0 shadow-sm">
                       <option value="">-- Connect Arrival City --</option>
                       {cities.map(ct => <option disabled={ct.id.toString() === formData.origin_city_id} key={ct.id} value={ct.id}>{ct.name} - {ct.state_name}</option>)}
                     </Form.Select>
                  </Form.Group>
               </Col>

               <Col md={4}>
                  <Form.Group>
                     <Form.Label className="text-muted fw-semibold">Net Distance</Form.Label>
                     <div className="input-group drop-shadow-sm">
                        <Form.Control type="number" min="1" step="0.1" required className="bg-light" placeholder="1050" value={formData.distance_km} onChange={e=>setFormData({...formData, distance_km: e.target.value})} />
                        <span className="input-group-text bg-white border-left-0 text-muted">KM</span>
                     </div>
                  </Form.Group>
               </Col>
               <Col md={4}>
                  <Form.Group>
                     <Form.Label className="text-muted fw-semibold">Drive Duration</Form.Label>
                     <div className="input-group drop-shadow-sm">
                        <Form.Control type="number" min="10" required className="bg-light" placeholder="720" value={formData.duration_minutes} onChange={e=>setFormData({...formData, duration_minutes: e.target.value})} />
                        <span className="input-group-text bg-white border-left-0 text-muted">Min</span>
                     </div>
                  </Form.Group>
               </Col>
               <Col md={4} className="d-flex align-items-center mt-4 pt-2">
                  <Form.Check 
                     type="switch"
                     id="popular-switch"
                     label="Mark as Hot Popular Route"
                     className="fw-bold text-danger"
                     checked={formData.is_popular === 1}
                     onChange={e=>setFormData({...formData, is_popular: e.target.checked ? 1 : 0})}
                  />
               </Col>
             </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 bg-light rounded-bottom-4 py-3">
            <Button variant="outline-secondary" className="fw-bold px-4 rounded-pill" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="danger" type="submit" className="fw-bold px-4 rounded-pill">{isEdit ? 'Submit Topography' : 'Approve Mapping'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
