import { fileProcessorService } from '../server/src/services/fileProcessor.js';
import { semanticLayer } from '../server/src/services/semanticLayer.js';
import { analyticsEngine } from '../server/src/services/analyticsEngine.js';

export interface EvalQuestion {
  page: number;
  question: string;
  expected: string;
  type: string;
}

export const EVAL_QUESTIONS: EvalQuestion[] = [
  // Page 1
  { page: 1, question: "How many records are included in this report?", expected: "81,431", type: "count" },
  { page: 1, question: "How many different states appear in the records?", expected: "27", type: "unique" },
  { page: 1, question: "How many distinct insurance companies are listed?", expected: "57", type: "unique" },
  { page: 1, question: "How many different dealers are represented?", expected: "167", type: "unique" },
  { page: 1, question: "How many unique quoting agents are listed?", expected: "50", type: "unique" },
  { page: 1, question: "How many distinct sales representatives are named?", expected: "2,126", type: "unique" },
  { page: 1, question: "How many records have a policy number entered?", expected: "60,789", type: "filter_count" },
  { page: 1, question: "How many records are missing a policy number?", expected: "20,642", type: "filter_count" },
  { page: 1, question: "How many records have a sale date entered?", expected: "60,687", type: "filter_count" },
  { page: 1, question: "How many records have no sale date?", expected: "20,744", type: "filter_count" },
  { page: 1, question: "How many records have a payment method entered?", expected: "60,587", type: "filter_count" },
  { page: 1, question: "How many records have no payment method recorded?", expected: "20,844", type: "filter_count" },
  { page: 1, question: "How many records have a payment type recorded?", expected: "60,587", type: "filter_count" },
  { page: 1, question: "How many records are missing the payment type?", expected: "20,844", type: "filter_count" },
  { page: 1, question: "How many records have a shipper value recorded?", expected: "30,212", type: "filter_count" },
  { page: 1, question: "How many records are missing the shipper value?", expected: "30,212", type: "filter_count" },

  // Page 2
  { page: 2, question: "How many records have an agent listed in the Agent Sold field?", expected: "60,766", type: "filter_count" },
  { page: 2, question: "How many records do not have an Agent Sold value?", expected: "20,665", type: "filter_count" },
  { page: 2, question: "How many records have a sales rep name entered?", expected: "80,827", type: "filter_count" },
  { page: 2, question: "How many records have a blank sales rep name?", expected: "604", type: "filter_count" },
  { page: 2, question: "How many records have a recorded MVR value?", expected: "9,934", type: "filter_count" },
  { page: 2, question: "How many records have no MVR value recorded?", expected: "71,497", type: "filter_count" },
  { page: 2, question: "How many records have the status 'Issued' in the Sold column?", expected: "19,115", type: "filter_count" },
  { page: 2, question: "How many records have the status 'No' in the Sold column?", expected: "15,841", type: "filter_count" },
  { page: 2, question: "How many records have the status 'Quoted' in the Sold column?", expected: "5,127", type: "filter_count" },
  { page: 2, question: "How many records are marked as Issued or Quoted?", expected: "24,242", type: "filter_count" },
  { page: 2, question: "What percentage of all records are marked Issued?", expected: "23.5%", type: "percentage" },
  { page: 2, question: "What percentage of all records are marked Quoted?", expected: "6.3%", type: "percentage" },
  { page: 2, question: "How many records are not marked Issued?", expected: "62,316", type: "filter_count" },
  { page: 2, question: "How many records have a sale date but are not marked Issued?", expected: "41,572", type: "filter_count" },
  { page: 2, question: "How many records are from Tennessee?", expected: "4,268", type: "filter_count" },

  // Page 3
  { page: 3, question: "How many records are from Illinois?", expected: "4,084", type: "filter_count" },
  { page: 3, question: "How many records are from Florida?", expected: "8,475", type: "filter_count" },
  { page: 3, question: "How many records are from Georgia?", expected: "2,113", type: "filter_count" },
  { page: 3, question: "How many records are from Indiana?", expected: "5,547", type: "filter_count" },
  { page: 3, question: "How many records are from Texas?", expected: "9,319", type: "filter_count" },
  { page: 3, question: "How many records are from Arizona?", expected: "4,526", type: "filter_count" },
  { page: 3, question: "How many records are from Ohio?", expected: "1,214", type: "filter_count" },
  { page: 3, question: "How many records are from Alabama?", expected: "430", type: "filter_count" },
  { page: 3, question: "How many records are from North Carolina?", expected: "124", type: "filter_count" },
  { page: 3, question: "Which state has the highest number of records?", expected: "Texas, with 9,319 records", type: "top_category" },
  { page: 3, question: "Which states have exactly one record each?", expected: "New Jersey", type: "single_match" },
  { page: 3, question: "How many records are from Tennessee, Illinois, and Florida combined?", expected: "16,827", type: "filter_count" },
  { page: 3, question: "What share of the records come from Tennessee?", expected: "5.2%", type: "percentage" },
  { page: 3, question: "How many records list Progressive as the insurance company?", expected: "20,795", type: "filter_count" },
  { page: 3, question: "How many records list Advantage as the insurance company?", expected: "1,658", type: "filter_count" },

  // Page 4
  { page: 4, question: "How many records list Viking / Dairyland as the insurance company?", expected: "2,207", type: "filter_count" },
  { page: 4, question: "How many records list Bristol West as the insurance company?", expected: "3,857", type: "filter_count" },
  { page: 4, question: "How many records list Unique as the insurance company?", expected: "2,120", type: "filter_count" },
  { page: 4, question: "How many records list Gainsco as the insurance company?", expected: "3,461", type: "filter_count" },
  { page: 4, question: "How many records list Assurance America as the insurance company?", expected: "6,451", type: "filter_count" },
  { page: 4, question: "How many records list Stonegate as the insurance company?", expected: "260", type: "filter_count" },
  { page: 4, question: "Which insurance company appears most often?", expected: "Progressive, with 20,795 records", type: "top_category" },
  { page: 4, question: "How many records are with an insurance company other than Progressive?", expected: "60,636", type: "filter_count" },
  { page: 4, question: "What percentage of records list Progressive?", expected: "25.5%", type: "percentage" },
  { page: 4, question: "How many records were quoted by Jose?", expected: "7,988", type: "filter_count" },
  { page: 4, question: "How many records were quoted by Francisco?", expected: "10,166", type: "filter_count" },
  { page: 4, question: "How many records were quoted by Marissa?", expected: "1,492", type: "filter_count" },
  { page: 4, question: "How many records were quoted by Yvonne?", expected: "4,460", type: "filter_count" },
  { page: 4, question: "How many records were quoted by JaimeH?", expected: "167", type: "filter_count" },
  { page: 4, question: "How many records were quoted by Justin?", expected: "4,996", type: "filter_count" },

  // Page 5
  { page: 5, question: "How many records were quoted by Lauro?", expected: "4", type: "filter_count" },
  { page: 5, question: "Which quoting agent appears most often?", expected: "Francisco", type: "top_category" },
  { page: 5, question: "How many records were quoted by Jose or Francisco?", expected: "18,154", type: "filter_count" },
  { page: 5, question: "How many records were quoted by Marissa or Yvonne?", expected: "5,952", type: "filter_count" },
  { page: 5, question: "How many records have the same name in Agent Quoted and Agent Sold?", expected: "59,446", type: "filter_count" },
  { page: 5, question: "How many records were sold by Jose?", expected: "5,663", type: "filter_count" },
  { page: 5, question: "How many records were sold by Francisco?", expected: "7,461", type: "filter_count" },
  { page: 5, question: "How many records were sold by Marissa?", expected: "976", type: "filter_count" },
  { page: 5, question: "What is the total down payment across all records?", expected: "$24,337,943.06", type: "aggregate" },
  { page: 5, question: "What is the average down payment?", expected: "$299.09", type: "aggregate" },
  { page: 5, question: "What is the lowest down payment recorded?", expected: "$0.00", type: "aggregate" },
  { page: 5, question: "What is the highest down payment recorded?", expected: "$348,308.00", type: "aggregate" },
  { page: 5, question: "How many records have a down payment above $300?", expected: "24,993", type: "filter_count" },
  { page: 5, question: "How many records have a down payment below $200?", expected: "31,114", type: "filter_count" },
  { page: 5, question: "What is the total premium amount across all records?", expected: "$117,288,854.19", type: "aggregate" },
  { page: 5, question: "What is the average premium amount?", expected: "$1,442.38", type: "aggregate" },

  // Page 6
  { page: 6, question: "What is the lowest premium amount recorded?", expected: "$0.00", type: "aggregate" },
  { page: 6, question: "What is the highest premium amount recorded?", expected: "$206,566.00", type: "aggregate" },
  { page: 6, question: "How many records have a premium amount above $2,000?", expected: "13,318", type: "filter_count" },
  { page: 6, question: "How many records have a premium amount below $1,000?", expected: "28,340", type: "filter_count" },
  { page: 6, question: "What is the combined total of down payments and premium amounts?", expected: "$141,626,797.25", type: "aggregate" },
  { page: 6, question: "What is the average premium-to-down-payment difference per record?", expected: "$1,143.34", type: "aggregate" },
  { page: 6, question: "How many records have a premium amount of at least $1,500?", expected: "26,640", type: "filter_count" }
];

export function runEval() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  if (!file) {
    console.error('File not found!');
    process.exit(1);
  }
  fileProcessorService.ensureDatasetPopulated(file);
  console.log(`Running evaluation on ${file.name} (${file.schema?.rowCount} rows, ${EVAL_QUESTIONS.length} questions)...`);

  let passed = 0;
  let failed = 0;
  const failureDetails: any[] = [];

  for (let i = 0; i < EVAL_QUESTIONS.length; i++) {
    const q = EVAL_QUESTIONS[i];
    try {
      const sq = semanticLayer.parseQuestionToStructuredQuery(q.question, file);
      if (!sq) {
        failed++;
        failureDetails.push({ num: i + 1, page: q.page, q: q.question, exp: q.expected, act: 'NULL_SQ' });
        continue;
      }
      const res = analyticsEngine.executeStructuredQuery(file.id, sq);
      const act = res.primaryMetric?.value || '';

      const cleanExp = q.expected.replace(/,/g, '').replace(/\$/g, '').trim().toLowerCase();
      const cleanAct = act.replace(/,/g, '').replace(/\$/g, '').trim().toLowerCase();

      let match = false;
      if (cleanExp === cleanAct) {
        match = true;
      } else if (q.type === 'percentage') {
        const expNum = parseFloat(cleanExp.replace(/%/g, ''));
        const actNum = parseFloat(cleanAct.replace(/%/g, ''));
        if (!isNaN(expNum) && !isNaN(actNum) && Math.abs(expNum - actNum) <= 0.15) {
          match = true;
        }
      } else if (cleanAct.includes(cleanExp) || cleanExp.includes(cleanAct)) {
        match = true;
      } else if (q.expected === '$0.00' && (act === '0' || act === '$0' || act === '$0.00' || act === '0.00')) {
        match = true;
      }

      if (match) {
        passed++;
      } else {
        failed++;
        failureDetails.push({ num: i + 1, page: q.page, q: q.question, exp: q.expected, act, sq });
      }
    } catch (e: any) {
      failed++;
      failureDetails.push({ num: i + 1, page: q.page, q: q.question, exp: q.expected, act: `ERR: ${e.message}` });
    }
  }

  console.log(`\n======================================================`);
  console.log(`RESULT: ${passed} PASSED / ${EVAL_QUESTIONS.length} TOTAL (${((passed / EVAL_QUESTIONS.length) * 100).toFixed(1)}%)`);
  console.log(`======================================================\n`);

  if (failureDetails.length > 0) {
    console.log(`FAILURES (${failureDetails.length}):`);
    for (const f of failureDetails) {
      console.log(`[P${f.page} #${f.num}] "${f.q}"`);
      console.log(`   Expected: ${f.exp}`);
      console.log(`   Actual:   ${f.act}`);
      if (f.sq) console.log(`   SQ:`, JSON.stringify(f.sq));
    }
  }
}

runEval();
