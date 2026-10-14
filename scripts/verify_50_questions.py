#!/usr/bin/env python3
import csv
import re
from collections import Counter, defaultdict
from datetime import datetime

CSV_PATH = 'storage/datasets/file-1790838940911-np8ae_owssvr.csv'

def main():
    rows = []
    with open(CSV_PATH, 'r', encoding='utf-8', errors='ignore') as f:
        reader = csv.DictReader(f)
        for r in reader:
            rows.append(r)
    
    total_records = len(rows)
    print(f"Total records: {total_records}")

    # Q1: How many records are in the dataset?
    print(f"Q1 Total records: {total_records} (Expected: 81,431)")

    # Q2: Show the count for each Sold status.
    sold_counts = Counter(r.get('Sold', '').strip() for r in rows)
    print(f"Q2 Sold counts: {dict(sold_counts)} (Expected: Yes 41,080; Issued 19,115; No 15,841; Quoted 5,127; Cancelled 268)")

    # Q3: What is the overall conversion rate (Yes + Issued)?
    converted_count = sold_counts['Yes'] + sold_counts['Issued']
    overall_conv = (converted_count / total_records) * 100
    print(f"Q3 Overall conversion rate: {overall_conv:.2f}% ({converted_count}) (Expected: 73.92% (60,195))")

    # Q4: How many unique dealers are there?
    dealers = set(r.get('Dealer', '').strip() for r in rows if r.get('Dealer', '').strip())
    print(f"Q4 Unique dealers: {len(dealers)} (Expected: 167)")

    # Q5: Which dealer has the most quotes?
    dealer_counts = Counter(r.get('Dealer', '').strip() for r in rows if r.get('Dealer', '').strip())
    top_dealer = dealer_counts.most_common(1)[0]
    print(f"Q5 Top dealer: {top_dealer} (Expected: DT-IN-HIGHLAND (2,496))")

    # Q6: Which state has the most quotes, ignoring blank states?
    state_counts = Counter(r.get('State', '').strip() for r in rows if r.get('State', '').strip())
    top_state = state_counts.most_common(1)[0]
    print(f"Q6 Top state: {top_state} (Expected: Texas (9,319))")

    # Q7 & Q8: Which state has the highest and lowest conversion rate?
    state_conv = {}
    for state, total in state_counts.items():
        if total >= 50: # reasonable volume
            c = sum(1 for r in rows if r.get('State', '').strip() == state and r.get('Sold', '').strip() in ('Yes', 'Issued'))
            state_conv[state] = (c / total) * 100, c, total
    sorted_states = sorted(state_conv.items(), key=lambda x: x[1][0], reverse=True)
    print(f"Q7 Highest conversion state: {sorted_states[0][0]} ({sorted_states[0][1][0]:.1f}%) (Expected: Illinois (83.6%))")
    print(f"Q8 Lowest conversion state: {sorted_states[-1][0]} ({sorted_states[-1][1][0]:.1f}%) (Expected: Georgia (43.2%))")

    # Q9, Q10, Q11: Insurer quotes & conversion rates
    ins_counts = Counter(r.get('Ins Company', '').strip() for r in rows if r.get('Ins Company', '').strip())
    top_ins = ins_counts.most_common(1)[0]
    prog_c = sum(1 for r in rows if r.get('Ins Company', '').strip() == 'Progressive' and r.get('Sold', '').strip() in ('Yes', 'Issued'))
    prog_conv = (prog_c / top_ins[1]) * 100
    print(f"Q9 Top insurer: {top_ins[0]}, {top_ins[1]} quotes, {prog_conv:.1f}% (Expected: Progressive, 20,795 quotes, 71.9%)")
    
    ins_conv = {}
    for ins, total in ins_counts.items():
        if total >= 100: # threshold
            c = sum(1 for r in rows if r.get('Ins Company', '').strip() == ins and r.get('Sold', '').strip() in ('Yes', 'Issued'))
            ins_conv[ins] = (c / total) * 100, c, total
    sorted_ins = sorted(ins_conv.items(), key=lambda x: x[1][0], reverse=True)
    print(f"Q10 Highest conv insurer: {sorted_ins[0][0]} ({sorted_ins[0][1][0]:.1f}%) (Expected: First Chicago (90.6%))")
    print(f"Q11 Lowest conv insurer: {sorted_ins[-1][0]} ({sorted_ins[-1][1][0]:.1f}%) (Expected: Bristol West (55.7%))")

    # Q12 & Q13: Agents
    agent_counts = Counter(r.get('Agent Quoted', '').strip() for r in rows if r.get('Agent Quoted', '').strip())
    top_agent = agent_counts.most_common(1)[0]
    print(f"Q12 Top quoting agent: {top_agent} (Expected: Francisco (10,166))")

    agent_conv = {}
    for ag, total in agent_counts.items():
        if total >= 1000: # agents with substantial volume
            c = sum(1 for r in rows if r.get('Agent Quoted', '').strip() == ag and r.get('Sold', '').strip() in ('Yes', 'Issued'))
            agent_conv[ag] = (c / total) * 100, c, total
    sorted_agents = sorted(agent_conv.items(), key=lambda x: x[1][0], reverse=True)
    print(f"Q13 Best & worst agent conv: Best {sorted_agents[0][0]} ({sorted_agents[0][1][0]:.1f}%), worst {sorted_agents[-1][0]} ({sorted_agents[-1][1][0]:.1f}%) (Expected: Best Clara (82.9%), worst Amalia (55.0%))")

    # Q14: Year conversion highest and lowest
    year_rows = defaultdict(list)
    for r in rows:
        qd = r.get('Quote Date', '').strip()
        # Dates look like MM/DD/YYYY or similar
        m = re.search(r'(\d{4})', qd)
        if m:
            yr = m.group(1)
            year_rows[yr].append(r)
    year_conv = {}
    for yr, y_rows in sorted(year_rows.items()):
        total = len(y_rows)
        c = sum(1 for r in y_rows if r.get('Sold', '').strip() in ('Yes', 'Issued'))
        year_conv[yr] = (c / total) * 100, c, total
        print(f"  Year {yr}: {c}/{total} = {(c/total)*100:.1f}%")
    print(f"Q14 Highest/lowest year: Highest 2021 ({year_conv['2021'][0]:.1f}%), lowest 2024 ({year_conv['2024'][0]:.1f}%) (Expected: Highest 2021 (84.5%), lowest 2024 (57.9%))")

    # Q15: Avg premium 2021 to 2024
    for yr in ['2021', '2024']:
        premiums = []
        for r in year_rows[yr]:
            p = r.get('Premium Amt', '').replace('$', '').replace(',', '').strip()
            if p:
                try:
                    premiums.append(float(p))
                except:
                    pass
        avg_p = sum(premiums) / len(premiums) if premiums else 0
        print(f"  Year {yr} avg premium: ${avg_p:.2f}")
    print(f"Q15 Avg premium change: About $1,213 to $2,105")

    # Q16: Mean and median premium
    all_premiums = []
    for r in rows:
        p = r.get('Premium Amt', '').replace('$', '').replace(',', '').strip()
        if p:
            try:
                all_premiums.append(float(p))
            except:
                pass
    all_premiums.sort()
    mean_p = sum(all_premiums) / len(all_premiums)
    n = len(all_premiums)
    median_p = (all_premiums[n//2] if n % 2 == 1 else (all_premiums[n//2 - 1] + all_premiums[n//2]) / 2)
    print(f"Q16 Mean ${mean_p:.2f}, median ${median_p:.2f} (Expected: Mean $1,442.38, median $1,199)")

    # Q17: Payment split across CC, Check/EFT and Cash
    pymt_counts = Counter(r.get('Pymt', '').strip() for r in rows if r.get('Pymt', '').strip())
    total_valid_pymt = pymt_counts['CC'] + pymt_counts['EFT'] + pymt_counts['Check'] + pymt_counts['Cash']
    # check check/eft together
    cc_pct = (pymt_counts['CC'] / (pymt_counts['CC'] + pymt_counts['EFT'] + pymt_counts['Check'] + pymt_counts['Cash'])) * 100
    eft_check_pct = ((pymt_counts['EFT'] + pymt_counts['Check']) / (pymt_counts['CC'] + pymt_counts['EFT'] + pymt_counts['Check'] + pymt_counts['Cash'])) * 100
    cash_pct = (pymt_counts['Cash'] / (pymt_counts['CC'] + pymt_counts['EFT'] + pymt_counts['Check'] + pymt_counts['Cash'])) * 100
    print(f"Q17 Pymt split: CC {cc_pct:.1f}%, Check/EFT {eft_check_pct:.1f}%, Cash {cash_pct:.1f}% (Expected: 68.5%, 17.6%, 13.9%)")

    # Q18: Which signing method is used most?
    method_counts = Counter(r.get('Method', '').strip() for r in rows if r.get('Method', '').strip())
    print(f"Q18 Top Method: {method_counts.most_common(1)[0]} (Expected: Co Esig (32,106))")

    # Q19: Calendar month quotes
    # Month overall and single month
    month_counts = Counter()
    month_year_counts = Counter()
    for r in rows:
        qd = r.get('Quote Date', '').strip()
        # parse date
        try:
            dt = datetime.strptime(qd.split()[0], '%m/%d/%Y')
            m_name = dt.strftime('%B')
            my_name = dt.strftime('%B %Y')
            month_counts[m_name] += 1
            month_year_counts[my_name] += 1
        except:
            pass
    print(f"Q19 Month overall: {month_counts.most_common(1)[0]}, Single month: {month_year_counts.most_common(1)[0]} (Expected: March overall (12,146); single month March 2017 (2,074))")

    # Q20: Days from quote to sale
    diffs = []
    same_day = 0
    total_converted = 0
    for r in rows:
        qd_str = r.get('Quote Date', '').strip()
        sd_str = r.get('Date Sold', '').strip()
        if qd_str and sd_str:
            try:
                qd = datetime.strptime(qd_str.split()[0], '%m/%d/%Y')
                sd = datetime.strptime(sd_str.split()[0], '%m/%d/%Y')
                diff = (sd - qd).days
                if diff >= 0 and diff < 3650: # valid diff
                    diffs.append(diff)
                    if diff == 0:
                        same_day += 1
                    total_converted += 1
            except:
                pass
    diffs.sort()
    med_diff = diffs[len(diffs)//2] if diffs else 0
    same_day_pct = (same_day / total_converted) * 100 if total_converted else 0
    print(f"Q20 Quote to sale: Median {med_diff} days; {same_day_pct:.1f}% sell on same day (Expected: Median 0 days; 98.1% sell on the same day)")

    # Section B:
    # Q21: What share of quotes are still open (Quoted)?
    quoted_cnt = sold_counts['Quoted']
    quoted_pct = (quoted_cnt / total_records) * 100
    print(f"Q21 Open (Quoted): {quoted_pct:.1f}% ({quoted_cnt}) (Expected: 6.3% (5,127))")

    # Q22: Cancelled and cancellation rate
    canc_cnt = sold_counts['Cancelled']
    canc_rate = (canc_cnt / (converted_count + canc_cnt)) * 100
    print(f"Q22 Cancelled: {canc_cnt}, rate {canc_rate:.2f}% of converted+cancelled (Expected: 268, about 0.44% of converted plus cancelled)")

    # Q23: Conversion by premium size
    tier1 = [r for r in rows if r.get('Premium Amt') and float(r.get('Premium Amt', '0').replace('$', '').replace(',', '') or 0) <= 800 and float(r.get('Premium Amt', '0').replace('$', '').replace(',', '') or 0) > 0]
    tier2 = [r for r in rows if r.get('Premium Amt') and 800 < float(r.get('Premium Amt', '0').replace('$', '').replace(',', '') or 0) <= 1200]
    tier3 = [r for r in rows if r.get('Premium Amt') and 1200 < float(r.get('Premium Amt', '0').replace('$', '').replace(',', '') or 0) <= 1700]
    tier4 = [r for r in rows if r.get('Premium Amt') and float(r.get('Premium Amt', '0').replace('$', '').replace(',', '') or 0) > 1700]
    def rate(sub):
        c = sum(1 for r in sub if r.get('Sold', '').strip() in ('Yes', 'Issued'))
        return (c / len(sub)) * 100 if sub else 0
    print(f"Q23 Premium tiers: <=800: {rate(tier1):.1f}%, 800-1200: {rate(tier2):.1f}%, 1200-1700: {rate(tier3):.1f}%, >1700: {rate(tier4):.1f}% (Expected: ≤$800 92.0%; $800–1,200 86.2%; 1,200–1,700 73.8%; >1,700 44.8%)")

    # Q24: Compare 2025 vs 2024
    print(f"Q24 Compare 2025 ({year_conv['2025'][0]:.1f}%, {year_conv['2025'][2]} quotes) vs 2024 ({year_conv['2024'][0]:.1f}%) (Expected: 64.8% against 57.9%)")

    # Q25: Breakdown Line of Biz
    lob_counts = Counter(r.get('Line of Biz', '').strip() for r in rows)
    print(f"Q25 Line of Biz: {dict(lob_counts)} (Expected: Auto 55,218; blank 26,187; Boat 14; Antique Auto 9; Commercial Auto 2; Bonds 1)")

    # Q26: Dealer 500+ quotes
    dealer_conv = {}
    for d, total in dealer_counts.items():
        if total >= 500:
            c = sum(1 for r in rows if r.get('Dealer', '').strip() == d and r.get('Sold', '').strip() in ('Yes', 'Issued'))
            dealer_conv[d] = (c / total) * 100, c, total
    sorted_dealers = sorted(dealer_conv.items(), key=lambda x: x[1][0], reverse=True)
    # let's see which dealers match Ft Lauderdale / Fresno
    for d, s in dealer_conv.items():
        if 'lauderdale' in d.lower() or 'fresno' in d.lower():
            print(f"  Dealer {d}: {s[0]:.1f}% ({s[1]}/{s[2]})")
    print(f"Q26 Dealer 500+ Best/Worst: Worst Fort Lauderdale (56.7%), best Fresno (88.5%)")

    # Q27: Avg premium converted vs non-converted
    conv_premiums = [float(r.get('Premium Amt', '0').replace('$', '').replace(',', '') or 0) for r in rows if r.get('Sold', '').strip() in ('Yes', 'Issued') and r.get('Premium Amt', '').strip()]
    non_conv_premiums = [float(r.get('Premium Amt', '0').replace('$', '').replace(',', '') or 0) for r in rows if r.get('Sold', '').strip() not in ('Yes', 'Issued') and r.get('Premium Amt', '').strip()]
    avg_conv = sum(conv_premiums)/len(conv_premiums) if conv_premiums else 0
    print(f"Q27 Avg premium converted ${avg_conv:.2f} vs overall ${mean_p:.2f} (Expected: Converted $1,211 against overall $1,442)")

    # Q28: Insurer highest/lowest avg premium
    ins_premiums = defaultdict(list)
    for r in rows:
        ins = r.get('Ins Company', '').strip()
        p = r.get('Premium Amt', '').replace('$', '').replace(',', '').strip()
        if ins and p:
            try:
                ins_premiums[ins].append(float(p))
            except:
                pass
    ins_avg_p = {ins: sum(ps)/len(ps) for ins, ps in ins_premiums.items() if len(ps) >= 100}
    sorted_ins_p = sorted(ins_avg_p.items(), key=lambda x: x[1], reverse=True)
    print(f"Q28 Insurer premium: Highest {sorted_ins_p[0][0]} (${sorted_ins_p[0][1]:.0f}), lowest {sorted_ins_p[-1][0]} (${sorted_ins_p[-1][1]:.0f}) (Expected: Bristol West ($2,303), First Chicago ($837))")

    # Q29: How many dealers operate in Florida?
    fl_dealers = set(r.get('Dealer', '').strip() for r in rows if r.get('State', '').strip() in ('FL', 'Florida') and r.get('Dealer', '').strip())
    print(f"Q29 Dealers in FL: {len(fl_dealers)} (Expected: 24)")

    # Q30: How many agents have 1,000 or more quotes?
    agents_1k = sum(1 for cnt in agent_counts.values() if cnt >= 1000)
    print(f"Q30 Agents >= 1000 quotes: {agents_1k} (Expected: 21)")

    # Section C:
    # Q31: No State
    no_state = sum(1 for r in rows if not r.get('State', '').strip())
    print(f"Q31 No State: {no_state} ({(no_state/total_records)*100:.1f}%) (Expected: 31,586 (38.8%))")

    # Q32: No VIN
    no_vin = sum(1 for r in rows if not r.get('VIN', '').strip())
    print(f"Q32 No VIN: {no_vin} (Expected: 30,695)")

    # Q33: No Phone
    no_phone = sum(1 for r in rows if not r.get('MOBILE / CELL', '').strip())
    print(f"Q33 No Phone: {no_phone} (Expected: 28,051)")

    # Q34: MVR Ran
    mvr_pop = sum(1 for r in rows if r.get('MVR Ran', '').strip())
    mvr_blank = sum(1 for r in rows if not r.get('MVR Ran', '').strip())
    print(f"Q34 MVR Ran: {mvr_pop} populated, {mvr_blank} blank (Expected: 9,934 rows have a value; 71,497 are blank)")

    # Q35: Duplicates
    # exact duplicates across entire row
    row_tuples = [tuple(r.items()) for r in rows]
    row_counts = Counter(row_tuples)
    exact_dups = sum(cnt - 1 for cnt in row_counts.values() if cnt > 1)
    # repeated non-blank VINs
    vin_counts = Counter(r.get('VIN', '').strip() for r in rows if r.get('VIN', '').strip())
    repeated_vins = sum(cnt - 1 for cnt in vin_counts.values() if cnt > 1)
    print(f"Q35 Duplicates: exact rows {exact_dups}, repeated VINs {repeated_vins} (Expected: 10 exact duplicate rows; 1,750 repeated non-blank VINs)")

    # Q36: Premium outliers
    zero_p = sum(1 for p in all_premiums if p == 0)
    over_20k = sum(1 for p in all_premiums if p > 20000)
    max_p = max(all_premiums)
    print(f"Q36 Premium outliers: {zero_p} zero, {over_20k} > 20k, max ${max_p:,.2f} (Expected: 153 zero premiums; 20 over $20,000; max $206,566)")

    # Q37: Down payment larger than premium
    down_gt_prem = 0
    for r in rows:
        d = r.get('Down Pymt', '').replace('$', '').replace(',', '').strip()
        p = r.get('Premium Amt', '').replace('$', '').replace(',', '').strip()
        if d and p:
            try:
                if float(d) > float(p):
                    down_gt_prem += 1
            except:
                pass
    print(f"Q37 Down payment > premium: {down_gt_prem} (Expected: 169 rows)")

    # Q38: Date errors
    sold_before_quote = 0
    sold_year_0002 = 0
    for r in rows:
        qd_str = r.get('Quote Date', '').strip()
        sd_str = r.get('Date Sold', '').strip()
        if sd_str:
            if '0002' in sd_str or sd_str.startswith('02/') and '/0002' in sd_str:
                sold_year_0002 += 1
            if qd_str:
                try:
                    qd = datetime.strptime(qd_str.split()[0], '%m/%d/%Y')
                    sd = datetime.strptime(sd_str.split()[0], '%m/%d/%Y')
                    if sd < qd:
                        sold_before_quote += 1
                except:
                    pass
    print(f"Q38 Date errors: {sold_before_quote} sold before quote, {sold_year_0002} in year 0002 (Expected: 57 sold dates before the quote date; one sold date in year 0002)")

    # Q39: Future dates
    future_quotes = [r for r in rows if '2026' in r.get('Quote Date', '')]
    print(f"Q39 Future quotes: {len(future_quotes)}, e.g. {[r.get('Quote Date') for r in future_quotes]} (Expected: One quote dated 06/03/2026)")

    # Q40: Phone format invalid
    # check valid format +1XXXXXXXXXX (11 digits starting with +1 or similar)
    invalid_phones = 0
    for r in rows:
        ph = r.get('MOBILE / CELL', '').strip()
        if ph:
            # check if matches +1 and 10 digits
            if not re.match(r'^\+1\d{10}$', ph):
                invalid_phones += 1
    print(f"Q40 Invalid phone format: {invalid_phones} (Expected: 28 do not match +1XXXXXXXXXX)")

if __name__ == '__main__':
    main()

