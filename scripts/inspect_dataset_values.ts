import { fileProcessorService } from '../server/src/services/fileProcessor.js';

async function inspectData() {
  const files = fileProcessorService.getAllFiles();
  const file = files.find(f => f.name.includes('owssvr')) || files[0];
  const rows = fileProcessorService.ensureDatasetPopulated(file);
  console.log(`Loaded ${rows.length} rows`);
  const cols = Object.keys(rows[0] || {});
  console.log('Columns:', cols);

  // Check Policy#
  const hasPolicy = rows.filter(r => r['POLICY#'] && String(r['POLICY#']).trim() !== '').length;
  console.log('POLICY# non-empty:', hasPolicy, 'empty:', rows.length - hasPolicy);

  // Check Date Sold
  const hasDateSold = rows.filter(r => r['Date Sold'] && String(r['Date Sold']).trim() !== '').length;
  console.log('Date Sold non-empty:', hasDateSold, 'empty:', rows.length - hasDateSold);

  // Check Pymt / Payment Method / Type
  const hasPymt = rows.filter(r => r['Pymt'] && String(r['Pymt']).trim() !== '').length;
  console.log('Pymt non-empty:', hasPymt, 'empty:', rows.length - hasPymt);

  // Check Agent Sold
  const hasAgentSold = rows.filter(r => r['Agent Sold'] && String(r['Agent Sold']).trim() !== '').length;
  console.log('Agent Sold non-empty:', hasAgentSold, 'empty:', rows.length - hasAgentSold);

  // Check Sales Rep Name
  const hasSalesRep = rows.filter(r => r['Sales Rep Name'] && String(r['Sales Rep Name']).trim() !== '').length;
  console.log('Sales Rep Name non-empty:', hasSalesRep, 'empty:', rows.length - hasSalesRep);

  // Check MVR Ran
  const hasMvr = rows.filter(r => r['MVR Ran'] && String(r['MVR Ran']).trim() !== '').length;
  console.log('MVR Ran non-empty:', hasMvr, 'empty:', rows.length - hasMvr);

  // Check Shipper
  const hasShipper = rows.filter(r => r['SHIPPER'] && String(r['SHIPPER']).trim() !== '').length;
  console.log('SHIPPER non-empty:', hasShipper, 'empty:', rows.length - hasShipper);

  // Check States: Tennessee (TN), Indiana (IN), Alabama (AL), Florida (FL), Illinois (IL)
  const statesCount: Record<string, number> = {};
  rows.forEach(r => {
    const s = String(r['State'] || '').trim();
    statesCount[s] = (statesCount[s] || 0) + 1;
  });
  console.log('TN:', statesCount['TN'], 'IN:', statesCount['IN'], 'AL:', statesCount['AL'], 'FL:', statesCount['FL'], 'IL:', statesCount['IL'], 'TX:', statesCount['TX']);

  // Check states with exactly 1 record
  const statesWith1 = Object.entries(statesCount).filter(([k, v]) => v === 1 && k !== '');
  console.log('States with exactly 1 record:', statesWith1);

  // Check Insurance companies
  const insCounts: Record<string, number> = {};
  rows.forEach(r => {
    const ic = String(r['Ins Company'] || '').trim();
    insCounts[ic] = (insCounts[ic] || 0) + 1;
  });
  console.log('Ins companies top sample:');
  Object.entries(insCounts).filter(([k]) => /viking|dairyland|bristol|unique|stonegate|advantage|gainsco|assurance/i.test(k))
    .forEach(([k, v]) => console.log(`  ${k}: ${v}`));

  // Check Agent Quoted vs Agent Sold for Jose, Francisco, Marissa, Yvonne, JaimeH, Justin, Lauro
  const agentQuotedCounts: Record<string, number> = {};
  const agentSoldCounts: Record<string, number> = {};
  rows.forEach(r => {
    const aq = String(r['Agent Quoted'] || '').trim();
    agentQuotedCounts[aq] = (agentQuotedCounts[aq] || 0) + 1;
    const as = String(r['Agent Sold'] || '').trim();
    agentSoldCounts[as] = (agentSoldCounts[as] || 0) + 1;
  });
  ['Jose', 'Francisco', 'Marissa', 'Yvonne', 'JaimeH', 'Justin', 'Lauro'].forEach(name => {
    console.log(`Agent ${name} => Quoted: ${agentQuotedCounts[name]}, Sold: ${agentSoldCounts[name]}`);
  });

  // Sold by Jose, Francisco, Marissa: Wait, why did Claude say "sold by Jose: 5,663", "sold by Francisco: 7,461", "sold by Marissa: 976"?
  // Look at agentSoldCounts above! Is agentSoldCounts['Jose'] == 5663? Is agentSoldCounts['Francisco'] == 7461? Is agentSoldCounts['Marissa'] == 976?
  // Let's check!

  // Same name in Agent Quoted and Agent Sold
  const sameAgent = rows.filter(r => {
    const aq = String(r['Agent Quoted'] || '').trim();
    const as = String(r['Agent Sold'] || '').trim();
    return aq !== '' && as !== '' && aq.toLowerCase() === as.toLowerCase();
  }).length;
  console.log('Same name in Agent Quoted and Agent Sold:', sameAgent);

  // Min and max Down Pymt
  const downPymts = rows.map(r => parseFloat(String(r['Down Pymt'] || '').replace(/[^0-9.-]/g, ''))).filter(n => !isNaN(n));
  console.log('Down Pymt min:', Math.min(...downPymts), 'max:', Math.max(...downPymts));

  // Count premium >= 1500
  const premGte1500 = rows.filter(r => {
    const p = parseFloat(String(r['Premium Amt'] || '').replace(/[^0-9.-]/g, ''));
    return !isNaN(p) && p >= 1500;
  }).length;
  console.log('Premium Amt >= 1500 count:', premGte1500);
}

inspectData().catch(console.error);
