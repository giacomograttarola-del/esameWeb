import type { Shift, Nurse, ApiResponse } from '../types/model';

// Dati Mockati basati sull'elenco infermieri 
const MOCK_NURSES: Nurse[] = [
  { id: '1', fullName: 'Beltrami Valentina', roles: ['Caposala'], weeklyHours: 36 },
  { id: '2', fullName: 'Miola Valeria', roles: ['CDP'], weeklyHours: 36 },
  { id: '3', fullName: 'Lorenzi Katia', roles: ['PAO'], weeklyHours: 36 },
  { id: '4', fullName: 'Denicolò Matteo', roles: ['CHT'], weeklyHours: 36 },
  { id: '5', fullName: 'Sinisi Andrea', roles: ['CHT'], weeklyHours: 36 },
  { id: '6', fullName: 'Trotter Eleonora', roles: ['CHT'], weeklyHours: 36 },
  { id: '7', fullName: 'Moiola Luca', roles: ['Infermiere'], weeklyHours: 36 },
  { id: '8', fullName: 'Biaggi Tiziano Francesco', roles: ['CHT', 'BRC'], weeklyHours: 30 },
  { id: '9', fullName: 'Litterini Lucia', roles: ['BRC'], weeklyHours: 30 },
  { id: '10', fullName: 'Costandahe Mihaela', roles: ['BRC'], weeklyHours: 36 },
  { id: '11', fullName: 'Grattarola Giulia', roles: ['Infermiere'], weeklyHours: 36 },
  { id: '12', fullName: 'Samac Sara', roles: ['Infermiere'], weeklyHours: 36 },
  { id: '13', fullName: 'D’Amico Rossella', roles: ['CHT', 'BRC'], weeklyHours: 36 },
  { id: '14', fullName: 'Glavicic Ana', roles: ['CHT'], weeklyHours: 36 },
  { id: '15', fullName: 'Zito Eleonora', roles: ['Infermiere'], weeklyHours: 36 },
  { id: '16', fullName: 'Pasolli Viviana', roles: ['CHT'], weeklyHours: 36 }
];

// --- Metodo 1: Fetch per React Query (GET) ---
export const fetchNurses = async (): Promise<Nurse[]> => {
  // Simulazione ritardo rete
  await new Promise((resolve) => setTimeout(resolve, 800));
  return MOCK_NURSES;
};

// --- Metodo 2: Async/Await Nativo con Generics (POST) ---
export const createShift = async (
  newShift: Omit<Shift, 'id'>
): Promise<ApiResponse<Shift>> => {
  try {
    // Simulazione chiamata asincrona
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    // Validazione base mockata
    if (!newShift.nurseId) throw new Error("ID Infermiere mancante");

    const createdShift: Shift = {
      ...newShift,
      id: Math.random().toString(36).substr(2, 9),
    };

    return {
      data: createdShift,
      status: 201,
      message: 'Turno creato con successo',
      timestamp: new Date(),
    };
  } catch (error) {
    // Gestione errori proprietaria
    throw new Error(error instanceof Error ? error.message : "Errore sconosciuto");
  }
};