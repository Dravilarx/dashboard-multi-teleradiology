import XLSX from 'xlsx';
const { readFile, utils } = XLSX;
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, 'data', 'data.xlsx');
try {
    const workbook = readFile(filePath);
    console.log('--- EXCEL STRUCTURE ---');
    console.log('Sheets found:', workbook.SheetNames);

    workbook.SheetNames.forEach(sheetName => {
        const sheet = workbook.Sheets[sheetName];
        // Get headers only
        if (!sheet['!ref']) return;
        const range = utils.decode_range(sheet['!ref']);
        const headers = [];
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const address = utils.encode_col(C) + '1';
            if (sheet[address]) headers.push(sheet[address].v);
        }
        console.log(`\nSheet: ${sheetName}`);
        console.log(`Columns: ${headers.join(', ')}`);

        // Get row count
        const rowCount = range.e.r - range.s.r;
        console.log(`Estimated Rows: ${rowCount}`);
    });
} catch (error) {
    console.error('Error reading Excel:', error);
}
