import type { ShiftCode } from '../types/model';

/**
 * Valida se un turno è legale basandosi sul turno precedente.
 * Regola: Devono esserci 11h di stacco (es. no 2 seguito da 1) 
 */
export const isValidSequence = (prevShift: ShiftCode, currentShift: ShiftCode): boolean => {
  // Se ieri era Pomeriggio (2), oggi non può essere Mattina (1)
  if (prevShift === '2' && currentShift === '1') {
    return false; // Violazione stacco 11h 
  }
  
  // Regola smonto notte: dopo la notte (3/4) serve lo smonto (5) 
  if ((prevShift === '3' || prevShift === '4') && currentShift !== '5') {
    return false;
  }

  return true;
};