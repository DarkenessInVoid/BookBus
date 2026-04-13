import { Card, Table, Badge, Spinner, Button, Modal, Form, Row, Col } from 'react-bootstrap';
import { useState, useEffect } from 'react';

export default function ManageOperators() {
  const [operators, setOperators] = useState([]);
  const [states, setStates] = useState([]);
  const [allCities, setAllCities] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  
  const [formData, setFormData] = useState({
    id: '', name: '', contact_email: '', contact_phone: '', 
    address: '', city: '', state: '', gst_number: '', status: 'active'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [opRes, stRes, ctRes] = await Promise.all([
         fetch('http://localhost:5000/api/admin/operators'),
         fetch('http://localhost:5000/api/admin/states'),
         fetch('http://localhost:5000/api/admin/cities')
      ]);
      setOperators(await opRes.json());
      setStates(await stRes.json());
      setAllCities(await ctRes.json());
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
     if (formData.state && states.length > 0) {
        const matchingState = states.find(s => s.name === formData.state);
        if (matchingState) {
           setFilteredCities(allCities.filter(c => c.state_id === matchingState.id));
        } else {
           setFilteredCities([]);
        }
     } else {
        setFilteredCities([]);
     }
  }, [formData.state, states, allCities]);

  const openAddModal = () => {
    setIsEdit(false);
    setFormData({ id: '', name: '', contact_email: '', contact_phone: '', address: '', city: '', state: '', gst_number: '', status: 'active' });
    setShowModal(true);
  };

  const openEditModal = (op) => {
    setIsEdit(true);
    setFormData({
      id: op.id, name: op.name || '', contact_email: op.contact_email || '', contact_phone: op.contact_phone || '',
      address: op.address || '', city: op.city || '', state: op.state || '', gst_number: op.gst_number || '', status: op.status || 'active'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = isEdit ? 'PUT' : 'POST';
      const url = isEdit ? `http://localhost:5000/api/admin/operators/${formData.id}` : 'http://localhost:5000/api/admin/operators';
      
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
             <h2 className="fw-bold tracking-tight mb-1">Manage Operators</h2>
             <p className="text-muted mb-0">Overview and registry of authorized transportation vendors.</p>
         </div>
         <Button variant="danger" className="fw-bold shadow-sm" onClick={openAddModal}>
            <i className="bi bi-plus-lg me-2"></i> Register New Operator
         </Button>
      </div>

      <Card className="border-0 shadow-sm rounded-4">
        <Card.Body className="p-0">
           {loading ? <div className="p-5 text-center"><Spinner animation="border" /></div> : (
             <Table size="lg" hover responsive className="m-0 align-middle">
               <thead className="bg-light">
                 <tr>
                   <th className="py-3 px-4 text-muted">Operator Profile</th>
                   <th className="py-3 px-4 text-muted">Contact Matrix</th>
                   <th className="py-3 px-4 text-muted">Location HQ</th>
                   <th className="py-3 px-4 text-muted">Performance</th>
                   <th className="py-3 px-4 text-muted">Status</th>
                   <th className="py-3 px-4 text-muted text-end">Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {operators.map(op => (
                   <tr key={op.id}>
                     <td className="px-4">
                        <span className="fw-bold text-dark d-block text-truncate" style={{maxWidth: '200px'}}>{op.name}</span>
                        {op.gst_number && <small className="text-secondary font-monospace">GST: {op.gst_number}</small>}
                     </td>
                     <td className="px-4 text-secondary small">
                        <div><i className="bi bi-envelope me-2 text-primary"></i>{op.contact_email}</div>
                        <div><i className="bi bi-telephone me-2 text-muted mt-1"></i>{op.contact_phone}</div>
                     </td>
                     <td className="px-4 text-muted fs-6">
                        <i className="bi bi-geo-alt-fill me-2 text-danger"></i>{op.city || 'N/A'}
                     </td>
                     <td className="px-4">
                        <div className="d-flex align-items-center">
                           <i className="bi bi-star-fill text-warning me-2 small"></i>
                           <span className="fw-bold">{op.rating}</span>
                           <span className="ms-1 text-muted small">({op.total_reviews})</span>
                        </div>
                     </td>
                     <td className="px-4">
                         <Badge bg={op.status === 'active' ? 'success' : 'secondary'} className="bg-opacity-10 text-success border border-success px-3 py-2 rounded-pill">
                           {op.status.toUpperCase()}
                         </Badge>
                     </td>
                     <td className="px-4 text-end">
                        <Button variant="light" size="sm" className="border text-primary fw-semibold" onClick={() => openEditModal(op)}>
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
            <Modal.Title className="fw-bold tracking-tight">{isEdit ? 'Update Operator Profile' : 'Register Operator'}</Modal.Title>
          </Modal.Header>
          <Modal.Body className="py-4">
             <Row className="g-3">
               <Col md={12}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Agency Name</Form.Label>
                    <Form.Control type="text" className="bg-light" placeholder="e.g. VRL Travels" required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} />
                  </Form.Group>
               </Col>
               <Col md={6}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Official Email</Form.Label>
                    <Form.Control type="email" className="bg-light" placeholder="support@agency.com" required value={formData.contact_email} onChange={e=>setFormData({...formData, contact_email: e.target.value})} />
                  </Form.Group>
               </Col>
               <Col md={6}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Emergency/Support Phone</Form.Label>
                    <Form.Control type="text" className="bg-light" placeholder="9876543210" required value={formData.contact_phone} onChange={e=>setFormData({...formData, contact_phone: e.target.value})} />
                  </Form.Group>
               </Col>
               <Col md={8}>
                  <Form.Group>
                     <Form.Label className="text-muted fw-semibold">Headquarters Address (Optional)</Form.Label>
                     <Form.Control type="text" className="bg-light" value={formData.address} onChange={e=>setFormData({...formData, address: e.target.value})} />
                  </Form.Group>
               </Col>
               <Col md={4}>
                  <Form.Group>
                     <Form.Label className="text-muted fw-semibold">GST Number</Form.Label>
                     <Form.Control type="text" className="bg-light font-monospace" placeholder="22AAAAA0000A1Z5" value={formData.gst_number} onChange={e=>setFormData({...formData, gst_number: e.target.value.toUpperCase()})} />
                  </Form.Group>
               </Col>
               <Col md={4}>
                  <Form.Group>
                     <Form.Label className="text-muted fw-semibold">HQ State Master</Form.Label>
                     <Form.Select className="bg-light" value={formData.state} onChange={e=>setFormData({...formData, state: e.target.value, city: ''})}>
                       <option value="">-- Choose State --</option>
                       {states.map(st => (
                          <option key={st.id} value={st.name}>{st.name}</option>
                       ))}
                     </Form.Select>
                  </Form.Group>
               </Col>
               <Col md={4}>
                  <Form.Group>
                     <Form.Label className="text-muted fw-semibold">HQ City Master</Form.Label>
                     <Form.Select className="bg-light" value={formData.city} onChange={e=>setFormData({...formData, city: e.target.value})} disabled={!formData.state}>
                       <option value="">-- Choose City --</option>
                       {filteredCities.map(ct => (
                           <option key={ct.id} value={ct.name}>{ct.name}</option>
                       ))}
                     </Form.Select>
                     {formData.state && filteredCities.length === 0 && <small className="text-danger d-block mt-1">No registered cities in this state yet.</small>}
                  </Form.Group>
               </Col>
               <Col md={4}>
                  <Form.Group>
                    <Form.Label className="text-muted fw-semibold">Partnership Status</Form.Label>
                    <Form.Select required className="bg-light border-0 py-2 shadow-sm" value={formData.status} onChange={e=>setFormData({...formData, status: e.target.value})}>
                      <option value="active">Active Vendor</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended (Violations)</option>
                    </Form.Select>
                  </Form.Group>
               </Col>
             </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 bg-light rounded-bottom-4 py-3">
            <Button variant="outline-secondary" className="fw-bold px-4 rounded-pill" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="danger" type="submit" className="fw-bold px-4 rounded-pill">{isEdit ? 'Submit Revisions' : 'Approve Vendor'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
