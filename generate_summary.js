import XLSX from 'xlsx';
const { readFile, utils } = XLSX;
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, 'data', 'data.xlsx');

try {
    const workbook = readFile(filePath);

    const getWeekNumber = (d) => {
        d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
        return `S${String(weekNo).padStart(2, '0')}`;
    };

    const result = {
        totalExams: 0,
        byCenter: [],
        byModality: {},
        byRadiologist: {},
        monthlyTrend: {},
        weeklyProduction: {},
    };

    // SOLO CONSIDERAR MULTIRIS
    const targetSheets = workbook.SheetNames.filter(name => name === 'MULTIRIS');

    targetSheets.forEach(center => {
        const sheet = workbook.Sheets[center];
        if (!sheet['!ref']) return;
        const data = utils.sheet_to_json(sheet);

        result.totalExams += data.length;
        result.byCenter.push({ name: center, count: data.length });

        data.forEach(row => {
            const mod = row.Modalidad || 'Unknown';
            result.byModality[mod] = (result.byModality[mod] || 0) + 1;

            // En MULTIRIS las columnas pueden variar, ajustamos para detectar el radiólogo correctamente
            const rad = row['Radiologo Validado'] || row['Radiologo Informado'] || row['Radiologo Asignado'] || row.Radiologo || 'Unassigned';
            result.byRadiologist[rad] = (result.byRadiologist[rad] || 0) + 1;

            const dateInput = row['Fecha Validación'] || row['Fecha Asignación'] || row['Fecha Examen'];
            let date;
            if (typeof dateInput === 'number') {
                date = new Date(Math.round((dateInput - 25569) * 86400 * 1000));
            } else if (dateInput) {
                date = new Date(dateInput);
            }

            if (date && !isNaN(date.getTime())) {
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                result.monthlyTrend[monthKey] = (result.monthlyTrend[monthKey] || 0) + 1;

                const weekKey = `${date.getFullYear()}-${getWeekNumber(date)}`;
                if (!result.weeklyProduction[weekKey]) result.weeklyProduction[weekKey] = {};
                result.weeklyProduction[weekKey][rad] = (result.weeklyProduction[weekKey][rad] || 0) + 1;
            }
        });
    });

    const weeksList = Object.keys(result.weeklyProduction).sort().slice(-12);
    const topRadiologists = Object.entries(result.byRadiologist)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(e => e[0]);

    result.weeklyChartData = weeksList.map(week => {
        const entry = { week };
        topRadiologists.forEach(rad => {
            entry[rad] = result.weeklyProduction[week][rad] || 0;
        });
        return entry;
    });
    result.topRadiologistNames = topRadiologists;

    result.byModalityExport = Object.entries(result.byModality)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

    result.monthlyTrendExport = Object.entries(result.monthlyTrend)
        .map(([month, count]) => ({ month, count }))
        .sort((a, b) => a.month.localeCompare(b.month));

    fs.writeFileSync(
        path.join(__dirname, 'src', 'data-summary.json'),
        JSON.stringify(result, null, 2)
    );

    console.log('Summary generated using ONLY MULTIRIS sheet.');
} catch (error) {
    console.error('Error generating summary:', error);
}
