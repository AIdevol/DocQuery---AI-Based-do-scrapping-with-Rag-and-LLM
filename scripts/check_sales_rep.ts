import { fileProcessorService } from '../server/src/services/fileProcessor.js';

async function checkSalesRep() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  const rows = fileProcessorService.ensureDatasetPopulated(file);
  let exactlyEmpty = 0;
  let trimEmpty = 0;
  let naCount = 0;
  const valuesMap: Record<string, number> = {};

  for (const r of rows) {
    const val = r['Sales Rep Name'];
    if (val === '' || val === null || val === undefined) {
      exactlyEmpty++;
    } else if (String(val).trim() === '') {
      trimEmpty++;
    } else if (['n/a', 'na', 'none', 'null'].includes(String(val).trim().toLowerCase())) {
      naCount++;
    }
  }
  console.log(`Sales Rep Name => exactlyEmpty: ${exactlyEmpty}, trimEmpty: ${trimEmpty}, naCount: ${naCount}`);
  console.log(`Total empty: ${exactlyEmpty + trimEmpty + naCount}`);
}

checkSalesRep().catch(console.error);
