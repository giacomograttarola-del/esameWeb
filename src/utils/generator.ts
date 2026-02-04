import type { Nurse, Shift, ShiftCode } from '../types/model';

export const generateRandomRoster = (
  nurses: Nurse[], 
  month: number, 
  year: number,
  vacations: { nurseId: string, start: number, end: number }[]
): Shift[] => {
  const roster: Shift[] = [];
  
  // --- INIZIALIZZAZIONE STATI ---
  const workload: Record<string, number> = {};
  const consecutiveDays: Record<string, number> = {};
  const consecutiveNights: Record<string, number> = {};

  nurses.forEach(n => { 
    workload[n.id] = 0; 
    consecutiveDays[n.id] = 0; 
    consecutiveNights[n.id] = 0;
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // --- LOGICA GIORNALIERA ---
  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${year}-${month + 1}-${day}`;
    const date = new Date(year, month, day);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const isThirdThursday = date.getDay() === 4 && day > 14 && day <= 21;
    
    const assignedToday = new Set<string>();

    // 1. ASSEGNAZIONE FERIE
    nurses.forEach(n => {
      const inVacation = vacations.find(v => v.nurseId === n.id && day >= v.start && day <= v.end);
      if (inVacation) {
        assignShift(n.id, 'F', dateKey, roster, assignedToday, workload, consecutiveDays, consecutiveNights);
      }
    });

    // 2. SMONTO NOTTE (5) OBBLIGATORIO
    // Se ieri l'infermiere ha fatto la notte (3), oggi DEVE fare lo smonto
    nurses.forEach(n => {
      if (assignedToday.has(n.id)) return;
      const history = roster.filter(s => s.nurseId === n.id);
      const lastShift = history.length > 0 ? history[history.length - 1].shiftCode : 'R';
      if (lastShift === '3') {
        assignShift(n.id, '5', dateKey, roster, assignedToday, workload, consecutiveDays, consecutiveNights);
      }
    });

    // 3. RUOLI FISSI E COORDINAMENTO (PAO, CDP, Caposala)
    // Regole basate sul file: Miola (CDP), Lorenzi (PAO), Beltrami (Caposala)
    if (!isWeekend) {
      nurses.forEach(n => {
        if (assignedToday.has(n.id)) return;

        if (n.roles.includes('Caposala') || n.roles.includes('PAO')) {
          assignShift(n.id, 'G', dateKey, roster, assignedToday, workload, consecutiveDays, consecutiveNights);
        } else if (n.roles.includes('CDP')) {
          assignShift(n.id, '1', dateKey, roster, assignedToday, workload, consecutiveDays, consecutiveNights);
        }
      });
    } else {
      // Nel weekend questi ruoli riposano
      nurses.forEach(n => {
        if (assignedToday.has(n.id)) return;
        if (n.roles.includes('Caposala') || n.roles.includes('PAO') || n.roles.includes('CDP')) {
          assignShift(n.id, 'R', dateKey, roster, assignedToday, workload, consecutiveDays, consecutiveNights);
        }
      });
    }

    // 4. DEFINIZIONE FABBISOGNO (Regola: 4 Mattine, 2 Pom, 2 Notti)
    const assignedMornings = roster.filter(s => s.date === dateKey && s.shiftCode === '1').length;
    const morningSlotsNeeded = Math.max(0, 4 - assignedMornings); 
    
    // Array degli slot da riempire per coprire il reparto
    const slotsToFill: ShiftCode[] = ['3', '3', '2', '2', ...Array(morningSlotsNeeded).fill('1')];

    // Caso speciale: Terzo Giovedì (Brachiterapia BRC)
    if (isThirdThursday) {
      const brcNurse = nurses
        .filter(n => n.roles.includes('BRC') && !assignedToday.has(n.id))
        .sort((a, b) => workload[a.id] - workload[b.id])[0];
      if (brcNurse) {
        const idx = slotsToFill.indexOf('1');
        if (idx > -1) slotsToFill.splice(idx, 1);
        assignShift(brcNurse.id, '1', dateKey, roster, assignedToday, workload, consecutiveDays, consecutiveNights, 'BRC');
      }
    }

    // 5. ASSEGNAZIONE DEI TURNI AI TURNISTI
    // Ordine di assegnazione: Notte (3) -> Pomeriggio (2) -> Mattina (1)
    slotsToFill.sort((a, b) => (b === '3' ? 1 : -1)); 

    slotsToFill.forEach(code => {
      const candidates = nurses
        .filter(n => !assignedToday.has(n.id))
        .filter(n => {
          const history = roster.filter(s => s.nurseId === n.id);
          const lastShift = history.length > 0 ? history[history.length - 1].shiftCode : 'R';

          // --- BLOCCHI DI SICUREZZA E RIPOSO ---
          
          // Regola 11 ore: No Mattina (1) se ieri era Pomeriggio (2)
          if (lastShift === '2' && code === '1') return false;

          // Regola Recupero: No Notte (3) se ieri era Smonto (5) (Evita 3-5-3)
          if (lastShift === '5' && code === '3') return false;

          // Regola Notte: Se ieri era Notte (3), oggi può fare solo un'altra Notte (o Smonto già assegnato)
          if (lastShift === '3' && code !== '3') return false;

          // Max 2 Notti consecutive
          if (code === '3' && consecutiveNights[n.id] >= 2) return false;

          // Max 6 giorni di lavoro consecutivi
          if (consecutiveDays[n.id] >= 6) return false;

          // Esclusione ruoli fissi dai turni rotativi (se non assegnati sopra)
          if (n.roles.includes('Caposala') || n.roles.includes('PAO') || n.roles.includes('CDP')) {
            if (code === '3' || code === '2') return false;
          }
          
          return true;
        })
        .sort((a, b) => workload[a.id] - workload[b.id] || Math.random() - 0.5);

      const selected = candidates[0];
      if (selected) {
        assignShift(selected.id, code, dateKey, roster, assignedToday, workload, consecutiveDays, consecutiveNights);
      }
    });

    // 6. CHIUSURA GIORNATA (Tutti i restanti a Riposo)
    nurses.forEach(n => {
      if (!assignedToday.has(n.id)) {
        assignShift(n.id, 'R', dateKey, roster, assignedToday, workload, consecutiveDays, consecutiveNights);
      }
    });
  }

  return roster;
};

// --- HELPER FUNZIONE ASSEGNAZIONE ---
const assignShift = (
  nurseId: string, 
  code: ShiftCode, 
  date: string, 
  roster: Shift[], 
  assignedSet: Set<string>, 
  workload: Record<string, number>, 
  conDays: Record<string, number>,
  conNights: Record<string, number>,
  note?: string
) => {
  roster.push({ id: Math.random().toString(), date, shiftCode: code, nurseId, notes: note });
  assignedSet.add(nurseId);

  // Calcolo Workload (Pesi per bilanciamento)
  if (['1', '2', 'G'].includes(code)) workload[nurseId] += 2;
  if (code === '3') workload[nurseId] += 3;
  if (code === 'F') workload[nurseId] += 1.5;

  // Giorni consecutivi (reset su R, 5, F)
  if (['R', '5', 'F'].includes(code)) {
    conDays[nurseId] = 0;
  } else {
    conDays[nurseId]++;
  }

  // Notti consecutive
  if (code === '3') {
    conNights[nurseId]++;
  } else {
    conNights[nurseId] = 0;
  }
};