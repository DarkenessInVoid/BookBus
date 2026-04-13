import { Card, Table, Badge, Spinner } from 'react-bootstrap';
import { useState, useEffect } from 'react';

export default function ManageRoles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/admin/roles');
        const data = await res.json();
        setRoles(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoles();
  }, []);

  return (
    <>
      <div className="mb-4">
         <h2 className="fw-bold tracking-tight mb-1">Manage Roles</h2>
         <p className="text-muted mb-0">Review system capabilities mapped per architectural role entity.</p>
      </div>

      <Card className="border-0 shadow-sm rounded-4">
        <Card.Body className="p-0">
           {loading ? <div className="p-5 text-center"><Spinner animation="border" /></div> : (
             <Table size="lg" hover responsive className="m-0 align-middle">
               <thead className="bg-light">
                 <tr>
                   <th className="py-3 px-4 text-muted">ID</th>
                   <th className="py-3 px-4 text-muted">Role Name</th>
                   <th className="py-3 px-4 text-muted">Permission Map JSON</th>
                 </tr>
               </thead>
               <tbody>
                 {roles.map(r => (
                   <tr key={r.id}>
                     <td className="px-4 fw-bold text-muted">#{r.id}</td>
                     <td className="px-4 text-primary fw-bold text-uppercase">{r.name}</td>
                     <td className="px-4 font-monospace small">
                        {r.permissions}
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
