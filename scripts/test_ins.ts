import { fileProcessorService } from '../server/src/services/fileProcessor.js';
import { analyticsEngine } from '../server/src/services/analyticsEngine.js';

async function testIns() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  fileProcessorService.ensureDatasetPopulated(file);

  const carriers = [
    { name: 'Viking / Dairyland', expected: '2,207' },
    { name: 'Bristol West', expected: '3,857' },
    { name: 'Unique', expected: '2,120' },
    { name: 'Stonegate', expected: '260' },
    { name: 'Advantage', expected: '1,658' },
  ];

  for (const c of carriers) {
    const res = analyticsEngine.executeStructuredQuery(file.id, {
      operation: 'total_records',
      filters: [{ column: 'Ins Company', operator: 'eq', value: c.name }]
    });
    console.log(`${c.name}: ${res.primaryMetric?.value} (expected ${c.expected})`);
  }
}

testIns().catch(console.error);
