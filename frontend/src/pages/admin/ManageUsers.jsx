import { Card, Table, Badge, Spinner, Button, Dropdown } from 'react-bootstrap';
import { useState, useEffect } from 'react';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/admin/users');
      setUsers(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await fetch(`http://localhost:5000/api/admin/users/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      fetchUsers();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("WARNING: Irreversible Action. Continue deleting user?")) return;
    try {
      await fetch(`http://localhost:5000/api/admin/users/${id}`, { method: 'DELETE' });
      fetchUsers();
    } catch(err) { console.error(err); }
  }

  const getStatusBadge = (status) => {
      switch(status) {
          case 'active': return <Badge bg="success" className="bg-opacity-10 text-success border border-success px-3 py-2 rounded-pill">ACTIVE</Badge>;
          case 'suspended': 
          case 'inactive': return <Badge bg="warning" className="bg-opacity-10 text-warning border border-warning px-3 py-2 rounded-pill">INACTIVE</Badge>;
          case 'banned': return <Badge bg="danger" className="bg-opacity-10 text-danger border border-danger px-3 py-2 rounded-pill">BANNED</Badge>;
          default: return <Badge bg="secondary">{status}</Badge>;
      }
  };

  return (
    <>
      <div className="mb-4 d-flex justify-content-between align-items-end">
         <div>
             <h2 className="fw-bold tracking-tight mb-1">Manage Users</h2>
             <p className="text-muted mb-0">Comprehensive directory of customers, operators, and staff.</p>
         </div>
      </div>

      <Card className="border-0 shadow-sm rounded-4">
        <Card.Body className="p-0">
           {loading ? <div className="p-5 text-center"><Spinner animation="border" /></div> : (
             <Table size="lg" hover responsive className="m-0 align-middle">
               <thead className="bg-light">
                 <tr>
                   <th className="py-3 px-4 text-muted">ID</th>
                   <th className="py-3 px-4 text-muted">Identity</th>
                   <th className="py-3 px-4 text-muted">Contact Matrix</th>
                   <th className="py-3 px-4 text-muted">Role</th>
                   <th className="py-3 px-4 text-muted">Account Status</th>
                   <th className="py-3 px-4 text-muted text-end">Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {users.map(u => (
                   <tr key={u.id}>
                     <td className="px-4 fw-bold text-muted">#{u.id}</td>
                     <td className="px-4 fw-bold">{u.name}</td>
                     <td className="px-4">
                         <div className="small"><i className="bi bi-envelope text-primary me-2"></i>{u.email}</div>
                         <div className="small text-muted mt-1"><i className="bi bi-phone text-muted me-2"></i>{u.phone}</div>
                     </td>
                     <td className="px-4 text-uppercase fw-semibold text-secondary small">{u.role_name}</td>
                     <td className="px-4">{getStatusBadge(u.status)}</td>
                     <td className="px-4 text-end">
                        <Dropdown>
                          <Dropdown.Toggle variant="light" size="sm" className="border">
                            Manage
                          </Dropdown.Toggle>
                          <Dropdown.Menu className="shadow border-0">
                            <Dropdown.Item onClick={() => handleStatusChange(u.id, 'active')} className="text-success"><i className="bi bi-check-circle me-2"></i>Mark Active</Dropdown.Item>
                            <Dropdown.Item onClick={() => handleStatusChange(u.id, 'banned')} className="text-warning"><i className="bi bi-slash-circle me-2"></i>Ban User</Dropdown.Item>
                            <Dropdown.Divider />
                            <Dropdown.Item onClick={() => handleDelete(u.id)} className="text-danger"><i className="bi bi-trash me-2"></i>Permanently Delete</Dropdown.Item>
                          </Dropdown.Menu>
                        </Dropdown>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </Table>
           )}
        </Card.Body>
      </Card>
    </>
  );
}
