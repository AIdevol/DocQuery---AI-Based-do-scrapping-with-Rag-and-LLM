import { fileProcessorService } from '../server/src/services/fileProcessor.js';

async function checkStates() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  const rows = fileProcessorService.ensureDatasetPopulated(file);
  const stateCounts: Record<string, number> = {};
  for (const r of rows) {
    const s = String(r['State'] ?? '');
    stateCounts[s] = (stateCounts[s] || 0) + 1;
  }
  console.log('States in dataset:', stateCounts);
}

checkStates().catch(console.error);
