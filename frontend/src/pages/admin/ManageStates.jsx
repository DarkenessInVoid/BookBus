import { Row, Col, Card, Form, Button, Table, Badge, Spinner } from 'react-bootstrap';
import { useState, useEffect } from 'react';

export default function ManageStates() {
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');

  const fetchStates = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/admin/states');
      const data = await res.json();
      setStates(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStates();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/admin/states', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      if(res.ok) {
        setName('');
        fetchStates();
      }
    } catch(err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure?")) return;
    try {
      await fetch(`http://localhost:5000/api/admin/states/${id}`, { method: 'DELETE' });
      fetchStates();
    } catch(err) { console.error(err); }
  }

  return (
    <>
      <div className="mb-4 d-flex justify-content-between align-items-end">
         <div>
             <h2 className="fw-bold tracking-tight mb-1">Manage States</h2>
             <p className="text-muted mb-0">Define regional territories to tie cities into.</p>
         </div>
      </div>

      <Row className="g-4">
        {/* ADD FORM */}
        <Col md={4}>
           <Card className="border-0 shadow-sm rounded-4 position-sticky" style={{top: '30px'}}>
             <Card.Body className="p-4">
               <h5 className="fw-bold mb-4">Add New State</h5>
               <Form onSubmit={handleCreate}>
                 <Form.Group className="mb-3">
                   <Form.Label className="text-muted fw-semibold">State Name</Form.Label>
                   <Form.Control type="text" placeholder="e.g. Goa" required value={name} onChange={e=>setName(e.target.value)} />
                 </Form.Group>
                 <Button variant="danger" type="submit" className="w-100 fw-bold">CREATE STATE</Button>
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
                        <th className="py-3 px-4 text-muted">State Name</th>
                        <th className="py-3 px-4 text-muted">Status</th>
                        <th className="py-3 px-4 text-muted text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {states.map(st => (
                        <tr key={st.id}>
                          <td className="px-4 fw-bold text-muted">#{st.id}</td>
                          <td className="px-4 fw-bold">{st.name}</td>
                          <td className="px-4">
                            <Badge bg={st.status === 'active' ? 'success' : 'secondary'} className="bg-opacity-10 text-success border border-success px-3 py-2 rounded-pill">
                              {st.status.toUpperCase()}
                            </Badge>
                          </td>
                          <td className="px-4 text-end">
                             <Button variant="light" size="sm" className="text-danger border me-2" onClick={()=>handleDelete(st.id)}>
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
