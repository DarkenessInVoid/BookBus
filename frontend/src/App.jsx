import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import Login from './pages/Login';
import Register from './pages/Register';

import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageStates from './pages/admin/ManageStates';
import ManageCities from './pages/admin/ManageCities';
import ManageRoles from './pages/admin/ManageRoles';
import ManageUsers from './pages/admin/ManageUsers';
import ManageOperators from './pages/admin/ManageOperators';
import ManageBuses from './pages/admin/ManageBuses';
import ManageRoutes from './pages/admin/ManageRoutes';
import ManageTemplates from './pages/admin/ManageTemplates';

function App() {
  return (
    <Router>
      <Routes>
        {/* PUBLIC ROUTES (With Standard Header/Footer) */}
        <Route path="/" element={
           <>
              <Header />
              <main className="flex-grow-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/schedules" element={<SearchResults />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                </Routes>
              </main>
              <Footer />
           </>
        } />
        
        {/* DUPLICATE OVERRIDE FOR CHILDREN RENDER TRICK IN VITE/REACT */}
        <Route path="/*" element={
           <>
              <Header />
              <main className="flex-grow-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/schedules" element={<SearchResults />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                </Routes>
              </main>
              <Footer />
           </>
        } />

        {/* SECURE ADMIN ROUTES (Uses Admin Layout instead of Header/Footer) */}
        <Route path="/admin" element={<AdminLayout />}>
           <Route index element={<AdminDashboard />} />
           <Route path="states" element={<ManageStates />} />
           <Route path="cities" element={<ManageCities />} />
           <Route path="roles" element={<ManageRoles />} />
           <Route path="users" element={<ManageUsers />} />
           <Route path="operators" element={<ManageOperators />} />
           <Route path="buses" element={<ManageBuses />} />
           <Route path="routes" element={<ManageRoutes />} />
           <Route path="templates" element={<ManageTemplates />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
