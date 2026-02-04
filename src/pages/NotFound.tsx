import { Link } from 'react-router-dom';

const NotFound = () => (
  <div style={{ textAlign: 'center', marginTop: '50px' }}>
    <h1>404</h1>
    <p>Pagina non trovata.</p>
    <Link to="/">Torna alla lista turni</Link>
  </div>
);

export default NotFound;