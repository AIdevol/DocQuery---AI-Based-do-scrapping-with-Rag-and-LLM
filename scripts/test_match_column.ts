import { fileProcessorService } from '../server/src/services/fileProcessor.js';
import { semanticLayer } from '../server/src/services/semanticLayer.js';

async function testMatch() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  const qList = [
    "How many records have a policy number entered?",
    "How many records have a sale date entered?",
    "How many records have no sale date?",
    "How many records have a payment method entered?",
    "How many records have no payment method recorded?",
    "How many records have a payment type recorded?",
    "How many records have an agent listed in the Agent Sold field?",
    "How many records do not have an Agent Sold value?",
    "How many records have a sales rep name entered?",
    "How many records have a recorded MVR value?",
    "How many records have no MVR value recorded?",
  ];

  for (const q of qList) {
    const col = (semanticLayer as any).matchColumn(q, file);
    console.log(`Q: "${q}" => matched column: ${col?.columnName}`);
  }
}

testMatch().catch(console.error);
