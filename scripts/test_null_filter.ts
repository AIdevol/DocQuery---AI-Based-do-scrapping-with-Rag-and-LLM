import { fileProcessorService } from '../server/src/services/fileProcessor.js';
import { analyticsEngine } from '../server/src/services/analyticsEngine.js';

async function testFilter() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  fileProcessorService.ensureDatasetPopulated(file);

  const res1 = analyticsEngine.executeStructuredQuery(file.id, {
    operation: 'total_records',
    filters: [{ column: 'POLICY#', operator: 'not_null', value: true }]
  });
  console.log('POLICY# not_null result:', res1.primaryMetric?.value, 'formula:', res1.calculationFormula);

  const res2 = analyticsEngine.executeStructuredQuery(file.id, {
    operation: 'total_records',
    filters: [{ column: 'POLICY#', operator: 'is_null', value: true }]
  });
  console.log('POLICY# is_null result:', res2.primaryMetric?.value, 'formula:', res2.calculationFormula);
}

testFilter().catch(console.error);
