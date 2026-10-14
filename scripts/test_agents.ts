import { fileProcessorService } from '../server/src/services/fileProcessor.js';
import { analyticsEngine } from '../server/src/services/analyticsEngine.js';

async function testAgents() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  fileProcessorService.ensureDatasetPopulated(file);

  const tests = [
    { q: "quoted by Jose", col: "Agent Quoted", op: "eq", val: "Jose", exp: "7,988" },
    { q: "quoted by Francisco", col: "Agent Quoted", op: "eq", val: "Francisco", exp: "10,166" },
    { q: "quoted by Marissa", col: "Agent Quoted", op: "eq", val: "Marissa", exp: "1,492" },
    { q: "quoted by Yvonne", col: "Agent Quoted", op: "eq", val: "Yvonne", exp: "4,460" },
    { q: "quoted by JaimeH", col: "Agent Quoted", op: "eq", val: "JaimeH", exp: "167" },
    { q: "quoted by Justin", col: "Agent Quoted", op: "eq", val: "Justin", exp: "4,996" },
    { q: "quoted by Lauro", col: "Agent Quoted", op: "eq", val: "Lauro", exp: "4" },
    { q: "quoted by Jose or Francisco", col: "Agent Quoted", op: "in", val: ["Jose", "Francisco"], exp: "18,154" },
    { q: "quoted by Marissa or Yvonne", col: "Agent Quoted", op: "in", val: ["Marissa", "Yvonne"], exp: "5,952" },
    { q: "same name in Agent Quoted and Agent Sold", col: "Agent Quoted", op: "col_eq", val: "Agent Sold", exp: "59,446" },
    { q: "sold by Jose", col: "Agent Sold", op: "eq", val: "Jose", exp: "5,663" },
    { q: "sold by Francisco", col: "Agent Sold", op: "eq", val: "Francisco", exp: "7,461" },
    { q: "sold by Marissa", col: "Agent Sold", op: "eq", val: "Marissa", exp: "976" },
  ];

  for (const t of tests) {
    const res = analyticsEngine.executeStructuredQuery(file.id, {
      operation: 'total_records',
      filters: [{ column: t.col, operator: t.op as any, value: t.val }]
    });
    console.log(`${t.q}: ${res.primaryMetric?.value} (expected ${t.exp})`);
  }
}

testAgents().catch(console.error);
