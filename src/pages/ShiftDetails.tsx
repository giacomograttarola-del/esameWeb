import { useParams, useLocation, Link } from 'react-router-dom';
import type { Nurse } from '../types/model';

const ShiftDetails = () => {
  // Lettura parametro dinamico dall'URL
  const { id } = useParams<{ id: string }>();
  
  // Recupero dati passati via navigazione (non da URL)
  const location = useLocation();
  const nurse = location.state?.nurseData as Nurse | undefined;

  if (!nurse) {
    return <div>Dati infermiere non trovati. <Link to="/">Torna alla Home</Link></div>;
  }

  return (
    <div>
      <h2>Dettaglio Turni: {nurse.fullName}</h2>
      <p>ID Sistema: {id}</p>
      
      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f9f9f9' }}>
        <h4>Regole Applicate[cite: 41]:</h4>
        <ul>
          <li>Se ruolo CDP: Obbligo 1 pomeriggio e 1 notte al mese[cite: 42].</li>
          <li>Massimo 6 turni consecutivi prima del riposo[cite: 43].</li>
          <li>Turni assegnati: <em>(Lista simulata...)</em></li>
        </ul>
      </div>
    </div>
  );
};

export default ShiftDetails;