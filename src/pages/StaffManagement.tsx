import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchNurses } from '../api/shiftsApi';
import type { Nurse, NurseRole } from '../types/model';

const StaffManagement = () => {
  const queryClient = useQueryClient();
  const { data: nurses, isLoading } = useQuery({ queryKey: ['nurses'], queryFn: fetchNurses });

  // Stato per il nuovo infermiere
  const [newName, setNewName] = useState('');
  const [selectedRole, setSelectedRole] = useState<NurseRole>('Infermiere');

  // Simulazione Mutazione per aggiungere (Requisito POST/Async)
  const addMutation = useMutation({
    mutationFn: async (newNurse: Nurse) => {
      await new Promise(res => setTimeout(res, 500)); // Simula API
      return newNurse;
    },
    onSuccess: (data) => {
      // Aggiorna la cache locale di React Query
      queryClient.setQueryData(['nurses'], (old: Nurse[] | undefined) => [...(old || []), data]);
      setNewName('');
    }
  });

  // Simulazione Rimozione
  const removeNurse = (id: string) => {
    queryClient.setQueryData(['nurses'], (old: Nurse[] | undefined) => 
      old?.filter(n => n.id !== id)
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    const newNurse: Nurse = {
      id: Math.random().toString(),
      fullName: newName,
      roles: [selectedRole],
      weeklyHours: 36
    };
    addMutation.mutate(newNurse);
  };

  if (isLoading) return <div>Caricamento...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h2>Gestione Personale Oncologia</h2>
      
      {/* Form di Aggiunta */}
      <form onSubmit={handleAdd} style={{ marginBottom: '30px', display: 'flex', gap: '10px' }}>
        <input 
          value={newName} 
          onChange={e => setNewName(e.target.value)} 
          placeholder="Nome e Cognome"
          style={inputStyle}
        />
        <select value={selectedRole} onChange={e => setSelectedRole(e.target.value as NurseRole)} style={inputStyle}>
          <option value="Infermiere">Infermiere</option>
          <option value="CHT">CHT (Chemio)</option>
          <option value="BRC">BRC (Brachiterapia)</option>
          <option value="CDP">CDP</option>
        </select>
        <button type="submit" style={btnStyle}>Aggiungi Dipendente</button>
      </form>

      {/* Lista Dipendenti */}
      <div style={{ display: 'grid', gap: '10px' }}>
        {nurses?.map(n => (
          <div key={n.id} style={cardStyle}>
            <div>
              <strong>{n.fullName}</strong> - <small>{n.roles.join(', ')}</small>
            </div>
            <button onClick={() => removeNurse(n.id)} style={btnDelete}>Rimuovi</button>
          </div>
        ))}
      </div>
    </div>
  );
};

// Stili base
const cardStyle = { padding: '15px', border: '1px solid #ddd', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff' };
const btnStyle = { padding: '8px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' };
const btnDelete = { ...btnStyle, backgroundColor: '#dc3545' };
const inputStyle = { padding: '8px', borderRadius: '4px', border: '1px solid #ccc' };

export default StaffManagement;