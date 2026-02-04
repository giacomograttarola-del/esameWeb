// Union Types per i codici turno basati sulla legenda 
export type ShiftCode = '1' | '2' | '3' | '4' | '5' | 'R' | 'G' | 'F' | 'A';

// Alias per i ruoli infermieristici 
export type NurseRole = 'Caposala' | 'CDP' | 'PAO' | 'CHT' | 'BRC' | 'Infermiere';

export interface Nurse {
  id: string;
  fullName: string;
  roles: NurseRole[];
  weeklyHours: 30 | 36;
}
// Interfaccia per il Turno
export interface Shift {
  id: string;
  date: string; // ISO String
  shiftCode: ShiftCode;
  nurseId: string;
  notes?: string;
}

// Utilizzo di Generics per le risposte API
export interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
  timestamp: Date;
}