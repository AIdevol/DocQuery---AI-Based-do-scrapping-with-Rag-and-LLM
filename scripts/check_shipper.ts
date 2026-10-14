import { fileProcessorService } from '../server/src/services/fileProcessor.js';

const files = fileProcessorService.getAllFiles();
const file = files.find(f => f.name.includes('owssvr')) || files[0];
const rows = fileProcessorService.ensureDatasetPopulated(file);
const counts: Record<string, number> = {};
for (const r of rows) {
  const s = String(r['SHIPPER'] ?? '');
  counts[s] = (counts[s] || 0) + 1;
}
console.log('Top SHIPPER values:', Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0, 5));
