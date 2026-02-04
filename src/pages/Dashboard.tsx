import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchNurses } from '../api/shiftsApi';
import { generateRandomRoster } from '../utils/generator';
import { exportToExcel } from '../utils/excelExport';
import type { Shift } from '../types/model';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  // --- 1. STATI (Mese, Anno, Roster e Ferie) ---
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [roster, setRoster] = useState<Shift[]>([]);
  
  // Stato per le ferie: array di oggetti con id infermiere e range giorni
  const [vacations, setVacations] = useState<{nurseId: string, start: number, end: number}[]>([]);
  const [tempVac, setTempVac] = useState({ id: '', s: 1, e: 1 });

  // --- 2. CARICAMENTO DATI ---
  const { data: nurses, isLoading, error } = useQuery({
    queryKey: ['nurses'],
    queryFn: fetchNurses,
  });

  // --- 3. CALCOLI DINAMICI ---
  const daysInMonth = useMemo(() => 
    new Date(selectedYear, selectedMonth + 1, 0).getDate(), 
    [selectedMonth, selectedYear]
  );

  const daysArray = useMemo(() => 
    Array.from({ length: daysInMonth }, (_, i) => i + 1), 
    [daysInMonth]
  );

  const monthNames = [
    "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
    "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"
  ];

  // --- 4. FUNZIONI DI GESTIONE ---
  const addVacation = () => {
    if (!tempVac.id) return alert("Seleziona un infermiere");
    if (tempVac.s > tempVac.e) return alert("Il giorno di inizio non può essere dopo la fine");
    
    setVacations([...vacations, { nurseId: tempVac.id, start: tempVac.s, end: tempVac.e }]);
    setTempVac({ ...tempVac, id: '' }); // Reset selezione
  };

  const removeVacation = (index: number) => {
    setVacations(vacations.filter((_, i) => i !== index));
  };

  const handleGenerate = () => {
    if (nurses) {
      // Passiamo anche l'array vacations al generatore
      const newRoster = generateRandomRoster(nurses, selectedMonth, selectedYear, vacations);
      setRoster(newRoster);
    }
  };

  const handleExport = async () => {
    if (!nurses || roster.length === 0) return alert("Genera i turni prima di esportare!");
    
    // Prepariamo i dati riga per riga per l'Excel
    const exportData = nurses.map(nurse => {
      const row: any = { "Infermiere": nurse.fullName };
      daysArray.forEach(day => {
        const shift = roster.find(s => 
          s.nurseId === nurse.id && 
          s.date === `${selectedYear}-${selectedMonth + 1}-${day}`
        );
        row[day] = shift ? shift.shiftCode : 'R';
      });
      return row;
    });

    await exportToExcel(exportData, `Turni_${monthNames[selectedMonth]}_${selectedYear}`, monthNames[selectedMonth], selectedYear);
  };

  if (isLoading) return <div style={msgStyle}>Caricamento organico in corso...</div>;
  if (error) return <div style={msgStyle}>Errore nel caricamento dei dati.</div>;

  return (
    <div style={{ padding: '20px', backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
      <div>
      <h1>Dashboard</h1>

      <button
        onClick={() => useNavigate()}
        style={{ padding: '8px 16px', marginTop: '16px' }}
      >
        Vai alla pagina API
      </button>
    </div>
      
      {/* PANNELLO CONFIGURAZIONE E FERIE */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0 }}>⚙️ Configurazione Turni</h2>
          <div style={{ display: 'flex', gap: '10px' }}>
            <select value={selectedMonth} onChange={e => setSelectedMonth(+e.target.value)} style={inputStyle}>
              {monthNames.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
            <select value={selectedYear} onChange={e => setSelectedYear(+e.target.value)} style={inputStyle}>
              {[2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #eee', paddingTop: '15px' }}>
          <h4 style={{ marginTop: 0, color: '#555' }}>Pianificazione Assenze (Ferie/Permessi)</h4>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <select style={inputStyle} value={tempVac.id} onChange={e => setTempVac({...tempVac, id: e.target.value})}>
              <option value="">Scegli dipendente...</option>
              {nurses?.map(n => <option key={n.id} value={n.id}>{n.fullName}</option>)}
            </select>
            <label>Dal:</label>
            <input type="number" min="1" max={daysInMonth} value={tempVac.s} onChange={e => setTempVac({...tempVac, s: +e.target.value})} style={numStyle} />
            <label>Al:</label>
            <input type="number" min="1" max={daysInMonth} value={tempVac.e} onChange={e => setTempVac({...tempVac, e: +e.target.value})} style={numStyle} />
            <button onClick={addVacation} style={btnSecondary}>Aggiungi Ferie (F)</button>
          </div>
          
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
            {vacations.map((v, i) => (
              <div key={i} style={badgeStyle}>
                {nurses?.find(n => n.id === v.nurseId)?.fullName} ({v.start}-{v.end})
                <span onClick={() => removeVacation(i)} style={closeBadge}>×</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SEZIONE TABELLA */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <button onClick={handleGenerate} style={btnPrimary}>⚡ GENERA TABELLONE</button>
          <button onClick={handleExport} disabled={roster.length === 0} style={roster.length === 0 ? btnDisabled : btnSuccess}>
            📥 ESPORTA EXCEL PROFESSIONALE
          </button>
        </div>

        <div style={{ overflowX: 'auto', border: '1px solid #ddd', borderRadius: '8px' }}>
          <table style={tableStyle}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa' }}>
                <th style={stickyHeader}>Dipendente</th>
                {daysArray.map(day => {
                   const date = new Date(selectedYear, selectedMonth, day);
                   const isWE = date.getDay() === 0 || date.getDay() === 6;
                   return (
                    <th key={day} style={{ ...headerCell, backgroundColor: isWE ? '#e9ecef' : '#f8f9fa' }}>
                      <div style={{ fontSize: '0.6rem', color: '#999' }}>
                        {["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"][date.getDay()]}
                      </div>
                      {day}
                    </th>
                   );
                })}
              </tr>
            </thead>
            <tbody>
              {nurses?.map(nurse => (
                <tr key={nurse.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={stickyCell}>
                    <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{nurse.fullName}</div>
                    <div style={{ fontSize: '0.65rem', color: '#007bff' }}>{nurse.roles.join(' · ')}</div>
                  </td>
                  {daysArray.map(day => {
                    const shift = roster.find(s => s.nurseId === nurse.id && s.date === `${selectedYear}-${selectedMonth + 1}-${day}`);
                    return (
                      <td key={day} style={{ ...cellStyle, backgroundColor: getShiftColor(shift?.shiftCode) }}>
                        {shift?.shiftCode || '-'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div style={legendStyle}>
          <strong>LEGENDA:</strong> 
          <span style={{marginLeft:'10px'}}>1: Mattina | 2: Pomeriggio | 3: Notte | 5: Smonto | G: Coordinamento | F: Ferie | R: Riposo</span>
        </div>
      </div>
    </div>
  );
};

// --- FUNZIONI COLORE E STILI ---

const getShiftColor = (code?: string) => {
  switch (code) {
    case '1': return '#e3f2fd'; // Azzurro
    case '2': return '#fff3e0'; // Arancio
    case '3': return '#fce4ec'; // Rosa
    case '5': return '#f3e5f5'; // Viola
    case 'F': return '#fff9c4'; // Giallo
    case 'G': return '#e8f5e9'; // Verde
    default: return '#ffffff';
  }
};

const cardStyle = { backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '20px' };
const inputStyle = { padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '0.9rem' };
const numStyle = { ...inputStyle, width: '60px' };
const btnPrimary = { padding: '12px 24px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' as const };
const btnSuccess = { ...btnPrimary, backgroundColor: '#28a745' };
const btnSecondary = { padding: '8px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' };
const btnDisabled = { ...btnPrimary, backgroundColor: '#cbd5e0', cursor: 'not-allowed' };
const badgeStyle = { backgroundColor: '#edf2f7', padding: '5px 12px', borderRadius: '20px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', border: '1px solid #cbd5e0' };
const closeBadge = { marginLeft: '8px', cursor: 'pointer', color: '#e53e3e', fontWeight: 'bold' as const };
const tableStyle = { width: '100%', borderCollapse: 'collapse' as const };
const stickyHeader = { position: 'sticky' as const, left: 0, backgroundColor: '#f8f9fa', zIndex: 10, padding: '12px', borderBottom: '2px solid #ddd', minWidth: '180px', textAlign: 'left' as const };
const headerCell = { padding: '8px', textAlign: 'center' as const, borderBottom: '2px solid #ddd', minWidth: '35px', borderRight: '1px solid #eee' };
const stickyCell = { position: 'sticky' as const, left: 0, backgroundColor: 'white', zIndex: 5, padding: '10px', borderRight: '2px solid #ddd', textAlign: 'left' as const };
const cellStyle = { padding: '10px', textAlign: 'center' as const, fontSize: '0.8rem', borderRight: '1px solid #f1f1f1' };
const legendStyle = { marginTop: '15px', fontSize: '0.75rem', color: '#666', fontStyle: 'italic' };
const msgStyle = { padding: '100px', textAlign: 'center' as const, fontSize: '1.2rem', color: '#555' };

export default Dashboard;