import { fileProcessorService } from '../server/src/services/fileProcessor.js';
import { analyticsEngine } from '../server/src/services/analyticsEngine.js';

async function testNumerics() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  const rows = fileProcessorService.ensureDatasetPopulated(file);

  // Min down payment
  const resMin = analyticsEngine.executeStructuredQuery(file.id, {
    operation: 'aggregate',
    metricColumn: 'Down Pymt',
    measure: 'min'
  });
  console.log('Down Pymt min via SQ:', resMin.primaryMetric?.value);

  // Max down payment
  const resMax = analyticsEngine.executeStructuredQuery(file.id, {
    operation: 'aggregate',
    metricColumn: 'Down Pymt',
    measure: 'max'
  });
  console.log('Down Pymt max via SQ:', resMax.primaryMetric?.value);

  // Total down + total premium
  let totalDown = 0;
  let totalPrem = 0;
  let diffSum = 0;
  let diffCount = 0;

  for (const r of rows) {
    const dStr = String(r['Down Pymt'] ?? '').replace(/[^0-9.-]/g, '');
    const pStr = String(r['Premium Amt'] ?? '').replace(/[^0-9.-]/g, '');
    const d = parseFloat(dStr);
    const p = parseFloat(pStr);
    if (!isNaN(d)) totalDown += d;
    if (!isNaN(p)) totalPrem += p;
    if (!isNaN(d) && !isNaN(p)) {
      diffSum += (p - d);
      diffCount++;
    }
  }

  console.log('Total Down:', totalDown.toFixed(2));
  console.log('Total Prem:', totalPrem.toFixed(2));
  console.log('Combined Total:', (totalDown + totalPrem).toFixed(2));
  console.log('Avg Diff per record:', (diffSum / diffCount).toFixed(2));

  // Count premium >= 1500
  const resGte = analyticsEngine.executeStructuredQuery(file.id, {
    operation: 'total_records',
    filters: [{ column: 'Premium Amt', operator: 'gte', value: 1500 }]
  });
  console.log('Premium Amt >= 1500 via SQ:', resGte.primaryMetric?.value);
}

testNumerics().catch(console.error);
