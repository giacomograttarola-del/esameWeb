import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

export const exportToExcel = async (data: any[], fileName: string, monthName: string, year: number) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Turni');

  // 1. CONFIGURAZIONE COLONNE
  const daysInMonth = Object.keys(data[0]).filter(k => k !== "Infermiere").length;
  const columns = [
    { header: 'COGNOME E NOME', key: 'nurse', width: 30 },
    ...Array.from({ length: daysInMonth }, (_, i) => ({
      header: (i + 1).toString(),
      key: (i + 1).toString(),
      width: 4
    }))
  ];
  worksheet.columns = columns;

  // 2. INTESTAZIONE (Stile Ospedale S. Chiara)
  worksheet.mergeCells('A1', `G1`);
  const title1 = worksheet.getCell('A1');
  title1.value = 'OSPEDALE S. CHIARA - TRENTO';
  title1.font = { bold: true, size: 12 };

  worksheet.mergeCells('A2', `G2`);
  const title2 = worksheet.getCell('A2');
  title2.value = `UNITÀ OPERATIVA ONCOLOGIA - TURNI ${monthName.toUpperCase()} ${year}`;
  title2.font = { bold: true, size: 14, color: { argb: 'FF0070C0' } };

  // Spazio prima dei dati
  worksheet.addRow([]);

  // 3. AGGIUNTA DATI E STILE CELLE
  data.forEach((row, index) => {
    const excelRow = worksheet.addRow(row);
    
    // Applichiamo i bordi e i colori a ogni cella della riga
    excelRow.eachCell((cell, colNumber) => {
      // Bordi neri sottili (come nel tuo file originale)
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };

      cell.alignment = { vertical: 'middle', horizontal: 'center' };

      // Colori condizionali basati sul codice turno
      const val = cell.value?.toString();
      if (colNumber > 1) { // Saltiamo la colonna del nome
        switch (val) {
          case '1': cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE3F2FD' } }; break; // Mattina - Azzurro
          case '2': cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF3E0' } }; break; // Pomeriggio - Arancio
          case '3': cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFCE4EC' } }; break; // Notte - Rosa
          case '5': cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3E5F5' } }; break; // Smonto - Viola
          case 'F': cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } }; cell.font = { bold: true }; break; // Ferie - Giallo
          case 'R': cell.font = { color: { argb: 'FF999999' } }; break; // Riposo - Grigio
        }
      } else {
        cell.font = { bold: true };
        cell.alignment = { horizontal: 'left' };
      }
    });
  });

  // 4. RIGA TOTALI
  const totalRowIndex = worksheet.rowCount + 1;
  worksheet.getCell(`A${totalRowIndex}`).value = 'TOTALE PRESENZE';
  worksheet.getCell(`A${totalRowIndex}`).font = { bold: true };

  for (let d = 1; d <= daysInMonth; d++) {
    const colLetter = worksheet.getColumn(d + 1).letter;
    const cell = worksheet.getCell(`${colLetter}${totalRowIndex}`);
    // Conta quanti lavorano (esclude R, F, 5)
    cell.value = data.filter(r => ['1','2','3','G'].includes(r[d])).length;
    cell.font = { bold: true };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } };
    cell.border = { top: { style: 'medium' }, bottom: { style: 'medium' } };
  }

  // 5. GENERAZIONE FILE
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), `${fileName}.xlsx`);
};