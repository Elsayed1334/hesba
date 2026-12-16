/* حسبة — HESBA  |  حاسبة الموظف: نهاية الخدمة، الراتب، التأمينات، الإجازات، الإضافي، الإشعار،
   ضريبة القيمة المضافة، مدة الخدمة، رصيد الإجازات بالفلوس، تأمينات الشركة.
   نسخة القواعد وتاريخ المراجعة ظاهرة في كل نتيجة وفي قسم المصادر. */
'use strict';
const CHECKED = '2026-12-15';
const state = { lang: 'ar', view: 'home', standalone: false };
const T = {
  ar: { home:'الرئيسية', sources:'المصادر ونسخة القواعد', support:'دعم الموقع', calc:'احسب',
        result:'النتيجة', amount:'المبلغ', item:'البند', value:'القيمة', notes:'ملاحظات مهمة',
        refs:'المرجع القانوني', checked:'آخر مراجعة', free:'الموقع مجاني',
        neterr:'اكتب المبالغ بالأرقام.', zero:'اكتب مبلغًا أكبر من صفر.',
        cur_sar:'ريال سعودي', cur_egp:'جنيه مصري', cur_x:'عملة', years:'سنة',
        day:'يوم', month:'شهر', allCalcs:'كل الحاسبات', open:'افتح الحاسبة',
        shareLink:'لينك النتيجة', shareImg:'صورة النتيجة', printPdf:'PDF / طباعة',
        copied:'اللينك جاهز — انسخه وابعته', printHint:'اختر «حفظ كـ PDF» من نافذة الطباعة.',
        settlement:'تسوية مستحقات نهاية الخدمة', settleInfo:'بيانات التسوية (تظهر في ورقة الطباعة)',
        name:'اسم الموظف', employer:'اسم صاحب العمل', idno:'رقم الهوية / الرقم القومي', job:'المسمى الوظيفي',
        signature:'توقيع الموظف', signature2:'توقيع صاحب العمل', date:'التاريخ', page:'صفحة' },
  en: { home:'Home', sources:'Sources & rule version', support:'Support the site', calc:'Calculate',
        result:'Result', amount:'Amount', item:'Item', value:'Value', notes:'Important notes',
        refs:'Legal reference', checked:'Last checked', free:'This site is free',
        neterr:'Enter amounts as numbers.', zero:'Enter an amount greater than zero.',
        cur_sar:'Saudi riyal', cur_egp:'Egyptian pound', cur_x:'currency', years:'years',
        day:'day', month:'month', allCalcs:'All calculators', open:'Open calculator',
        shareLink:'Result link', shareImg:'Result image', printPdf:'PDF / print',
        copied:'Link ready — copy and send it', printHint:'Choose “Save as PDF” in the print dialog.',
        settlement:'End-of-service settlement', settleInfo:'Settlement details (shown on the printed sheet)',
        name:'Employee name', employer:'Employer name', idno:'ID / national number', job:'Job title',
        signature:'Employee signature', signature2:'Employer signature', date:'Date', page:'page' }
};
const HERO={ar:'كل فلوسك وحقوقك في مكان واحد: <b>نهاية الخدمة، الراتب الصافي، التأمينات، الإجازات، البدلات، العمل الإضافي، وحقوقك عند الاستقالة</b> — للسعودية ومصر، عربي وإنجليزي، وكل رقم مربوط بنص القانون ومصدره الرسمي وتاريخ مراجعته.',en:'All your money and rights in one place: <b>end of service, net salary, insurance, leave, allowances, overtime and your rights on resignation</b> — for Saudi Arabia and Egypt, in Arabic and English, with every number tied to the law text and its official source.'};
const t = k => T[state.lang][k];
const L = (ar, en) => state.lang === 'ar' ? ar : en;
const fmt = n => (isFinite(n) ? n : 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const curLabel = c => c === 'SAR' ? t('cur_sar') : c === 'EGP' ? t('cur_egp') : c === 'YEARS' ? t('years') : t('cur_x');

/* ---------- المصادر الرسمية ---------- */
const SRC = {
  ksa_law:  { ar:'نظام العمل — هيئة الخبراء بمجلس الوزراء', en:'Saudi Labor Law — Bureau of Experts',
              url:'https://laws.boe.gov.sa/BoeLaws/Laws/LawDetails/08381293-6388-48e2-8ad2-a9a700f2aa94/1' },
  ksa_hrsd: { ar:'نظام العمل (نسخة وزارة الموارد البشرية، يوليو ٢٠٢٥)', en:'Labor Law (HRSD copy, July 2025)',
              url:'https://www.hrsd.gov.sa/sites/default/files/2025-07/nzam-al-ml----wfq-alhwyt-aljdydt-2.pdf' },
  gosi_faq: { ar:'التأمينات الاجتماعية — نسب الاشتراكات', en:'GOSI — contribution rates',
              url:'https://www.gosi.gov.sa/ContactUs/Faq/ByUser/FAQ10' },
  gosi_new: { ar:'التأمينات الاجتماعية — نظام ١٤٤٥ الجديد', en:'GOSI — new 1445H system',
              url:'https://awareness.gosi.gov.sa/businessJourney.html' },
  gosi_pdf: { ar:'دليل الزيادة التدريجية في نسب الاشتراكات', en:'GOSI gradual contribution increase guide',
              url:'https://awareness.gosi.gov.sa/pdf/Contributions.pdf' },
  eg_law:   { ar:'قانون العمل المصري ١٤ لسنة ٢٠٢٥ (مصلحة الضرائب)', en:'Egyptian Labor Law 14/2025 (ETA)',
              url:'https://portal.eta.gov.eg/sites/default/files/2026-03/law.no%5F.14.of%5F.2025.pdf' },
  eg_tax:   { ar:'قانون الضريبة على الدخل — تعديل ٧ لسنة ٢٠٢٤ (مصلحة الضرائب)', en:'Income Tax Law — Law 7/2024 (ETA)',
              url:'https://www.eta.gov.eg/sites/default/files/2024-03/law_no.7-2024.pdf' },
  eg_eta:   { ar:'مصلحة الضرائب — احتساب ضريبة المرتبات', en:'ETA — payroll tax calculation',
              url:'https://eta.gov.eg/ar/node/1382' },
  eg_nosi:  { ar:'الهيئة القومية للتأمين الاجتماعي — قانون ١٤٨ لسنة ٢٠١٩', en:'NOSI — Social Insurance Law 148/2019',
              url:'https://www.nosi.gov.eg/' },
  ksa_vat:  { ar:'هيئة الزكاة والضريبة والجمارك — ضريبة القيمة المضافة ١٥٪', en:'ZATCA — VAT at 15%',
              url:'https://zatca.gov.sa/en/RulesRegulations/VAT/Pages/About-Vat.aspx' },
  eg_vat:   { ar:'قانون الضريبة على القيمة المضافة ٦٧ لسنة ٢٠١٦ معدّلًا بالقانون ١٤٩ لسنة ٢٠٢٦ (المادة ٣)', en:'VAT Law 67/2016 as amended by Law 149/2026, art. 3 (ETA)',
              url:'https://www.eta.gov.eg/sites/default/files/2026-08/law.no_.149.of_.2026.pdf' },
  eg_vat_regs:{ ar:'اللائحة التنفيذية لقانون القيمة المضافة — المادة ٤ (السعر العام ١٤٪)', en:'VAT Executive Regulations, art. 4 (standard rate 14%)',
              url:'https://eta.gov.eg/sites/default/files/2024-02/VAT-Executive-Regulations-English.pdf' }
};
const cite = (name, art, note) => ({ name: SRC[name], art: L(art[0], art[1]), note: note ? L(note[0], note[1]) : '' });
const egBrackets = taxable => {
  let bands;
  if (taxable <= 600000) bands = [[40000,0],[55000,.10],[70000,.15],[200000,.20],[400000,.225],[600000,.25]];
  else if (taxable <= 700000) bands = [[55000,.10],[70000,.15],[200000,.20],[400000,.225],[600000,.25],[Infinity,.275]];
  else if (taxable <= 800000) bands = [[70000,.15],[200000,.20],[400000,.225],[600000,.25],[Infinity,.275]];
  else if (taxable <= 900000) bands = [[200000,.20],[400000,.225],[600000,.25],[Infinity,.275]];
  else if (taxable <= 1200000) bands = [[400000,.225],[600000,.25],[Infinity,.275]];
  else bands = [[600000,.25],[Infinity,.275]];
  let tax = 0, prev = 0; const rows = [];
  for (const [up, rate] of bands) {
    const top = Math.min(taxable, up);
    if (top > prev) { const amt = (top - prev) * rate; tax += amt; rows.push([prev, top, rate, amt]); prev = top; }
    if (taxable <= up) break;
  }
  return { tax, rows };
};

/* ---------- تواريخ: ميلادي وهجري ---------- */
const DAY = 864e5;
const parseDate = s => { if (!s) return null; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s).trim()); if (!m) return null; return Date.UTC(+m[1], +m[2]-1, +m[3]); };
const todayUTC = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const daysInMonth = (y, m) => new Date(Date.UTC(y, m+1, 0)).getUTCDate();
function hijriParts(ms){
  try {
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { year:'numeric', month:'numeric', day:'numeric', timeZone:'UTC' });
    const p = {}; f.formatToParts(new Date(ms)).forEach(x => { if (x.type !== 'literal') p[x.type] = parseInt(x.value, 10); });
    if (!p.year || !p.month || !p.day) return null;
    return { y: p.year, m: p.month, d: p.day };
  } catch (e) { return null; }
}
function hijriToGreg(hy, hm, hd){
  const target = hy*10000 + hm*100 + hd;
  let lo = Date.UTC(1900, 0, 1), hi = Date.UTC(2170, 0, 1);
  while (hi - lo > DAY) {
    const mid = lo + Math.floor((hi - lo) / 2 / DAY) * DAY;
    const p = hijriParts(mid);
    if (!p) return null;
    const val = p.y*10000 + p.m*100 + p.d;
    if (val < target) lo = mid; else hi = mid;
  }
  return hi;
}
function hijriMonthLen(hy, hm){
  const a = hijriToGreg(hy, hm, 1); if (a == null) return 30;
  const b = hijriToGreg(hm === 12 ? hy + 1 : hy, hm === 12 ? 1 : hm + 1, 1);
  if (b == null) return 30;
  return Math.round((b - a) / DAY);
}
function diffYMD(fromMs, toMs){
  const a = new Date(fromMs), b = new Date(toMs);
  let y = b.getUTCFullYear() - a.getUTCFullYear(), m = b.getUTCMonth() - a.getUTCMonth(), d = b.getUTCDate() - a.getUTCDate();
  if (d < 0) { m--; d += daysInMonth(b.getUTCFullYear(), b.getUTCMonth() - 1); }
  if (m < 0) { y--; m += 12; }
  return { y, m, d };
}
function diffHijri(fromMs, toMs){
  const a = hijriParts(fromMs), b = hijriParts(toMs);
  if (!a || !b) return null;
  let y = b.y - a.y, m = b.m - a.m, d = b.d - a.d;
  if (d < 0) { m--; d += hijriMonthLen(b.m === 1 ? b.y - 1 : b.y, b.m === 1 ? 12 : b.m - 1); }
  if (m < 0) { y--; m += 12; }
  return { y, m, d, from: a, to: b };
}
const CALCS = [
{ id:'ksa-eos', flag:'🇸🇦', ic:'🧾',
  ar:{title:'مكافأة نهاية الخدمة — السعودية', sub:'نظام العمل، المواد ٨٤–٨٧: نصف شهر عن كل سنة من الخمس الأولى وشهر عن كل سنة بعدها'},
  en:{title:'End-of-service award — Saudi Arabia', sub:'Labor Law arts. 84–87: half a month per year for the first five years, one month per year after'},
  fields:[
    {k:'wage', t:'num', d:8000, ar:'آخر أجر شهري إجمالي (ر.س)', en:'Last total monthly wage (SAR)', hint:['الأجر الأخير أساس الحساب','The last wage is the basis']},
    {k:'years', t:'num', d:5, ar:'سنوات الخدمة', en:'Years of service'},
    {k:'months', t:'months', d:0, ar:'أشهر إضافية', en:'Extra months'},
    {k:'reason', t:'sel', d:'employer', ar:'سبب انتهاء العلاقة', en:'Why the employment ended', opts:[
      {v:'employer', ar:'إنهاء من صاحب العمل', en:'Employer terminated'},
      {v:'resign', ar:'استقالة العامل', en:'Employee resigned'},
      {v:'force', ar:'قوة قاهرة خارج الإرادة', en:'Force majeure'},
      {v:'woman', ar:'عاملة أنهت العقد للزواج أو الوضع', en:'Woman ending contract for marriage/childbirth'},
      {v:'death', ar:'وفاة العامل', en:'Death of the employee'}]}
  ],
  compute(v){
    const w=+v.wage||0, y=(+v.years||0)+(+v.months||0)/12;
    if(!w) return {err:t('zero')};
    const a=Math.min(y,5)*0.5*w, b=Math.max(y-5,0)*w, gross=a+b;
    let pct=0, why=[ '', '' ];
    if(v.reason==='resign'){
      if(y<2){pct=0; why=['أقل من سنتين: لا مكافأة (م.٨٥)','Under 2 years: no award (art. 85)'];}
      else if(y<5){pct=1/3; why=['من سنتين إلى أقل من ٥: الثلث','2 to under 5 years: one third'];}
      else if(y<10){pct=2/3; why=['أكثر من ٥ وأقل من ١٠: الثلثان','Over 5 and under 10: two thirds'];}
      else {pct=1; why=['١٠ سنوات أو أكثر: كامل المكافأة','10 years or more: full award'];}
    } else if(v.reason==='employer'){ pct=1; why=['إنهاء من صاحب العمل: كامل المكافأة (م.٨٤)','Employer termination: full award (art. 84)']; }
    else { pct=1; why=['كامل المكافأة (م.٨٧)','Full award (art. 87)']; }
    const net=gross*pct;
    return { amount:net, cur:'SAR', tag:why,
      rows:[[ 'السنوات الخمس الأولى × نصف شهر','First five years × half month', fmt(a) ],
            [ 'ما بعد الخمس سنوات × شهر كامل','Years beyond five × one month', fmt(b) ],
            [ 'المكافأة قبل نسبة الاستحقاق','Award before entitlement share', fmt(gross) ],
            [ 'نسبة الاستحقاق','Entitlement share', Math.round(pct*100)+'%' ]],
      notes:[
        ['الأجر الأخير عند نهاية الخدمة هو أساس الحساب، ويشمل ما تقرره المادة ٢ من الأجر الأساسي والزيادات المستحقة (بدل السكن والمواصلات حسب العقد أو اللائحة).','The last wage is the basis, and art. 2 defines it as the basic wage plus due increases (housing and transport per the contract or work rules).'],
        ['يجوز الاتفاق على استثناء العمولات والنسب من أجر حساب المكافأة (م.٨٦)، فراجع عقدك.','Commissions may be excluded from the award wage by agreement (art. 86) — check your contract.'],
        ['أجزاء السنة تستحق بنسبة ما قضاه العامل منها (م.٨٤)، والمدد تُحسب بالتقويم الهجري ما لم ينص العقد على غيره (م.١٠).','Partial years are paid pro rata (art. 84); periods follow the Hijri calendar unless the contract says otherwise (art. 10).'],
        ['الفصل في الحالات المنصوص عليها في المادة ٨٠ قد يُسقط المكافأة — هذه الحاسبة لا تفترض فصلًا تأديبيًا.','Dismissal under art. 80 can forfeit the award — this calculator assumes no disciplinary dismissal.']],
      cites:[cite('ksa_law',['المواد ٨٤، ٨٥، ٨٦، ٨٧','Arts. 84, 85, 86, 87']), cite('ksa_hrsd',['النسخة الرسمية المحدّثة','Official updated text'])] };
  }},

{ id:'ksa-pay', flag:'🇸🇦', ic:'💵',
  ar:{title:'الراتب الصافي والتأمينات — السعودية', sub:'خصم حصة الموظف في التأمينات (النظام القديم أو الجديد ١٤٤٥) من الراتب والبدلات'},
  en:{title:'Net salary & GOSI — Saudi Arabia', sub:'Deduct the employee GOSI share (old system or new 1445H system) from salary and allowances'},
  fields:[
    {k:'basic', t:'num', d:6000, ar:'الراتب الأساسي (ر.س)', en:'Basic salary (SAR)'},
    {k:'housing', t:'num', d:1500, ar:'بدل السكن (ر.س)', en:'Housing allowance (SAR)'},
    {k:'transport', t:'num', d:600, ar:'بدل المواصلات (ر.س)', en:'Transport allowance (SAR)'},
    {k:'other', t:'num', d:0, ar:'بدلات ثابتة أخرى (ر.س)', en:'Other fixed allowances (SAR)'},
    {k:'ded', t:'num', d:0, ar:'خصومات أخرى (ر.س)', en:'Other deductions (SAR)'},
    {k:'nat', t:'sel', d:'saudi', ar:'الجنسية', en:'Nationality', opts:[
      {v:'saudi', ar:'سعودي', en:'Saudi'}, {v:'expat', ar:'غير سعودي', en:'Non-Saudi'}]},
    {k:'sys', t:'sel', d:'new', ar:'نظام التأمينات', en:'Insurance system', opts:[
      {v:'new', ar:'النظام الجديد ١٤٤٥ (من ١ يوليو ٢٠٢٤)', en:'New 1445H system (from 1 July 2024)'},
      {v:'old', ar:'النظام القديم (له مدد اشتراك سابقة)', en:'Old system (prior contribution periods)'}]}
  ],
  compute(v){
    const basic=+v.basic||0, housing=+v.housing||0, transport=+v.transport||0, other=+v.other||0, ded=+v.ded||0;
    const gross=basic+housing+transport+other;
    if(!gross) return {err:t('zero')};
    const base=Math.min(basic+housing,45000);
    let emp=0, pen=0, saned=0, haz=0, empl=0;
    if(v.nat==='saudi'){
      if(v.sys==='old'){ pen=9; saned=0.75; haz=2; }
      else { pen=10; saned=0.75; haz=2; }
      emp=base*(pen+saned)/100; empl=base*(pen+saned+haz)/100;
    } else { emp=0; empl=base*2/100; haz=2; }
    const net=gross-emp-ded;
    const rows=[['إجمالي الراتب والبدلات','Gross salary and allowances',fmt(gross)],
      ['أجر الاشتراك الخاضع للتأمينات','Contribution wage',fmt(base)],
      ['حصة الموظف — فرع المعاشات','Employee — pension branch',v.nat==='expat'?'0':(pen+'% = '+fmt(base*pen/100))],
      ['حصة الموظف — ساند','Employee — SANED',v.nat==='expat'?'0':(saned+'% = '+fmt(base*saned/100))],
      ['إجمالي خصم التأمينات','Total GOSI deduction',fmt(emp)],
      ['خصومات أخرى','Other deductions',fmt(ded)],
      ['حصة صاحب العمل (للمعلومة)','Employer share (for reference)',fmt(empl)]];
    return { amount:net, cur:'SAR', tag:[v.nat==='expat'?'غير سعودي: لا خصم تأمينات على الموظف':'سعودي','Non-Saudi: no employee GOSI'],
      rows, notes:[
        ['أجر الاشتراك = الأساسي + بدل السكن، بحد أقصى ٤٥٬٠٠٠ ريال شهريًا.','Contribution wage = basic + housing, capped at SAR 45,000 a month.'],
        ['النظام الجديد ١٤٤٥ يرفع نسبة المعاشات نصف نقطة كل سنة من ١ يوليو ٢٠٢٥ حتى ١ يوليو ٢٠٢٨ لتستقر عند ١١٪ لكل طرف. في ٢٠٢٦ النسبة ١٠٪ + ٠٫٧٥٪ ساند = ١٠٫٧٥٪ على الموظف.','The new 1445H system raises the pension rate by 0.5 points each July from 2025 to 2028, settling at 11% each side. In 2026 it is 10% + 0.75% SANED = 10.75% for the employee.'],
        ['ساند يخص السعوديين فقط، والأخطار المهنية ٢٪ على صاحب العمل وحده لكل العاملين.','SANED applies to Saudis only; the 2% occupational-hazards branch is paid by the employer for all workers.'],
        ['هذه حسبة تأمينات وليست حسبة ضريبة: لا توجد ضريبة دخل على الرواتب في السعودية.','This is an insurance calculation, not tax: salaries are not subject to income tax in Saudi Arabia.']],
      cites:[cite('gosi_faq',['نسب الاشتراكات','Contribution rates']), cite('gosi_new',['النظام الجديد ١٤٤٥','New 1445H system']), cite('gosi_pdf',['جدول الزيادة التدريجية','Gradual increase table'])] };
  }}
];

CALCS.push(
{ id:'ksa-leave', flag:'🇸🇦', ic:'🌴',
  ar:{title:'الإجازات السنوية — السعودية', sub:'٢١ يومًا في السنة، وتزيد إلى ٣٠ بعد خمس سنوات متصلة، مع بدل الأيام غير المستعملة'},
  en:{title:'Annual leave — Saudi Arabia', sub:'21 days a year, rising to 30 after five consecutive years, plus pay for unused days'},
  fields:[
    {k:'wage', t:'num', d:8000, ar:'الأجر الشهري (ر.س)', en:'Monthly wage (SAR)'},
    {k:'years', t:'num', d:3, ar:'سنوات الخدمة', en:'Years of service'},
    {k:'months', t:'months', d:6, ar:'أشهر العمل في سنة الاستحقاق', en:'Months worked this leave year'},
    {k:'used', t:'num', d:0, ar:'أيام إجازة استعملتها', en:'Days already taken'}
  ],
  compute(v){
    const w=+v.wage||0, y=+v.years||0, m=Math.min(+v.months||0,12), used=+v.used||0;
    if(!w) return {err:t('zero')};
    const rate = y>=5 ? 30 : 21;
    const accrued = rate/12*m;
    const left = Math.max(accrued-used,0);
    const daily = w/30;
    return { amount:left*daily, cur:'SAR', tag:[rate+' يومًا في السنة',' '+rate+' days a year'],
      rows:[['رصيد الإجازة السنوي','Annual entitlement',rate+' '+t('day')],
            ['المستحق عن الأشهر المعلومة','Accrued for those months',fmt(accrued)+' '+t('day')],
            ['المستعمل','Used',fmt(used)+' '+t('day')],
            ['الرصيد المتبقي','Remaining',fmt(left)+' '+t('day')],
            ['أجر اليوم','Daily wage',fmt(daily)]],
      notes:[
        ['لا يجوز التنازل عن الإجازة أو تقاضي بدل نقدي عنها أثناء الخدمة؛ البدل يستحق عند ترك العمل (م.١٠٩/٢ و١١١).','Leave cannot be waived or cashed during service; the cash equivalent is due on leaving (arts. 109/2 and 111).'],
        ['الزيادة إلى ٣٠ يومًا مشروطة بخمس سنوات متصلة عند صاحب العمل (م.١٠٩/١).','The rise to 30 days requires five consecutive years with the employer (art. 109/1).'],
        ['أيام العطل والأعياد لا تدخل في حساب الإجازة.','Weekends and public holidays are not counted inside the leave.']],
      cites:[cite('ksa_law',['المواد ١٠٩، ١١١','Arts. 109, 111'])] };
  }},

{ id:'ksa-ot', flag:'🇸🇦', ic:'⏱️',
  ar:{title:'العمل الإضافي — السعودية', sub:'أجر الساعة مضافًا إليه ٥٠٪ من الأجر الأساسي عن كل ساعة إضافية'},
  en:{title:'Overtime — Saudi Arabia', sub:'Hourly wage plus 50% of the basic wage for every extra hour'},
  fields:[
    {k:'basic', t:'num', d:6000, ar:'الأجر الأساسي (ر.س)', en:'Basic wage (SAR)'},
    {k:'total', t:'num', d:8000, ar:'الأجر الشهري الإجمالي (ر.س)', en:'Total monthly wage (SAR)'},
    {k:'hours', t:'num', d:10, ar:'عدد ساعات العمل الإضافي شهريًا', en:'Overtime hours per month'}
  ],
  compute(v){
    const basic=+v.basic||0, total=+v.total||0, h=+v.hours||0;
    if(!total||!basic) return {err:t('zero')};
    const hourly=total/240, extra=basic/240*0.5, rate=hourly+extra;
    return { amount:rate*h, cur:'SAR', tag:['+٥٠٪ من الأساسي','+50% of basic'],
      rows:[['أجر الساعة العادي (إجمالي ÷ ٢٤٠)','Normal hourly (total ÷ 240)',fmt(hourly)],
            ['الزيادة (٥٠٪ من أجر الساعة الأساسي)','Premium (50% of basic hourly)',fmt(extra)],
            ['أجر الساعة الإضافية','Overtime hourly rate',fmt(rate)],
            ['عدد الساعات','Hours',fmt(h)]],
      notes:[
        ['كل الساعات التي تُؤدى في أيام العطل والأعياد تُعد ساعات إضافية (م.١٠٧/٣).','All hours worked on weekends and holidays count as overtime (art. 107/3).'],
        ['يجوز بموافقة العامل احتساب إجازة تعويضية مدفوعة بدل الأجر (م.١٠٧/١).','With the employee’s agreement, paid compensatory leave may replace the pay (art. 107/1).'],
        ['القسمة على ٢٤٠ = ٣٠ يومًا × ٨ ساعات، وهي الطريقة الشائعة في احتساب أجر الساعة.','Dividing by 240 (30 days × 8 hours) is the common way to get the hourly rate.']],
      cites:[cite('ksa_law',['المادة ١٠٧','Art. 107'])] };
  }},

{ id:'ksa-notice', flag:'🇸🇦', ic:'📨',
  ar:{title:'الإشعار والاستقالة — السعودية', sub:'مهلة الإشعار ٦٠ يومًا للعامل الشهري عند الإنهاء من صاحب العمل و٣٠ يومًا لغيره'},
  en:{title:'Notice & resignation — Saudi Arabia', sub:'60 days notice for monthly-paid staff when the employer ends it, 30 days otherwise'},
  fields:[
    {k:'wage', t:'num', d:8000, ar:'الأجر الشهري (ر.س)', en:'Monthly wage (SAR)'},
    {k:'who', t:'sel', d:'employer', ar:'مَن أنهى العقد؟', en:'Who ended the contract?', opts:[
      {v:'employer', ar:'صاحب العمل', en:'Employer'}, {v:'worker', ar:'العامل', en:'Employee'}]},
    {k:'monthly', t:'sel', d:'yes', ar:'الأجر يُدفع شهريًا؟', en:'Wage paid monthly?', opts:[
      {v:'yes', ar:'نعم', en:'Yes'}, {v:'no', ar:'لا', en:'No'}]}
  ],
  compute(v){
    const w=+v.wage||0; if(!w) return {err:t('zero')};
    const days = (v.who==='employer' && v.monthly==='yes') ? 60 : 30;
    const pay = w/30*days;
    return { amount:pay, cur:'SAR', tag:[days+' يوم إشعار',' '+days+' days notice'],
      rows:[['مهلة الإشعار','Notice period',days+' '+t('day')],
            ['قيمة أجر مهلة الإشعار','Pay for the notice period',fmt(pay)]],
      notes:[
        ['إذا لم تُراعَ المهلة يلتزم الطرف الذي أنهى العقد بأجر المدة كاملة أو الباقي منها (م.٧٦).','If the notice period is not observed, the terminating party owes the wage for the full period or the remainder (art. 76).'],
        ['تصفية الحقوق خلال أسبوع من انتهاء العلاقة، أو أسبوعين إذا كان العامل هو المنهي (م.٨٨).','Dues are settled within a week of the end of the relationship, or two weeks if the employee ended it (art. 88).'],
        ['تشمل التسوية: أجر أيام العمل، وبدل رصيد الإجازات (م.١١١)، ومكافأة نهاية الخدمة، وشهادة الخدمة (م.٦٤).','Settlement includes pay for days worked, unused leave (art. 111), the end-of-service award, and the service certificate (art. 64).']],
      cites:[cite('ksa_law',['المواد ٧٥، ٧٦، ٨٨، ١١١','Arts. 75, 76, 88, 111'])] };
  }}
);

CALCS.push(
{ id:'eg-eos', flag:'🇪🇬', ic:'🧾',
  ar:{title:'مكافأة نهاية الخدمة — مصر', sub:'قانون العمل ١٤ لسنة ٢٠٢٥: لكل حالة مادة، والحساب يختلف بين محدد المدة وغير محدد المدة والإنهاء الاقتصادي'},
  en:{title:'End-of-service — Egypt', sub:'Labor Law 14/2025: each case has its own article — fixed term, indefinite, economic termination'},
  fields:[
    {k:'wage', t:'num', d:10000, ar:'آخر أجر شهري شامل (ج.م)', en:'Last total monthly wage (EGP)'},
    {k:'years', t:'num', d:6, ar:'سنوات الخدمة', en:'Years of service'},
    {k:'months', t:'months', d:0, ar:'أشهر إضافية', en:'Extra months'},
    {k:'case', t:'sel', d:'indef', ar:'الحالة', en:'Case', opts:[
      {v:'indef', ar:'عقد غير محدد المدة أنهى صاحب العمل لسبب غير مشروع', en:'Indefinite contract, employer ended it without a lawful cause'},
      {v:'fixed', ar:'عقد محدد المدة أنهى صاحب العمل قبل نهايته', en:'Fixed-term contract ended early by the employer'},
      {v:'econ', ar:'إنهاء لأسباب اقتصادية', en:'Economic termination'},
      {v:'age60', ar:'استمرار العمل بعد سن الستين بدون حق تأميني', en:'Working past 60 with no pension rights'},
      {v:'resign', ar:'استقالة العامل', en:'Employee resigned'}]}
  ],
  compute(v){
    const w=+v.wage||0, y=(+v.years||0)+(+v.months||0)/12;
    if(!w) return {err:t('zero')};
    let amount=0, rows=[], notes=[], tag=['',''];
    const f5=Math.min(y,5), rest=Math.max(y-5,0);
    if(v.case==='indef'){
      amount = 2*w*y;
      rows=[['التعويض الأدنى: شهران عن كل سنة (م.١٦٥)','Minimum: two months per year (art. 165)', fmt(2*w*y)]];
      tag=['الحد الأدنى القانوني','Statutory minimum'];
      notes.push(['المادة ١٦٥ تجعل التعويض «بما لا يقل عن أجر شهرين عن كل سنة» — القاضي قد يحكم بأكثر بحسب الضرر.','Art. 165 sets compensation at “not less than two months’ wage per year”; a court may award more for proven harm.']);
      notes.push(['إذا كان الإنهاء بسبب من الأسباب المحظورة (نشاط نقابي، شكوى، إجازة، تمييز) فالتعويض يستحق.','Compensation applies when the dismissal is for a prohibited reason (union activity, a complaint, taking leave, discrimination).']);
    } else if(v.case==='fixed'){
      amount = w*y;
      rows=[['أجر شهر عن كل سنة خدمة (م.١٤٥)','One month per year of service (art. 145)', fmt(w*y)]];
      tag=['شهر عن كل سنة','One month per year'];
      notes.push(['العقد محدد المدة ينتهي بانقضاء مدته، وإذا أنهاه صاحب العمل قبل المدة استحق العامل مكافأة تعادل أجر شهر عن كل سنة (م.١٤٥).','A fixed-term contract ends with its term; if the employer ends it early, one month’s wage per year is due (art. 145).']);
    } else if(v.case==='econ'){
      const a=f5*w, b=rest*1.5*w; amount=a+b;
      rows=[['الخمس سنوات الأولى × شهر','First five years × one month', fmt(a)],
            ['ما بعدها × شهر ونصف','Beyond × one and a half months', fmt(b)]];
      tag=['شهر + شهر ونصف','One month, then 1.5'];
      notes.push(['الإنهاء للأسباب الاقتصادية يستحق عنه شهر عن كل سنة من الخمس الأولى وشهر ونصف عن كل سنة بعدها (م.١٤٢).','Economic termination pays one month per year for the first five years and 1.5 months per year after (art. 142).']);
    } else if(v.case==='age60'){
      const a=f5*0.5*w, b=rest*w; amount=a+b;
      rows=[['الخمس سنوات الأولى × نصف شهر','First five years × half month', fmt(a)],
            ['ما بعدها × شهر','Beyond × one month', fmt(b)]];
      tag=['نصف شهر ثم شهر','Half month, then one'];
      notes.push(['تستحق هذه المكافأة فقط إذا لم تكن للعامل حقوق عن المدة وفق تأمين الشيخوخة والعجز والوفاة (م.١٧٢).','This award applies only where the worker has no old-age, disability or death insurance rights for that period (art. 172).']);
    } else {
      amount=0;
      rows=[['مكافأة نهاية الخدمة عند الاستقالة','Award on resignation','0'],
            ['مستحقات أخرى','Other dues','رصيد الإجازات + أجر آخر يوم']];
      tag=['لا مكافأة عامة','No general award'];
      notes.push(['قانون العمل لا يمنح مكافأة عامة عند الاستقالة؛ لك أجرك حتى آخر يوم، ومقابل رصيد الإجازات، وأي مكافأة مقررة في العقد أو اللائحة.','The Labor Law gives no general award on resignation: you keep your pay to the last day, the cash value of unused leave, and any award set in the contract or rules.']);
      notes.push(['الاستقالة تُقدَّم كتابة وموقعة ومعتمدة من الجهة الإدارية المختصة (م.١٦٧).','Resignation must be written, signed and certified by the competent administrative authority (art. 167).']);
    }
    rows.push(['أجر أيام العمل حتى آخر يوم','Pay to the last day','—']);
    rows.push(['مقابل رصيد الإجازات (م.١٢٥)','Cash for unused leave (art. 125)','—']);
    notes.push(['تصفية المستحقات خلال ٧ أيام عمل من انتهاء العلاقة (م.١٧١)، وشهادة الخبرة خلال ١٥ يومًا من طلبها.','Dues are settled within 7 working days (art. 171), and the experience certificate within 15 days of a request.']);
    return { amount, cur:'EGP', tag, rows, notes,
      cites:[cite('eg_law',['المواد ١٤٢، ١٤٥، ١٦٥، ١٧١، ١٧٢','Arts. 142, 145, 165, 171, 172'])] };
  }}
);

CALCS.push(
{ id:'eg-pay', flag:'🇪🇬', ic:'💵',
  ar:{title:'الراتب الصافي والضرائب — مصر', sub:'خصم التأمينات ١١٪ ثم ضريبة المرتبات بشرائح المادة ٨ بعد تعديل القانون ٧ لسنة ٢٠٢٤'},
  en:{title:'Net salary & tax — Egypt', sub:'11% insurance, then payroll tax on the art. 8 brackets as amended by Law 7/2024'},
  fields:[
    {k:'gross', t:'num', d:15000, ar:'إجمالي الراتب الشهري (ج.م)', en:'Gross monthly salary (EGP)'},
    {k:'insWage', t:'num', d:15000, ar:'أجر الاشتراك التأميني (ج.م)', en:'Insurance contribution wage (EGP)', hint:['غالبًا الأساسي فقط','Usually the basic wage only']},
    {k:'ded', t:'num', d:0, ar:'خصومات أخرى (ج.م)', en:'Other deductions (EGP)'}
  ],
  compute(v){
    const gross=+v.gross||0, insW=+v.insWage||gross, ded=+v.ded||0;
    if(!gross) return {err:t('zero')};
    const ins=insW*0.11;
    const annualGross=gross*12, annualIns=ins*12;
    const taxable=Math.max(annualGross-annualIns-20000,0);
    const { tax, rows:bands }=egBrackets(taxable);
    const mTax=tax/12;
    const net=gross-ins-mTax-ded;
    const rows=[['إجمالي الراتب','Gross salary',fmt(gross)],
      ['أجر الاشتراك التأميني','Contribution wage',fmt(insW)],
      ['التأمينات — حصة العامل ١١٪','Insurance — employee 11%',fmt(ins)],
      ['الوعاء السنوي الخاضع للضريبة','Annual taxable base',fmt(taxable)],
      ['الضريبة السنوية','Annual tax',fmt(tax)],
      ['الضريبة الشهرية','Monthly tax',fmt(mTax)],
      ['خصومات أخرى','Other deductions',fmt(ded)]];
    const bandRows=bands.filter(b=>b[3]>0).map(b=>[fmt(b[0])+' – '+fmt(b[1])+' × '+(b[2]*100)+'%', fmt(b[3])]);
    return { amount:net, cur:'EGP', tag:['صافي المستلم','Net in hand'],
      rows, extra:bandRows,
      notes:[
        ['الوعاء = (الراتب السنوي) − (تأمينات العامل) − الإعفاء الشخصي ٢٠٬٠٠٠ جنيه (م.١٣).','Base = annual salary − employee insurance − the EGP 20,000 personal exemption (art. 13).'],
        ['الشرائح: ٠٪ حتى ٤٠٬٠٠٠، ثم ١٠٪ و١٥٪ و٢٠٪ و٢٢٫٥٪ و٢٥٪، و٢٧٫٥٪ لما يزيد على ١٫٢ مليون جنيه. وإذا تجاوز الوعاء ٦٠٠٬٠٠٠ جنيه تُسحب الشرائح الدنيا تدريجيًا كما في جدول المادة ٨.','Brackets: 0% to 40,000, then 10%, 15%, 20%, 22.5%, 25%, and 27.5% above EGP 1.2m. Above EGP 600,000 the lower bands are withdrawn progressively, as the art. 8 table sets out.'],
        ['حصة صاحب العمل ١٨٫٧٥٪ من أجر الاشتراك (قانون التأمينات ١٤٨ لسنة ٢٠١٩) ولا تُخصم من راتبك.','The employer pays 18.75% of the contribution wage (Insurance Law 148/2019); it is not deducted from your salary.'],
        ['أجر الاشتراك له حد أدنى وأقصى يصدر بهما قرار وزاري ويُحدَّثان سنويًا — تأكد من رقمك في قسيمة الراتب.','The contribution wage has ministerial minimum and maximum limits updated yearly — check the figure on your payslip.']],
      cites:[cite('eg_tax',['المادة ٨ والمادة ١٣','Arts. 8 and 13']), cite('eg_eta',['طريقة احتساب ضريبة المرتبات','Payroll tax method']), cite('eg_nosi',['قانون ١٤٨ لسنة ٢٠١٩','Law 148/2019'])] };
  }},

{ id:'eg-leave', flag:'🇪🇬', ic:'🌴',
  ar:{title:'الإجازات السنوية — مصر', sub:'١٥ يومًا في السنة الأولى، ٢١ من الثانية، ٣٠ بعد عشر سنوات أو فوق الخمسين، و٤٥ لذوي الإعاقة'},
  en:{title:'Annual leave — Egypt', sub:'15 days in year one, 21 from year two, 30 after ten years or past 50, 45 for persons with disabilities'},
  fields:[
    {k:'wage', t:'num', d:10000, ar:'الأجر الشهري الشامل (ج.م)', en:'Total monthly wage (EGP)'},
    {k:'years', t:'num', d:3, ar:'سنوات الخدمة', en:'Years of service'},
    {k:'age', t:'num', d:30, ar:'السن', en:'Age'},
    {k:'months', t:'months', d:6, ar:'أشهر العمل في سنة الاستحقاق', en:'Months worked this leave year'},
    {k:'used', t:'num', d:0, ar:'أيام استعملتها', en:'Days taken'},
    {k:'dis', t:'sel', d:'no', ar:'من ذوي الإعاقة؟', en:'Person with a disability?', opts:[{v:'no',ar:'لا',en:'No'},{v:'yes',ar:'نعم',en:'Yes'}]},
    {k:'haz', t:'sel', d:'no', ar:'أعمال خطرة أو مضرة بالصحة؟', en:'Hazardous or health-damaging work?', opts:[{v:'no',ar:'لا',en:'No'},{v:'yes',ar:'نعم (+٧ أيام)',en:'Yes (+7 days)'}]}
  ],
  compute(v){
    const w=+v.wage||0, y=+v.years||0, age=+v.age||0, m=Math.min(+v.months||0,12), used=+v.used||0;
    if(!w) return {err:t('zero')};
    let rate;
    if(v.dis==='yes') rate=45;
    else if(y>=10 || age>50) rate=30;
    else if(y>=2) rate=21;
    else rate=15;
    if(v.haz==='yes') rate+=7;
    const accrued=rate/12*m, left=Math.max(accrued-used,0), daily=w/30;
    return { amount:left*daily, cur:'EGP', tag:[rate+' يومًا',' '+rate+' days'],
      rows:[['الاستحقاق السنوي','Annual entitlement',rate+' '+t('day')],
            ['المستحق عن الأشهر المعلومة','Accrued',fmt(accrued)+' '+t('day')],
            ['المستعمل','Taken',fmt(used)+' '+t('day')],
            ['المتبقي','Remaining',fmt(left)+' '+t('day')],
            ['أجر اليوم','Daily wage',fmt(daily)]],
      notes:[
        ['مقابل الرصيد يُحسب على أساس الأجر الشامل الأخير عند ترك العمل (م.١٢٥).','The cash value is based on the last total wage when leaving (art. 125).'],
        ['أيام الأعياد والمناسبات الرسمية والراحة الأسبوعية لا تدخل في حساب الإجازة (م.١٢٤).','Public holidays and the weekly rest day are not counted inside the leave (art. 124).'],
        ['العاملون في الأعمال الخطرة أو المضرة بالصحة أو المناطق النائية تُزاد إجازتهم ٧ أيام بقرار من الوزير.','Workers in hazardous, health-damaging or remote-area work get 7 extra days by ministerial decision.']],
      cites:[cite('eg_law',['المواد ١٢٤، ١٢٥','Arts. 124, 125'])] };
  }},

{ id:'eg-ot', flag:'🇪🇬', ic:'⏱️',
  ar:{title:'العمل الإضافي — مصر', sub:'٣٥٪ زيادة عن ساعة العمل النهارية و٧٠٪ عن الليلية'},
  en:{title:'Overtime — Egypt', sub:'35% extra for a daytime hour and 70% for a night hour'},
  fields:[
    {k:'wage', t:'num', d:10000, ar:'الأجر الشهري (ج.م)', en:'Monthly wage (EGP)'},
    {k:'day', t:'num', d:10, ar:'ساعات إضافية نهارًا', en:'Daytime overtime hours'},
    {k:'night', t:'num', d:4, ar:'ساعات إضافية ليلًا', en:'Night overtime hours'}
  ],
  compute(v){
    const w=+v.wage||0, d=+v.day||0, n=+v.night||0;
    if(!w) return {err:t('zero')};
    const hourly=w/30/8, dp=d*hourly*1.35, np=n*hourly*1.70;
    return { amount:dp+np, cur:'EGP', tag:['+٣٥٪ نهارًا / +٧٠٪ ليلًا','+35% day / +70% night'],
      rows:[['أجر الساعة العادي','Normal hourly rate',fmt(hourly)],
            ['ساعات نهارية × ١٫٣٥','Day hours × 1.35',fmt(dp)],
            ['ساعات ليلية × ١٫٧٠','Night hours × 1.70',fmt(np)]],
      notes:[
        ['الزيادة تُحسب على أساس أجر ساعة العمل الأصلية (م.١٢١).','The premium is based on the normal hourly wage (art. 121).'],
        ['إذا وقع التشغيل في يوم الراحة استحق العامل مثل أجره تعويضًا ويُمنح يومًا آخر خلال الأسبوع التالي.','Work on the rest day earns the equivalent of a day’s wage plus another day off within the following week.'],
        ['لا يجوز أن يزيد وجود العامل في المنشأة على ١٢ ساعة في اليوم.','Presence at the workplace may not exceed 12 hours a day.']],
      cites:[cite('eg_law',['المادة ١٢١','Art. 121'])] };
  }},

{ id:'eg-notice', flag:'🇪🇬', ic:'📨',
  ar:{title:'الإشعار والاستقالة — مصر', sub:'٣ شهور إخطار كتابي في العقد غير محدد المدة، وأجر المهلة إن لم تُمنح'},
  en:{title:'Notice & resignation — Egypt', sub:'Three months written notice for an indefinite contract, and notice pay if it is not given'},
  fields:[
    {k:'wage', t:'num', d:12000, ar:'الأجر الشهري (ج.م)', en:'Monthly wage (EGP)'},
    {k:'given', t:'sel', d:'no', ar:'هل أُعطي إشعار؟', en:'Was notice given?', opts:[
      {v:'no', ar:'لا، أُنهي العقد فورًا', en:'No, ended immediately'},
      {v:'yes', ar:'نعم، ٣ شهور', en:'Yes, three months'}]}
  ],
  compute(v){
    const w=+v.wage||0; if(!w) return {err:t('zero')};
    const days=90, pay=(v.given==='no')? w/30*days : 0;
    return { amount:pay, cur:'EGP', tag:[v.given==='no'?'أجر مهلة الإخطار':'الإشعار مُنح','Notice pay'],
      rows:[['مهلة الإخطار','Notice period',days+' '+t('day')],
            ['أجر المهلة المستحق','Notice pay due',fmt(pay)]],
      notes:[
        ['العقد غير محدد المدة يُنهى بإخطار كتابي قبل ٣ شهور من أي من الطرفين (م.١٥٦).','An indefinite contract is ended by written notice three months ahead from either side (art. 156).'],
        ['إذا أنهى صاحب العمل العقد دون إخطار يلتزم بأجر المهلة أو الباقي منها (م.١٦٤).','If the employer ends it without notice, the wage for the period or the remainder is due (art. 164).'],
        ['أثناء مهلة الإخطار للعامل يوم كامل في الأسبوع (أو ٨ ساعات) للبحث عن عمل بأجر (م.١٦٢).','During notice the employee may take a full day a week (or 8 hours) to look for work, paid (art. 162).'],
        ['تصفية المستحقات خلال ٧ أيام عمل (م.١٧١).','Dues are settled within 7 working days (art. 171).']],
      cites:[cite('eg_law',['المواد ١٥٦، ١٦٢، ١٦٤، ١٧١','Arts. 156, 162, 164, 171'])] };
  }}
);

/* ===== إضافات ديسمبر ٢٠٢٦: ضريبة القيمة المضافة، مدة الخدمة، رصيد الإجازات بالفلوس، تأمينات الشركة ===== */
CALCS.push(
{ id:'vat', flag:'🧮', ic:'🧮',
  checked:'2026-12-16',
  ar:{title:'حاسبة ضريبة القيمة المضافة', sub:'إضافة الضريبة على مبلغ أو استخراجها من مبلغ شامل — السعودية ١٥٪، مصر ١٤٪، أو نسبة تكتبها أنت'},
  en:{title:'VAT calculator', sub:'Add VAT to an amount or extract it from a VAT-inclusive amount — Saudi Arabia 15%, Egypt 14%, or a rate you enter'},
  fields:[
    {k:'country', t:'sel', d:'ksa', ar:'الدولة / النسبة', en:'Country / rate', opts:[
      {v:'ksa', ar:'السعودية — ١٥٪', en:'Saudi Arabia — 15%'},
      {v:'eg', ar:'مصر — ١٤٪', en:'Egypt — 14%'},
      {v:'custom', ar:'نسبة أخرى أكتبها', en:'Another rate I enter'}]},
    {k:'rate', t:'num', d:15, ar:'النسبة (٪)', en:'Rate (%)', hint:['تُستخدم مع «نسبة أخرى» · ١٥٪ السعودية · ١٤٪ مصر','used with “another rate” · 15% Saudi · 14% Egypt']},
    {k:'mode', t:'sel', d:'add', ar:'نوع الحساب', en:'What you need', opts:[
      {v:'add', ar:'إضافة الضريبة على مبلغ', en:'Add VAT to an amount'},
      {v:'extract', ar:'استخراج الضريبة من مبلغ شامل', en:'Extract VAT from an inclusive amount'}]},
    {k:'amount', t:'num', d:10000, ar:'المبلغ', en:'Amount'}
  ],
  compute(v){
    const rate = v.country === 'ksa' ? 15 : v.country === 'eg' ? 14 : (+v.rate || 0);
    const amt = +v.amount || 0;
    if (!amt) return { err: t('zero') };
    if (!(rate > 0) || rate > 100) return { err: L('اكتب نسبة بين صفر و١٠٠.', 'Enter a rate between 0 and 100.') };
    let base, tax, total;
    if (v.mode === 'extract') { total = amt; base = total / (1 + rate/100); tax = total - base; }
    else { base = amt; tax = base * rate/100; total = base + tax; }
    const r2 = x => Math.round(x * 100) / 100;
    return { amount: r2(tax), cur: v.country === 'eg' ? 'EGP' : v.country === 'ksa' ? 'SAR' : 'X',
      tag: v.mode === 'extract'
        ? L('مستخرجة من مبلغ شامل الضريبة', 'extracted from the VAT-inclusive amount')
        : L('مضافة على المبلغ قبل الضريبة', 'added to the amount before VAT'),
      rows:[
        [L('المبلغ قبل الضريبة','Amount before VAT'), fmt(r2(base))],
        [L('نسبة الضريبة','VAT rate'), rate + '%'],
        [L('قيمة الضريبة','VAT amount'), fmt(r2(tax))],
        [L('الإجمالي شامل الضريبة','Total including VAT'), fmt(r2(total))]],
      notes:[
        ['السعودية: النسبة ١٥٪ على السلع والخدمات الخاضعة منذ ١ يوليو ٢٠٢٠ بموجب الأمر الملكي رقم أ/٦٣٨ الذي عدّل المادة الثانية من نظام ضريبة القيمة المضافة.','Saudi Arabia: 15% on taxable goods and services since 1 July 2020, under Royal Order A/638 amending article 2 of the VAT Law.'],
        ['مصر: السعر العام ١٤٪، ونسبة ١٪ منه مخصصة لبرامج العدالة الاجتماعية؛ وبعض السلع والخدمات بسعر ٥٪ (مثل الآلات والمعدات والأجهزة الطبية المستخدمة في الإنتاج) وأخرى معفاة.','Egypt: the standard rate is 14%, of which 1% is earmarked for social-justice programmes; some goods and services are at 5% (such as machinery and medical devices used in production) and others are exempt.'],
        ['الضريبة لا تُحسب على كل شيء: الإعفاءات وسلع الجدول لها معاملة مختلفة، فراجع تصنيف السلعة قبل إصدار الفاتورة — هذه الحاسبة لا تحدد الخضوع الضريبي.','Not everything is taxable: exemptions and schedule goods are treated differently, so check the classification before issuing an invoice — this calculator does not decide taxability.'],
        ['في السعودية الفاتورة الضريبية الإلكترونية («فاتورة») إلزامية للمنشآت الخاضعة، والضريبة تظهر في الفاتورة بندًا منفصلًا.','In Saudi Arabia e-invoicing (“Fatoora”) is mandatory for taxable businesses, and VAT appears on the invoice as a separate line.']],
      cites:[cite('ksa_vat',['نظام ضريبة القيمة المضافة — الأمر الملكي أ/٦٣٨','VAT Law — Royal Order A/638']),
             cite('eg_vat',['المادة ٣ — السعر العام ١٤٪','Art. 3 — standard rate 14%']),
             cite('eg_vat_regs',['المادة ٤ من اللائحة','Executive Regulations art. 4'])] };
  }},

{ id:'service', flag:'⏳', ic:'⏳',
  checked:'2026-12-16',
  ar:{title:'عداد مدة الخدمة', sub:'من تاريخ بداية العمل إلى تاريخ تحدده أو إلى اليوم: سنين وشهور وأيام بالميلادي والهجري، وتاريخ نهاية العقد لو محدد المدة'},
  en:{title:'Service period counter', sub:'From your start date to a date you choose or to today: years, months and days in Gregorian and Hijri, plus the contract end date for a fixed term'},
  fields:[
    {k:'start', t:'date', d:'2019-01-01', ar:'تاريخ بداية العمل', en:'Start date'},
    {k:'end', t:'date', d:'', ar:'تاريخ النهاية (اتركه فاضي = اليوم)', en:'End date (leave blank for today)'},
    {k:'kind', t:'sel', d:'open', ar:'نوع العقد', en:'Contract type', opts:[
      {v:'open', ar:'غير محدد المدة', en:'Indefinite'},
      {v:'fixed', ar:'محدد المدة', en:'Fixed term'}]},
    {k:'term', t:'num', d:2, ar:'مدة العقد (سنوات)', en:'Contract term (years)'},
    {k:'termM', t:'num', d:0, ar:'شهور إضافية في العقد', en:'Extra contract months'}
  ],
  compute(v){
    const s = parseDate(v.start), e = v.end ? parseDate(v.end) : todayUTC();
    if (s == null) return { err: L('اكتب تاريخ البداية بصيغة صحيحة.', 'Enter a valid start date.') };
    if (e == null) return { err: L('اكتب تاريخ النهاية بصيغة صحيحة.', 'Enter a valid end date.') };
    if (e < s) return { err: L('تاريخ النهاية قبل تاريخ البداية.', 'The end date is before the start date.') };
    const days = Math.round((e - s) / DAY);
    const g = diffYMD(s, e);
    const h = diffHijri(s, e);
    const yearsDec = Math.round((days / 365.25) * 100) / 100;
    const rows = [
      [L('المدة بالميلادي','Gregorian period'), g.y + ' ' + L('سنة','y') + ' · ' + g.m + ' ' + L('شهر','m') + ' · ' + g.d + ' ' + L('يوم','d')],
      [L('إجمالي الأيام','Total days'), fmt(days)],
      [L('إجمالي الأشهر','Total months'), fmt(Math.round(days / 30.44 * 10) / 10)],
      [L('تاريخ البداية (هجري)','Start date (Hijri)'), h ? (h.from.d + '/' + h.from.m + '/' + h.from.y + ' هـ') : '—'],
      [L('تاريخ النهاية (هجري)','End date (Hijri)'), h ? (h.to.d + '/' + h.to.m + '/' + h.to.y + ' هـ') : '—']
    ];
    if (h) rows.splice(1, 0, [L('المدة بالهجري','Hijri period'), h.y + ' ' + L('سنة','y') + ' · ' + h.m + ' ' + L('شهر','m') + ' · ' + h.d + ' ' + L('يوم','d')]);
    let tag = L('مدة الخدمة','service period');
    if (v.kind === 'fixed') {
      const months = Math.max(0, Math.round((+v.term || 0) * 12 + (+v.termM || 0)));
      const endMs = (() => { const d = new Date(s); const m = d.getUTCMonth() + months; const yy = d.getUTCFullYear() + Math.floor(m / 12); const mm = ((m % 12) + 12) % 12; const dd = Math.min(d.getUTCDate(), daysInMonth(yy, mm)); return Date.UTC(yy, mm, dd); })();
      const left = Math.round((endMs - todayUTC()) / DAY);
      rows.push([L('نهاية العقد المتوقعة','Expected contract end'), iso(endMs) + ' — ' + (hijriParts(endMs) ? (hijriParts(endMs).d + '/' + hijriParts(endMs).m + '/' + hijriParts(endMs).y + ' هـ') : '')]);
      rows.push([L('المتبقي حتى نهاية العقد','Remaining to contract end'), left >= 0 ? (fmt(left) + ' ' + L('يوم','days')) : (L('انتهى قبل ','ended ') + fmt(-left) + ' ' + L('يوم','days'))]);
      tag = left >= 0 ? L('عقد محدد المدة — ساري','fixed term — running') : L('عقد محدد المدة — انتهت مدته','fixed term — term ended');
    }
    return { amount: yearsDec, cur:'YEARS', tag,
      rows,
      notes:[
        ['المدد في نظام العمل السعودي تُحسب بالتقويم الهجري ما لم ينص العقد على غير ذلك (المادة ١٠)، فاعرضنا الاثنين.','Periods under the Saudi Labor Law follow the Hijri calendar unless the contract says otherwise (art. 10), so both are shown.'],
        ['مدة الخدمة هي أساس مكافأة نهاية الخدمة (المادة ٨٤) ورصيد الإجازة السنوية (المادة ١٠٩) وقيمة مهلة الإشعار.','The service period drives the end-of-service award (art. 84), the annual leave balance (art. 109) and the notice period value.'],
        ['أجزاء السنة تستحق بنسبة ما قضاه العامل منها، فالشهور والأيام مهمة في الحساب وليست للعرض فقط.','Partial years are paid pro rata, so the months and days matter to the calculation, not only to the display.'],
        ['العقد محدد المدة ينتهي بانقضاء مدته؛ وإن استمر الطرفان في التنفيذ بعدها يُعد العقد متجددًا ضمن الحدود التي يقررها النظام.','A fixed-term contract ends when its term expires; if the parties keep performing after it, the contract is treated as renewed within the limits the law sets.']],
      cites:[cite('ksa_law',['المواد ١٠، ٨٤، ١٠٩','Arts. 10, 84, 109'])] };
  }},

{ id:'leavepay', flag:'💰', ic:'💰',
  checked:'2026-12-16',
  ar:{title:'رصيد الإجازات بالفلوس', sub:'قيمة أيام الإجازة غير المستعملة = الرصيد × أجر اليوم، مع تنبيه للفرق بين الأجر الأساسي والإجمالي'},
  en:{title:'Leave balance in money', sub:'Unused leave in cash = balance × daily wage, with a check on the gap between basic and total wage'},
  fields:[
    {k:'country', t:'sel', d:'ksa', ar:'الدولة', en:'Country', opts:[
      {v:'ksa', ar:'السعودية', en:'Saudi Arabia'}, {v:'eg', ar:'مصر', en:'Egypt'}]},
    {k:'wage', t:'num', d:8000, ar:'الأجر الشهري الإجمالي (شامل البدلات)', en:'Total monthly wage (with allowances)'},
    {k:'basic', t:'num', d:6000, ar:'الأجر الأساسي (اختياري)', en:'Basic wage (optional)', hint:['نعرض الفرق لو مختلف','we show the difference if it differs']},
    {k:'days', t:'num', d:12, ar:'رصيد الإجازات المتبقي (أيام)', en:'Remaining leave balance (days)'},
    {k:'basis', t:'sel', d:'total', ar:'أجر اليوم يُحسب على', en:'Daily wage based on', opts:[
      {v:'total', ar:'الأجر الإجمالي', en:'Total wage'},
      {v:'basic', ar:'الأجر الأساسي', en:'Basic wage'}]}
  ],
  compute(v){
    const wage = +v.wage || 0, basic = +v.basic || 0, days = +v.days || 0;
    if (!wage) return { err: t('zero') };
    if (!days) return { err: L('اكتب عدد أيام الرصيد.', 'Enter the number of days.') };
    const dailyTotal = wage / 30, dailyBasic = basic > 0 ? basic / 30 : 0;
    const usedDaily = v.basis === 'basic' && dailyBasic > 0 ? dailyBasic : dailyTotal;
    const value = days * usedDaily;
    const diff = basic > 0 ? days * (dailyTotal - dailyBasic) : 0;
    const rows = [
      [L('أجر اليوم بالإجمالي (÷ ٣٠)','Daily wage on total (÷30)'), fmt(dailyTotal)],
      [L('أجر اليوم بالأساسي (÷ ٣٠)','Daily wage on basic (÷30)'), basic > 0 ? fmt(dailyBasic) : '—'],
      [L('الرصيد المتبقي','Remaining balance'), fmt(days) + ' ' + t('day')],
      [L('أجر اليوم المستخدم','Daily wage used'), fmt(usedDaily)],
      [L('قيمة الرصيد','Balance value'), fmt(value)]
    ];
    if (basic > 0 && Math.abs(diff) > 0.5) rows.push([L('الفرق بين الإجمالي والأساسي','Gap between total and basic'), fmt(diff)]);
    return { amount: value, cur: v.country === 'eg' ? 'EGP' : 'SAR',
      tag: L('قيمة الإجازة غير المستعملة','value of unused leave'),
      rows,
      notes:[
        ['السعودية: لا يجوز للعامل التنازل عن إجازته أو تقاضي بدل نقدي عنها أثناء الخدمة؛ البدل يستحق عند ترك العمل (المادتان ١٠٩/٢ و١١١)، ويُحسب على الأجر الأخير.','Saudi Arabia: an employee may not waive leave or take cash for it during service; the cash equivalent falls due on leaving (arts. 109/2 and 111) and is based on the last wage.'],
        ['مصر: مقابل الرصيد يُحسب على أساس الأجر الشامل الأخير عند ترك العمل (المادة ١٢٥).','Egypt: the balance is paid on the last total wage when leaving (art. 125).'],
        ['الأجر الذي يُحسب عليه اليوم يختلف لو فيه بدلات أو عمولات: الأساسي وحده يقلّل القيمة، والإجمالي يرفعها — اسأل صاحب العمل عن الأساس المعتمد في عقدك.','The daily wage changes with allowances and commissions: basic alone lowers the value, total raises it — confirm the basis your contract uses.'],
        ['أجر اليوم = الأجر الشهري ÷ ٣٠ كما هو متعارف عليه في الحسابات العمالية؛ وبعض جهات العمل تحسب ÷ ٢٦ لأيام العمل الفعلية.','Daily wage = monthly wage ÷ 30, the common practice in labor calculations; some employers use ÷ 26 for actual working days.']],
      cites:[cite('ksa_law',['المواد ١٠٩، ١١١، ٢','Arts. 109, 111, 2']), cite('eg_law',['المادة ١٢٥','Art. 125'])] };
  }},

{ id:'insco', flag:'🏢', ic:'🏢',
  checked:'2026-12-16',
  ar:{title:'التأمينات للشركة: حصة الموظف وحصة صاحب العمل', sub:'التكلفة الشهرية والسنوية للتأمينات على الطرفين معًا — GOSI السعودية والتأمينات المصرية، بالنسب السارية'},
  en:{title:'Company insurance: employee and employer shares', sub:'The monthly and yearly insurance cost on both sides — Saudi GOSI and Egyptian social insurance at current rates'},
  fields:[
    {k:'country', t:'sel', d:'ksa', ar:'الدولة', en:'Country', opts:[
      {v:'ksa', ar:'السعودية — GOSI', en:'Saudi Arabia — GOSI'},
      {v:'eg', ar:'مصر — التأمينات الاجتماعية', en:'Egypt — social insurance'}]},
    {k:'basic', t:'num', d:6000, ar:'الراتب الأساسي', en:'Basic salary'},
    {k:'housing', t:'num', d:1500, ar:'بدل السكن (السعودية)', en:'Housing allowance (Saudi)'},
    {k:'nat', t:'sel', d:'saudi', ar:'الجنسية (السعودية)', en:'Nationality (Saudi)', opts:[
      {v:'saudi', ar:'سعودي', en:'Saudi'}, {v:'expat', ar:'غير سعودي', en:'Non-Saudi'}]},
    {k:'sys', t:'sel', d:'new', ar:'نظام التأمينات (السعودية)', en:'Insurance system (Saudi)', opts:[
      {v:'new', ar:'النظام الجديد ١٤٤٥ (من ١ يوليو ٢٠٢٤)', en:'New 1445H system (from 1 July 2024)'},
      {v:'old', ar:'النظام القديم (له مدد اشتراك سابقة)', en:'Old system (prior contribution periods)'}]}
  ],
  compute(v){
    const basic = +v.basic || 0, housing = +v.housing || 0;
    if (!basic) return { err: t('zero') };
    let base, emp = 0, er = 0, rows = [], cur = 'SAR', tag = '';
    if (v.country === 'eg') {
      base = basic; cur = 'EGP';
      emp = base * 0.11; er = base * 0.1875;
      tag = L('مصر — ١١٪ موظف + ١٨٫٧٥٪ صاحب عمل','Egypt — 11% employee + 18.75% employer');
      rows = [
        [L('أجر الاشتراك التأميني','Contribution wage'), fmt(base)],
        [L('حصة الموظف ١١٪','Employee share 11%'), fmt(emp)],
        [L('حصة صاحب العمل ١٨٫٧٥٪','Employer share 18.75%'), fmt(er)],
        [L('إجمالي الاشتراك ٢٩٫٧٥٪','Total contribution 29.75%'), fmt(emp + er)],
        [L('الإجمالي السنوي','Yearly total'), fmt((emp + er) * 12)]
      ];
    } else {
      base = Math.min(basic + housing, 45000);
      if (v.nat === 'expat') {
        emp = 0; er = base * 0.02;
        tag = L('غير سعودي — ٢٪ أخطار مهنية على صاحب العمل','non-Saudi — 2% occupational hazards on the employer');
        rows = [
          [L('أجر الاشتراك (الأساسي + السكن بحد ٤٥٬٠٠٠)','Contribution wage (basic + housing, cap 45,000)'), fmt(base)],
          [L('حصة الموظف','Employee share'), '0'],
          [L('حصة صاحب العمل — أخطار مهنية ٢٪','Employer share — occupational hazards 2%'), fmt(er)],
          [L('الإجمالي الشهري','Monthly total'), fmt(emp + er)],
          [L('الإجمالي السنوي','Yearly total'), fmt((emp + er) * 12)]
        ];
      } else {
        const pen = v.sys === 'old' ? 9 : 10, saned = 0.75, haz = 2;
        emp = base * (pen + saned) / 100;
        er = base * (pen + saned + haz) / 100;
        tag = L('سعودي — ' + (pen + saned) + '٪ موظف + ' + (pen + saned + haz) + '٪ صاحب عمل', 'Saudi — ' + (pen + saned) + '% employee + ' + (pen + saned + haz) + '% employer');
        rows = [
          [L('أجر الاشتراك (الأساسي + السكن بحد ٤٥٬٠٠٠)','Contribution wage (basic + housing, cap 45,000)'), fmt(base)],
          [L('الموظف — معاشات ' + pen + '٪ + ساند ٠٫٧٥٪','Employee — pension ' + pen + '% + SANED 0.75%'), fmt(emp)],
          [L('صاحب العمل — معاشات ' + pen + '٪ + ساند ٠٫٧٥٪ + أخطار ٢٪','Employer — pension ' + pen + '% + SANED 0.75% + hazards 2%'), fmt(er)],
          [L('إجمالي الاشتراك الشهري','Total monthly contribution'), fmt(emp + er)],
          [L('الإجمالي السنوي','Yearly total'), fmt((emp + er) * 12)]
        ];
      }
    }
    return { amount: emp + er, cur, tag, rows,
      notes:[
        ['السعودية: أجر الاشتراك = الأساسي + بدل السكن، بحد أقصى ٤٥٬٠٠٠ ريال شهريًا.','Saudi Arabia: contribution wage = basic + housing, capped at SAR 45,000 a month.'],
        ['النظام الجديد ١٤٤٥ يرفع نسبة المعاشات نصف نقطة كل يوليو من ٢٠٢٥ حتى ٢٠٢٨ لتصل إلى ١١٪ لكل طرف؛ في ٢٠٢٦ النسبة ١٠٪.','The new 1445H system raises the pension rate by half a point each July from 2025 to 2028 until it reaches 11% per side; in 2026 it is 10%.'],
        ['ساند على السعوديين فقط (٠٫٧٥٪ من كل طرف)، والأخطار المهنية ٢٪ على صاحب العمل وحده لكل العاملين بما فيهم غير السعوديين.','SANED applies to Saudis only (0.75% each side); occupational hazards at 2% is paid by the employer alone for all workers, including non-Saudis.'],
        ['مصر: حصة الموظف ١١٪ وصاحب العمل ١٨٫٧٥٪ من أجر الاشتراك (قانون ١٤٨ لسنة ٢٠١٩)، ولأجر الاشتراك حد أدنى وأقصى يصدر بهما قرار وزاري ويُحدَّثان سنويًا.','Egypt: 11% employee and 18.75% employer of the contribution wage (Law 148/2019); the contribution wage has ministerial minimum and maximum limits updated yearly.'],
        ['هذه تكلفة تأمينات وليست ضريبة؛ رواتب السعودية لا تخضع لضريبة دخل، ومصر لها حساب ضريبة منفصل في حاسبة الراتب الصافي.','This is an insurance cost, not tax; Saudi salaries carry no income tax, and Egypt’s payroll tax is a separate calculator.']],
      cites:[cite('gosi_faq',['نسب الاشتراكات','Contribution rates']), cite('gosi_new',['النظام الجديد ١٤٤٥','New 1445H system']), cite('gosi_pdf',['الزيادة التدريجية','Gradual increase']), cite('eg_nosi',['قانون ١٤٨ لسنة ٢٠١٩','Law 148/2019'])] };
  }}
);

/* بيانات التسوية على حاسبتي نهاية الخدمة (تظهر في ورقة الطباعة فقط) */
['ksa-eos','eg-eos'].forEach(id => {
  const c = CALCS.find(x => x.id === id);
  if (!c) return;
  c.fields = c.fields.concat([
    { k:'empName', t:'text', info:true, d:'', ar:'اسم الموظف', en:'Employee name' },
    { k:'empEmployer', t:'text', info:true, d:'', ar:'اسم صاحب العمل', en:'Employer name' },
    { k:'empId', t:'text', info:true, d:'', ar:'رقم الهوية / الرقم القومي', en:'ID / national number' },
    { k:'empJob', t:'text', info:true, d:'', ar:'المسمى الوظيفي', en:'Job title' },
    { k:'empStart', t:'date', info:true, d:'', ar:'تاريخ بداية العمل', en:'Start date' }
  ]);
});

/* ---------- الرسم ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
const BANK = [['البنك','Bank','مصرف الراجحي','Al Rajhi Bank'],
              ['رقم الحساب','Account No.','077010010006080450838','077010010006080450838'],
              ['الآيبان (IBAN)','IBAN','SA62 8000 0856 6080 1045 0838','SA62 8000 0856 6080 1045 0838'],
              ['سويفت (SWIFT)','SWIFT','RJHISARI','RJHISARI']];
const NAV = [{ id:'home', ar:'الرئيسية', en:'Home' }].concat(
  CALCS.map(c => ({ id:c.id, ar:c.ar.title.split('—')[0].split(':')[0].trim(), en:c.en.title.split('—')[0].split(':')[0].trim() })),
  [{ id:'sources', ar:'المصادر', en:'Sources' }]);
const PAGE_ID = (document.documentElement.getAttribute('data-calc') || '').trim();
const pageHref = id => id === 'home' ? 'index.html' : id + '.html';
const store = {
  get(k, d) { try { const v = localStorage.getItem('hesba-' + k); return v || d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('hesba-' + k, v); } catch (e) {} }
};
state.lang = store.get('lang', 'ar') === 'en' ? 'en' : 'ar';
state.view = PAGE_ID || 'home';
state.standalone = !!PAGE_ID;

function renderNav(){
  const host = $('#nav .in'); if (!host) return;
  host.innerHTML = NAV.map(n =>
    '<a class="pill' + (state.view === n.id ? ' on' : '') + '" href="' + pageHref(n.id) + '">' + esc(L(n.ar, n.en)) + '</a>').join('');
}
function verBanner(){
  return '<div class="ver"><span>⚖️</span><div>'+L(
    '<b>نسخة القواعد:</b> السعودية — نظام العمل (م/٥١ وتعديلاته حتى م/٤٤ ١٤٤٦هـ) ونظام التأمينات ١٤٤٥هـ وضريبة القيمة المضافة ١٥٪. مصر — قانون العمل ١٤ لسنة ٢٠٢٥ (المعمول به من ١ سبتمبر ٢٠٢٥)، التأمينات ١٤٨ لسنة ٢٠١٩، الضريبة على الدخل ٩١ لسنة ٢٠٠٥ معدّلًا بـ٧ لسنة ٢٠٢٤، والقيمة المضافة ١٤٪ (٦٧ لسنة ٢٠١٦ معدّلًا بـ١٤٩ لسنة ٢٠٢٦). <b>آخر مراجعة: ١٥ ديسمبر ٢٠٢٦.</b>',
    '<b>Rule version:</b> Saudi Arabia — Labor Law (Royal Decree M/51, amendments through M/44 1446H), the 1445H Social Insurance Law and VAT at 15%. Egypt — Labor Law 14/2025 (in force 1 September 2025), Insurance Law 148/2019, Income Tax Law 91/2005 as amended by Law 7/2024, and VAT at 14% (Law 67/2016 as amended by Law 149/2026). <b>Last checked: 15 December 2026.</b>')+
    '</div></div>';
}
function renderHome(){
  const tiles = CALCS.map(c =>
    '<a class="tile" href="' + pageHref(c.id) + '"><span class="ic">' + c.ic + '</span>' +
    '<h3>' + esc(L(c.ar.title, c.en.title)) + '</h3><p>' + esc(L(c.ar.sub, c.en.sub)) + '</p></a>').join('');
  $('#app').innerHTML = verBanner()+
    '<div class="panel" style="margin-bottom:16px">'+
      '<h2>'+L('حاسبة الموظف: كل حقوقك في مكان واحد','The employee calculator: all your dues in one place')+'</h2>'+
      '<p class="lead">'+L('نهاية الخدمة، الراتب الصافي، التأمينات، الإجازات، البدلات، العمل الإضافي، ضريبة القيمة المضافة، مدة الخدمة، وحقوقك عند الاستقالة أو إنهاء العقد — للسعودية ومصر، عربي وإنجليزي، وكل رقم مربوط بنص القانون ومصدره الرسمي. كل حاسبة لها صفحتها ولينك خاص بيها تقدر تبعته.',
        'End of service, net salary, insurance, leave, allowances, overtime, VAT and service period, plus your rights on resignation or termination — for Saudi Arabia and Egypt, in Arabic and English, with every number tied to the law text and its official source. Every calculator has its own page and its own link you can share.')+'</p>'+
      '<div class="grid">'+tiles+'</div>'+
    '</div>'+
    '<div class="panel"><h2>'+L('إزاي بنحسب؟','How do we calculate?')+'</h2>'+
      '<ul class="notes">'+
      '<li>'+L('كل حاسبة بتوريك جدول التفصيل مش رقم واحد: الشريحة، النسبة، والمجموع.','Every calculator shows the breakdown, not a single number: band, rate and total.')+'</li>'+
      '<li>'+L('كل نتيجة جنبها المرجع (المادة ورقمها) ولينك المصدر الرسمي وتاريخ آخر مراجعة.','Each result carries its article reference, the official source link and the last-checked date.')+'</li>'+
      '<li>'+L('تقدر تاخد لينك النتيجة بنفس أرقامك، أو صورة جاهزة للمشاركة، أو ورقة PDF للتقديم.','You can take a result link with your own numbers, an image ready to share, or a PDF sheet to submit.')+'</li>'+
      '<li>'+L('الحاسبة إرشادية وليست استشارة قانونية؛ الخلاف على الأجر أو نوع العقد بيغيّر النتيجة، فراجع مختصًا.','The calculator is guidance, not legal advice; disputes over the wage or contract type change the result — consult a specialist.')+'</li>'+
      '</ul></div>'+
    supportBlock();
}
function supportBlock(){
  return '<section class="support" id="support"><h2>'+L('دعم الموقع','Support the site')+'</h2>'+
    '<p>'+L('الموقع مجاني وسيظل مجانيًا. دعمك تطوعي تمامًا وغير إلزامي، ويساعدنا على تحديث الأرقام كل ما يتغير قانون أو نسبة.','The site is free and will stay free. Support is entirely voluntary, and it helps us keep the numbers updated whenever a law or rate changes.')+'</p>'+
    '<div class="bank">'+BANK.map(r => '<div class="b"><span>'+esc(L(r[0],r[1]))+'</span><strong dir="ltr">'+esc(L(r[2],r[3]))+'</strong></div>').join('')+'</div></section>';
}

function fieldHtml(f){
  let ctl;
  if (f.t === 'sel') ctl = '<select id="f_'+f.k+'">'+f.opts.map(o =>
      '<option value="'+o.v+'"'+(o.v===f.d?' selected':'')+'>'+esc(L(o.ar,o.en))+'</option>').join('')+'</select>';
  else if (f.t === 'date') ctl = '<input type="date" id="f_'+f.k+'" value="'+esc(f.d||'')+'">';
  else if (f.t === 'text') ctl = '<input type="text" id="f_'+f.k+'" value="'+esc(f.d||'')+'">';
  else ctl = '<input type="number" inputmode="decimal" min="0" id="f_'+f.k+'" value="'+f.d+'">';
  return '<div class="field"><label for="f_'+f.k+'">'+esc(L(f.ar,f.en))+'</label>'+ctl+
    (f.hint ? '<span class="hint">'+esc(L(f.hint[0],f.hint[1]))+'</span>' : '')+'</div>';
}
function renderCalc(id){
  const c = CALCS.find(x => x.id === id);
  if (!c) { renderHome(); return; }
  const info = c.fields.filter(f => f.info), main = c.fields.filter(f => !f.info);
  $('#app').innerHTML = '<div class="panel">'+
    (state.standalone ? '' : '<h2>'+esc(L(c.ar.title,c.en.title))+'</h2><p class="lead">'+esc(L(c.ar.sub,c.en.sub))+'</p>')+
    '<div class="fields">'+main.map(fieldHtml).join('')+'</div>'+
    (info.length ? '<details class="settle"><summary>'+esc(t('settleInfo'))+'</summary><div class="fields">'+info.map(fieldHtml).join('')+'</div></details>' : '')+
    '<div class="actions"><button class="btn" id="calcBtn">'+t('calc')+'</button>'+
    '<a class="btn ghost" href="index.html">'+t('home')+'</a></div>'+
    '<div id="out"></div></div>'+
    '<div style="height:18px"></div>'+verBanner();
  const btn = $('#calcBtn'); if (btn) btn.onclick = () => run(c);
  c.fields.forEach(f => { const el = document.getElementById('f_'+f.k); if (el) { el.addEventListener('input', () => run(c)); el.addEventListener('change', () => run(c)); } });
  const p = loadParams();
  if (p) Object.keys(p).forEach(k => { const el = document.getElementById('f_'+k); if (el) el.value = p[k]; });
  run(c);
}
function loadParams(){
  try {
    const q = new URLSearchParams(location.search).get('p');
    if (!q) return null;
    const o = JSON.parse(q);
    return (o && typeof o === 'object') ? o : null;
  } catch (e) { return null; }
}
function readValues(c){
  const v = {};
  c.fields.forEach(f => {
    const el = document.getElementById('f_'+f.k);
    if (!el) { v[f.k] = f.d; return; }
    v[f.k] = (f.t === 'sel' || f.t === 'date' || f.t === 'text') ? el.value : (parseFloat(el.value) || 0);
  });
  return v;
}
function run(c){
  const v = readValues(c);
  const r = c.compute(v);
  const out = $('#out'); if (!out) return;
  if (r.err) { out.innerHTML = '<div class="result"><p class="errmsg">'+esc(r.err)+'</p></div>'; return; }
  const rows = r.rows.map(row => row.length === 3
    ? '<tr><td>'+esc(L(row[0],row[1]))+'</td><td class="n">'+esc(row[2])+'</td></tr>'
    : '<tr><td>'+esc(row[0])+'</td><td class="n">'+esc(row[1])+'</td></tr>').join('');
  const extra = r.extra && r.extra.length
    ? '<table class="brk"><thead><tr><th>'+L('شريحة الضريبة','Tax band')+'</th><th>'+t('amount')+'</th></tr></thead><tbody>'+
      r.extra.map(b => '<tr><td dir="ltr">'+esc(b[0])+'</td><td class="n">'+esc(b[1])+'</td></tr>').join('')+'</tbody></table>' : '';
  const bigText = r.bigText != null ? r.bigText : fmt(r.amount);
  const unitText = r.unitText != null ? r.unitText : curLabel(r.cur);
  const tagText = Array.isArray(r.tag) ? L(r.tag[0], r.tag[1]) : String(r.tag || '');
  const checked = c.checked || CHECKED;
  out.innerHTML = '<div class="result"><div class="big"><span class="amt">'+esc(bigText)+'</span>'+
    '<span class="cur">'+esc(unitText)+'</span><span class="tag">'+esc(tagText)+'</span></div>'+
    '<table class="brk"><thead><tr><th>'+t('item')+'</th><th>'+t('value')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
    extra+
    '<div class="share-row">'+
      '<button class="btn sm" id="shareLink" type="button">🔗 '+esc(t('shareLink'))+'</button>'+
      '<button class="btn sm ghost" id="shareImg" type="button">🖼️ '+esc(t('shareImg'))+'</button>'+
      '<button class="btn sm ghost" id="printPdf" type="button">🖨️ '+esc(t('printPdf'))+'</button>'+
    '</div><div id="shareMsg" class="share-msg"></div>'+
    '<div class="blk">'+t('notes')+'</div>'+
    '<ul class="notes">'+r.notes.map(n => '<li>'+esc(L(n[0],n[1]))+'</li>').join('')+'</ul>'+
    '<div class="blk">'+t('refs')+'</div>'+
    '<div class="cites">'+r.cites.map(ci =>
      '<div class="cite"><a href="'+ci.name.url+'" target="_blank" rel="noopener">'+esc(L(ci.name.ar,ci.name.en))+'</a> — '+esc(ci.art)+
      (ci.note ? ' · '+esc(ci.note) : '')+' · <span style="color:#5b6b86">'+t('checked')+': '+checked+'</span></div>').join('')+
    '</div></div>';
  wire(c, v, r);
  try { printSheet(c, v, r); } catch (e) {}
}
function shareUrl(c, v){
  const o = {}; c.fields.forEach(f => { if (!f.info) o[f.k] = v[f.k]; });
  return location.origin + location.pathname + '?p=' + encodeURIComponent(JSON.stringify(o));
}
function wire(c, v, r){
  const b1 = $('#shareLink'), b2 = $('#shareImg'), b3 = $('#printPdf');
  if (b1) b1.onclick = () => {
    const url = shareUrl(c, v), msg = $('#shareMsg');
    msg.innerHTML = '<div class="sharelbl">'+esc(t('copied'))+'</div><input class="shareinp" readonly value="'+esc(url)+'">';
    const inp = msg.querySelector('input');
    if (inp) { try { inp.focus(); inp.select(); } catch (e) {} }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).catch(() => { try { document.execCommand('copy'); } catch (e) {} });
    else { try { document.execCommand('copy'); } catch (e) {} }
  };
  if (b2) b2.onclick = () => resultImage(c, v, r);
  if (b3) b3.onclick = () => { printSheet(c, v, r); setTimeout(() => window.print(), 80); };
}
function wrapText(g, text, x, y, maxW, lh, rtl){
  const words = String(text).split(' ');
  let line = '', lines = [];
  words.forEach(w => {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  });
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((ln, i) => g.fillText(ln, x, y + i * lh));
  return y + (lines.length - 1) * lh;
}
function resultImage(c, v, r){
  const W = 1080, H = 1350, P = 72;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const rtl = state.lang === 'ar';
  try { g.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {}
  const ax = rtl ? W - P : P;
  g.fillStyle = '#f8f5ec'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#101c31'; g.fillRect(0, 0, W, 230);
  g.textAlign = rtl ? 'right' : 'left';
  g.fillStyle = '#ffffff'; g.font = 'bold 62px system-ui,"Segoe UI",Tahoma,sans-serif';
  g.fillText('حسبة', ax, 112);
  g.fillStyle = '#9fb0cc'; g.font = '30px system-ui,Tahoma,sans-serif';
  g.fillText(rtl ? 'HESBA · حاسبة الموظف' : 'HESBA · employee calculator', ax, 170);
  g.fillStyle = '#101c31'; g.font = 'bold 42px system-ui,Tahoma,sans-serif';
  const ty = wrapText(g, L(c.ar.title, c.en.title), ax, 330, W - 2*P, 56, rtl);
  const bigText = r.bigText != null ? r.bigText : fmt(r.amount);
  const unitText = r.unitText != null ? r.unitText : curLabel(r.cur);
  g.fillStyle = '#0f7a4d'; g.font = 'bold 92px system-ui,Tahoma,sans-serif';
  g.fillText(bigText, ax, Math.max(ty + 120, 470));
  g.fillStyle = '#101c31'; g.font = '32px system-ui,Tahoma,sans-serif';
  g.fillText(unitText + ' · ' + (Array.isArray(r.tag) ? L(r.tag[0], r.tag[1]) : String(r.tag || '')), ax, Math.max(ty + 175, 525));
  let y = Math.max(ty + 270, 640);
  r.rows.slice(0, 8).forEach(row => {
    const label = row.length === 3 ? L(row[0], row[1]) : row[0];
    const val = row.length === 3 ? row[2] : row[1];
    g.fillStyle = '#e2dbc7'; g.fillRect(P, y - 40, W - 2*P, 2);
    g.font = '30px system-ui,Tahoma,sans-serif'; g.fillStyle = '#3a4a63';
    g.textAlign = rtl ? 'right' : 'left'; g.fillText(String(label), ax, y);
    g.font = 'bold 30px system-ui,Tahoma,sans-serif'; g.fillStyle = '#101c31';
    g.textAlign = rtl ? 'left' : 'right'; g.fillText(String(val), rtl ? P : W - P, y);
    y += 64;
  });
  g.fillStyle = '#101c31'; g.fillRect(0, H - 150, W, 150);
  g.textAlign = rtl ? 'right' : 'left';
  g.fillStyle = '#ffffff'; g.font = 'bold 32px system-ui,Tahoma,sans-serif';
  g.fillText('hesba.itqan-ifrs.com', ax, H - 88);
  g.fillStyle = '#9fb0cc'; g.font = '26px system-ui,Tahoma,sans-serif';
  g.fillText(L('آخر مراجعة: ', 'Last checked: ') + (c.checked || CHECKED), ax, H - 44);
  cv.toBlob(b => {
    if (!b) return;
    try {
      const file = new File([b], 'hesba-result.png', { type:'image/png' });
      if (navigator.canShare && navigator.canShare({ files:[file] }) && navigator.share) {
        navigator.share({ files:[file], title: L(c.ar.title, c.en.title) }).catch(() => {});
        return;
      }
    } catch (e) {}
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'hesba-result.png';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, 'image/png');
}
function printSheet(c, v, r){
  let host = document.getElementById('printArea');
  if (!host) { host = document.createElement('div'); host.id = 'printArea'; document.body.appendChild(host); }
  const isEos = /-eos$/.test(c.id);
  const info = c.fields.filter(f => f.info).map(f => [L(f.ar, f.en), v[f.k] ? String(v[f.k]) : '—']);
  const inputs = c.fields.filter(f => !f.info).map(f => {
    let val = v[f.k];
    if (f.t === 'sel') { const o = f.opts.find(x => x.v === v[f.k]); val = o ? L(o.ar, o.en) : v[f.k]; }
    else if (f.t === 'num') val = fmt(val);
    return [L(f.ar, f.en), String(val == null ? '' : val)];
  });
  const rows = r.rows.map(row => row.length === 3 ? [L(row[0], row[1]), row[2]] : [row[0], row[1]]);
  const bigText = r.bigText != null ? r.bigText : fmt(r.amount);
  const unitText = r.unitText != null ? r.unitText : curLabel(r.cur);
  const tbl = (arr) => '<table class="pt"><tbody>' + arr.map(x => '<tr><td>'+esc(x[0])+'</td><td class="pn">'+esc(x[1])+'</td></tr>').join('') + '</tbody></table>';
  host.innerHTML =
    '<div class="phead"><div><b>حسبة HESBA</b> — hesba.itqan-ifrs.com</div><div>' + esc(t('date')) + ': ' + esc(new Date().toLocaleDateString(state.lang === 'ar' ? 'ar-EG' : 'en-GB')) + '</div></div>' +
    '<h1 class="ptitle">' + esc(isEos ? t('settlement') : L('نتيجة الحساب','Calculation result')) + '</h1>' +
    '<h2 class="psub">' + esc(L(c.ar.title, c.en.title)) + '</h2>' +
    (info.length ? '<h3>' + esc(L('بيانات الموظف وصاحب العمل','Employee and employer')) + '</h3>' + tbl(info) : '') +
    '<h3>' + esc(L('بيانات الحساب','Calculation inputs')) + '</h3>' + tbl(inputs) +
    '<h3>' + esc(L('التفصيل','Breakdown')) + '</h3>' + tbl(rows) +
    '<div class="ptotal"><span>' + esc(L('الإجمالي المستحق','Total due')) + '</span><b>' + esc(bigText) + ' ' + esc(unitText) + '</b></div>' +
    '<h3>' + esc(t('refs')) + '</h3><ul class="pnotes">' + r.cites.map(ci => '<li>'+esc(L(ci.name.ar, ci.name.en))+' — '+esc(ci.art)+' · '+esc(ci.name.url)+'</li>').join('') + '</ul>' +
    '<ul class="pnotes">' + r.notes.slice(0, 2).map(n => '<li>'+esc(L(n[0], n[1]))+'</li>').join('') + '</ul>' +
    '<div class="psig"><div>' + esc(t('signature')) + '<br><br>______________</div><div>' + esc(t('signature2')) + '<br><br>______________</div></div>' +
    '<div class="pfoot">' + esc(L('ورقة إرشادية صادرة من حسبة — نسخة القواعد وتاريخ المراجعة مذكوران في المصادر. الحساب إرشادي وليس استشارة قانونية.',
      'Guidance sheet generated by HESBA — rule version and review date are listed in the sources. The calculation is guidance, not legal advice.')) + '<br>' + esc(t('checked')) + ': ' + esc(c.checked || CHECKED) + '</div>';
}
function renderSources(){
  const rows = Object.keys(SRC).map(k => {
    const s = SRC[k];
    return '<tr><td>'+esc(L(s.ar,s.en))+'</td><td dir="ltr"><a href="'+s.url+'" target="_blank" rel="noopener">'+esc(s.url.replace(/^https?:\/\//,'').slice(0,46))+'…</a></td><td>'+CHECKED+'</td></tr>';
  }).join('');
  $('#app').innerHTML = verBanner()+'<div class="panel"><h2>'+t('sources')+'</h2>'+
    '<p class="lead">'+L('كل مصدر هنا رسمي: منصة التشريعات السعودية وهيئة الخبراء، وزارة الموارد البشرية، التأمينات الاجتماعية (GOSI)، هيئة الزكاة والضريبة والجمارك، مصلحة الضرائب المصرية، والهيئة القومية للتأمين الاجتماعي.',
      'Every source here is official: the Saudi legislation portal and Bureau of Experts, HRSD, GOSI, ZATCA, the Egyptian Tax Authority and NOSI.')+'</p>'+
    '<table class="src"><thead><tr><th>'+L('المصدر','Source')+'</th><th>'+L('الرابط','Link')+'</th><th>'+t('checked')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
    '<div style="margin-top:16px" class="cite">'+L('لو تغيّر رقم في قانون أو نسبة في التأمينات، الحاسبة بتتحدث وتاريخ المراجعة بيتغيّر معاها. الأرقام هنا مطابقة للنصوص المنشورة في التواريخ المذكورة.',
      'If a figure in a law or an insurance rate changes, the calculator is updated and the review date changes with it. The figures match the texts published on the dates shown.')+'</div></div>';
}
function render(){
  const html = document.documentElement;
  html.lang = state.lang; html.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  html.setAttribute('data-lang', state.lang);
  document.querySelectorAll('[data-ar][data-en]').forEach(el => {
    const v = el.getAttribute('data-' + state.lang);
    if (v != null) el.textContent = v;
  });
  const tt = html.getAttribute('data-title-' + state.lang);
  if (tt) document.title = tt;
  const hp = document.querySelector('.hero'); if (hp) hp.innerHTML = HERO[state.lang];
  const bs = document.querySelector('.hd h1 small');
  if (bs) bs.textContent = state.lang === 'ar' ? 'HESBA · حاسبة الموظف' : 'HESBA · Employee calculator';
  const lb = document.getElementById('langBtn');
  if (lb) lb.textContent = state.lang === 'ar' ? 'English' : 'العربية';
  const fn = document.getElementById('footNote');
  if (fn) fn.textContent = state.lang === 'ar' ? 'الموقع مجاني — الحسابات إرشادية وليست استشارة قانونية' : 'Free site — calculations are guidance, not legal advice';
  renderNav();
  if (state.view === 'home') renderHome();
  else if (state.view === 'sources') renderSources();
  else renderCalc(state.view);
}
const langBtn = document.getElementById('langBtn');
if (langBtn) langBtn.onclick = () => {
  const cur = (state.view !== 'home' && state.view !== 'sources') ? CALCS.find(x => x.id === state.view) : null;
  const kept = cur ? readValues(cur) : null;
  state.lang = state.lang === 'ar' ? 'en' : 'ar';
  store.set('lang', state.lang);
  render();
  if (cur && kept) {
    Object.keys(kept).forEach(k => { const el = document.getElementById('f_' + k); if (el) el.value = kept[k]; });
    run(cur);
  }
};
render();
