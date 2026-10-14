import { fileProcessorService } from '../server/src/services/fileProcessor.js';
import { analyticsEngine } from '../server/src/services/analyticsEngine.js';

async function testCategory2() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  fileProcessorService.ensureDatasetPopulated(file);

  // 1. Sold = 'No'
  const res1 = analyticsEngine.executeStructuredQuery(file.id, {
    operation: 'total_records',
    filters: [{ column: 'Sold', operator: 'eq', value: 'No' }]
  });
  console.log("Sold = 'No':", res1.primaryMetric?.value); // Expected: 15,841

  // 2. Sold IN ['Issued', 'Quoted']
  const res2 = analyticsEngine.executeStructuredQuery(file.id, {
    operation: 'total_records',
    filters: [{ column: 'Sold', operator: 'in', value: ['Issued', 'Quoted'] }]
  });
  console.log("Sold IN ['Issued', 'Quoted']:", res2.primaryMetric?.value); // Expected: 24,242

  // 3. Sold != 'Issued'
  const res3 = analyticsEngine.executeStructuredQuery(file.id, {
    operation: 'total_records',
    filters: [{ column: 'Sold', operator: 'neq', value: 'Issued' }]
  });
  console.log("Sold != 'Issued':", res3.primaryMetric?.value); // Expected: 62,316

  // 4. Date Sold not_null AND Sold != 'Issued'
  const res4 = analyticsEngine.executeStructuredQuery(file.id, {
    operation: 'total_records',
    filters: [
      { column: 'Date Sold', operator: 'not_null', value: true },
      { column: 'Sold', operator: 'neq', value: 'Issued' }
    ]
  });
  console.log("Date Sold not_null AND Sold != 'Issued':", res4.primaryMetric?.value); // Expected: 41,572

  // 5. Ins Company != 'Progressive'
  const res5 = analyticsEngine.executeStructuredQuery(file.id, {
    operation: 'total_records',
    filters: [{ column: 'Ins Company', operator: 'neq', value: 'Progressive' }]
  });
  console.log("Ins Company != 'Progressive':", res5.primaryMetric?.value); // Expected: 60,636
}

testCategory2().catch(console.error);
