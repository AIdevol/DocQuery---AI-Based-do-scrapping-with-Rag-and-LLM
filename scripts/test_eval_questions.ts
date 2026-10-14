import { fileProcessorService } from '../server/src/services/fileProcessor.js';
import { semanticLayer } from '../server/src/services/semanticLayer.js';
import { analyticsEngine } from '../server/src/services/analyticsEngine.js';

async function main() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  if (!file) {
    console.error('No files loaded!');
    process.exit(1);
  }
  fileProcessorService.ensureDatasetPopulated(file);
  const rows = file.data || [];
  console.log(`Total rows in ${file.name}: ${rows.length}`);
  console.log(`Columns: ${Object.keys(rows[0] || {}).join(' | ')}`);

  // Let's test specific questions from page 1-6
  const questions = [
    // Page 1
    "How many records are included in this report?",
    "How many different states appear in the records?",
    "How many distinct insurance companies are listed?",
    "How many different dealers are represented?",
    "How many unique quoting agents are listed?",
    "How many distinct sales representatives are named?",
    "How many records have a policy number entered?",
    "How many records are missing a policy number?",
    "How many records have a sale date entered?",
    "How many records have no sale date?",
    "How many records have a payment method entered?",
    "How many records have no payment method recorded?",
    "How many records have a payment type recorded?",
    "How many records are missing the payment type?",
    "How many records have a shipper value recorded?",
    "How many records are missing the shipper value?",

    // Page 2
    "How many records have an agent listed in the Agent Sold field?",
    "How many records do not have an Agent Sold value?",
    "How many records have a sales rep name entered?",
    "How many records have a blank sales rep name?",
    "How many records have a recorded MVR value?",
    "How many records have no MVR value recorded?",
    "How many records have the status 'Issued' in the Sold column?",
    "How many records have the status 'No' in the Sold column?",
    "How many records have the status 'Quoted' in the Sold column?",
    "How many records are marked as Issued or Quoted?",
    "What percentage of all records are marked Issued?",
    "What percentage of all records are marked Quoted?",
    "How many records are not marked Issued?",
    "How many records have a sale date but are not marked Issued?",
    "How many records are from Tennessee?",

    // Page 3
    "How many records are from Illinois?",
    "How many records are from Florida?",
    "How many records are from Georgia?",
    "How many records are from Indiana?",
    "How many records are from Texas?",
    "How many records are from Arizona?",
    "How many records are from Ohio?",
    "How many records are from Alabama?",
    "How many records are from North Carolina?",
    "Which state has the highest number of records?",
    "Which states have exactly one record each?",
    "How many records are from Tennessee, Illinois, and Florida combined?",
    "What share of the records come from Tennessee?",
    "How many records list Progressive as the insurance company?",
    "How many records list Advantage as the insurance company?",

    // Page 4
    "How many records list Viking / Dairyland as the insurance company?",
    "How many records list Bristol West as the insurance company?",
    "How many records list Unique as the insurance company?",
    "How many records list Gainsco as the insurance company?",
    "How many records list Assurance America as the insurance company?",
    "How many records list Stonegate as the insurance company?",
    "Which insurance company appears most often?",
    "How many records are with an insurance company other than Progressive?",
    "What percentage of records list Progressive?",
    "How many records were quoted by Jose?",
    "How many records were quoted by Francisco?",
    "How many records were quoted by Marissa?",
    "How many records were quoted by Yvonne?",
    "How many records were quoted by JaimeH?",
    "How many records were quoted by Justin?",

    // Page 5
    "How many records were quoted by Lauro?",
    "Which quoting agent appears most often?",
    "How many records were quoted by Jose or Francisco?",
    "How many records were quoted by Marissa or Yvonne?",
    "How many records have the same name in Agent Quoted and Agent Sold?",
    "How many records were sold by Jose?",
    "How many records were sold by Francisco?",
    "How many records were sold by Marissa?",
    "What is the total down payment across all records?",
    "What is the average down payment?",
    "What is the lowest down payment recorded?",
    "What is the highest down payment recorded?",
    "How many records have a down payment above $300?",
    "How many records have a down payment below $200?",
    "What is the total premium amount across all records?",
    "What is the average premium amount?",

    // Page 6
    "What is the lowest premium amount recorded?",
    "What is the highest premium amount recorded?",
    "How many records have a premium amount above $2,000?",
    "How many records have a premium amount below $1,000?",
    "What is the combined total of down payments and premium amounts?",
    "What is the average premium-to-down-payment difference per record?",
    "How many records have a premium amount of at least $1,500?"
  ];

  for (const q of questions) {
    const sq = semanticLayer.parseQuestionToStructuredQuery(q, file);
    if (!sq) {
      console.log(`[PARSE FAIL] "${q}"`);
      continue;
    }
    const res = analyticsEngine.executeStructuredQuery(file.id, sq);
    console.log(`Q: "${q}" => Metric: ${res.primaryMetric?.value} (op: ${sq.operation}, dim: ${sq.dimension}, metric: ${sq.metricColumn}, filters: ${JSON.stringify(sq.filters)})`);
  }
}

main().catch(console.error);
