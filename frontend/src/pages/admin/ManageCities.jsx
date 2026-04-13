import { Row, Col, Card, Form, Button, Table, Badge, Spinner } from 'react-bootstrap';
import { useState, useEffect } from 'react';

export default function ManageCities() {
  const [cities, setCities] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [name, setName] = useState('');
  const [stateId, setStateId] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [cityRes, stateRes] = await Promise.all([
         fetch('http://localhost:5000/api/admin/cities'),
         fetch('http://localhost:5000/api/admin/states')
      ]);
      setCities(await cityRes.json());
      setStates(await stateRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/admin/cities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, state_id: stateId })
      });
      if(res.ok) {
        setName('');
        setStateId('');
        fetchData();
      }
    } catch(err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure?")) return;
    try {
      await fetch(`http://localhost:5000/api/admin/cities/${id}`, { method: 'DELETE' });
      fetchData();
    } catch(err) { console.error(err); }
  }

  return (
    <>
      <div className="mb-4 d-flex justify-content-between align-items-end">
         <div>
             <h2 className="fw-bold tracking-tight mb-1">Manage Cities</h2>
             <p className="text-muted mb-0">Define specific cities connected to their administrative States.</p>
         </div>
      </div>

      <Row className="g-4">
        {/* ADD FORM */}
        <Col md={4}>
           <Card className="border-0 shadow-sm rounded-4 position-sticky" style={{top: '30px'}}>
             <Card.Body className="p-4">
               <h5 className="fw-bold mb-4">Add New City</h5>
               <Form onSubmit={handleCreate}>
                 <Form.Group className="mb-3">
                   <Form.Label className="text-muted fw-semibold">City Name</Form.Label>
                   <Form.Control type="text" placeholder="e.g. Mangaluru" required value={name} onChange={e=>setName(e.target.value)} />
                 </Form.Group>
                 <Form.Group className="mb-4">
                   <Form.Label className="text-muted fw-semibold">Select Master State</Form.Label>
                   <Form.Select required value={stateId} onChange={e=>setStateId(e.target.value)}>
                      <option value="">-- Choose State --</option>
                      {states.map(st => (
                          <option key={st.id} value={st.id}>{st.name}</option>
                      ))}
                   </Form.Select>
                 </Form.Group>
                 <Button variant="danger" type="submit" className="w-100 fw-bold">CREATE CITY</Button>
               </Form>
             </Card.Body>
           </Card>
        </Col>

        {/* LISTING */}
        <Col md={8}>
           <Card className="border-0 shadow-sm rounded-4">
             <Card.Body className="p-0">
                {loading ? <div className="p-5 text-center"><Spinner animation="border" /></div> : (
                  <Table size="lg" hover responsive className="m-0 align-middle">
                    <thead className="bg-light">
                      <tr>
                        <th className="py-3 px-4 text-muted">ID</th>
                        <th className="py-3 px-4 text-muted">City Name</th>
                        <th className="py-3 px-4 text-muted">State Parent</th>
                        <th className="py-3 px-4 text-muted text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cities.map(ct => (
                        <tr key={ct.id}>
                          <td className="px-4 fw-bold text-muted">#{ct.id}</td>
                          <td className="px-4 fw-bold">{ct.name}</td>
                          <td className="px-4 fw-semibold text-primary">{ct.state_name}</td>
                          <td className="px-4 text-end">
                             <Button variant="light" size="sm" className="text-danger border me-2" onClick={()=>handleDelete(ct.id)}>
                               <i className="bi bi-trash"></i>
                             </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
             </Card.Body>
           </Card>
        </Col>
      </Row>
    </>
  );
}
