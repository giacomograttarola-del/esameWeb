import { Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import ShiftDetails from './pages/ShiftDetails';
import StaffManagement from './pages/StaffManagement';
import NotFound from './pages/NotFound';
import ApiExample from './pages/ApiExample';

function App() {
  return (
    <div className="app-container">
      <nav style={{ padding: '1rem', borderBottom: '1px solid #ccc' }}>
        <Link to="/" style={{ marginRight: '10px' }}>Turni (Dashboard)</Link>
        <Link to="/add">Nuovo Turno</Link>
      </nav>

      <main style={{ padding: '2rem' }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/staff" element={<StaffManagement />} />
          <Route path="/shift/:id" element={<ShiftDetails />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/api-example" element={<ApiExample />} /> {/* Nuova rotta per esempio API */}
        </Routes>
      </main>
    </div>
  );
}

export default App;