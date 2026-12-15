/* حسبة — HESBA  |  حاسبة الموظف: نهاية الخدمة، الراتب، التأمينات، الإجازات، الإضافي، الإشعار
   نسخة القواعد وتاريخ المراجعة ظاهرة في كل نتيجة وفي قسم المصادر. */
'use strict';
const CHECKED = '2026-12-15';
const state = { lang: 'ar', view: 'home' };
const T = {
  ar: { home:'الرئيسية', sources:'المصادر ونسخة القواعد', support:'دعم الموقع', calc:'احسب',
        result:'النتيجة', amount:'المبلغ', item:'البند', value:'القيمة', notes:'ملاحظات مهمة',
        refs:'المرجع القانوني', checked:'آخر مراجعة', free:'الموقع مجاني',
        neterr:'اكتب المبالغ بالأرقام.', zero:'اكتب مبلغًا أكبر من صفر.',
        cur_sar:'ريال سعودي', cur_egp:'جنيه مصري', day:'يوم', month:'شهر' },
  en: { home:'Home', sources:'Sources & rule version', support:'Support the site', calc:'Calculate',
        result:'Result', amount:'Amount', item:'Item', value:'Value', notes:'Important notes',
        refs:'Legal reference', checked:'Last checked', free:'This site is free',
        neterr:'Enter amounts as numbers.', zero:'Enter an amount greater than zero.',
        cur_sar:'Saudi riyal', cur_egp:'Egyptian pound', day:'day', month:'month' }
};
const HERO={ar:'كل فلوسك وحقوقك في مكان واحد: <b>نهاية الخدمة، الراتب الصافي، التأمينات، الإجازات، البدلات، العمل الإضافي، وحقوقك عند الاستقالة</b> — للسعودية ومصر، عربي وإنجليزي، وكل رقم مربوط بنص القانون ومصدره الرسمي وتاريخ مراجعته.',en:'All your money and rights in one place: <b>end of service, net salary, insurance, leave, allowances, overtime and your rights on resignation</b> — for Saudi Arabia and Egypt, in Arabic and English, with every number tied to the law text and its official source.'};
const t = k => T[state.lang][k];
const L = (ar, en) => state.lang === 'ar' ? ar : en;
const fmt = n => (isFinite(n) ? n : 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const curLabel = c => c === 'SAR' ? t('cur_sar') : t('cur_egp');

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
              url:'https://www.nosi.gov.eg/' }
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

/* ---------- الحاسبات ---------- */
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

/* ---------- الرسم ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
const BANK = [['البنك','Bank','مصرف الراجحي','Al Rajhi Bank'],
              ['رقم الحساب','Account No.','077010010006080450838','077010010006080450838'],
              ['الآيبان (IBAN)','IBAN','SA62 8000 0856 6080 1045 0838','SA62 8000 0856 6080 1045 0838'],
              ['سويفت (SWIFT)','SWIFT','RJHISARI','RJHISARI']];
const NAV = [{ id:'home', ar:'الرئيسية', en:'Home' }].concat(
  CALCS.map(c => ({ id:c.id, ar:c.ar.title.split('—')[0].trim(), en:c.en.title.split('—')[0].trim() })),
  [{ id:'sources', ar:'المصادر', en:'Sources' }]);

function renderNav(){
  $('#nav .in').innerHTML = NAV.map(n =>
    '<button data-go="'+n.id+'" class="'+(state.view===n.id?'on':'')+'">'+esc(L(n.ar,n.en))+'</button>').join('');
  $('#nav .in').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.go));
}
function go(v){ state.view = v; render(); window.scrollTo({ top:0, behavior:'smooth' }); }

function verBanner(){
  return '<div class="ver"><span>⚖️</span><div>'+L(
    '<b>نسخة القواعد:</b> السعودية — نظام العمل (م/٥١ وتعديلاته حتى م/٤٤ ١٤٤٦هـ) ونظام التأمينات ١٤٤٥هـ. مصر — قانون العمل ١٤ لسنة ٢٠٢٥ (المعمول به من ١ سبتمبر ٢٠٢٥)، التأمينات ١٤٨ لسنة ٢٠١٩، الضريبة على الدخل ٩١ لسنة ٢٠٠٥ معدّلًا بـ٧ لسنة ٢٠٢٤. <b>آخر مراجعة: ١٥ ديسمبر ٢٠٢٦.</b>',
    '<b>Rule version:</b> Saudi Arabia — Labor Law (Royal Decree M/51, amendments through M/44 1446H) and the 1445H Social Insurance Law. Egypt — Labor Law 14/2025 (in force 1 September 2025), Insurance Law 148/2019, Income Tax Law 91/2005 as amended by Law 7/2024. <b>Last checked: 15 December 2026.</b>')+
    '</div></div>';
}

function renderHome(){
  const tiles = CALCS.map(c =>
    '<div class="tile" data-go="'+c.id+'"><span class="ic">'+c.ic+'</span>'+
    '<h3>'+esc(L(c.ar.title,c.en.title))+'</h3><p>'+esc(L(c.ar.sub,c.en.sub))+'</p></div>').join('');
  $('#app').innerHTML = verBanner()+
    '<div class="panel" style="margin-bottom:16px">'+
      '<h2>'+L('حاسبة الموظف: كل حقوقك في مكان واحد','The employee calculator: all your dues in one place')+'</h2>'+
      '<p class="lead">'+L('نهاية الخدمة، الراتب الصافي، التأمينات، الإجازات، البدلات، العمل الإضافي، وحقوقك عند الاستقالة أو إنهاء العقد — للسعودية ومصر، عربي وإنجليزي، وكل رقم مربوط بنص القانون ومصدره الرسمي.',
        'End of service, net salary, insurance, leave, allowances, overtime and your rights on resignation or termination — for Saudi Arabia and Egypt, in Arabic and English, with every number tied to the law text and its official source.')+'</p>'+
      '<div class="grid">'+tiles+'</div>'+
    '</div>'+
    '<div class="panel"><h2>'+L('إزاي بنحسب؟','How do we calculate?')+'</h2>'+
      '<ul class="notes">'+
      '<li>'+L('كل حاسبة بتوريك جدول التفصيل مش رقم واحد: الشريحة، النسبة، والمجموع.','Every calculator shows the breakdown, not a single number: band, rate and total.')+'</li>'+
      '<li>'+L('كل نتيجة جنبها المرجع (المادة ورقمها) ولينك المصدر الرسمي وتاريخ آخر مراجعة.','Each result carries its article reference, the official source link and the last-checked date.')+'</li>'+
      '<li>'+L('الحاسبة إرشادية وليست استشارة قانونية؛ الخلاف على الأجر أو نوع العقد بيغيّر النتيجة، فراجع مختصًا.','The calculator is guidance, not legal advice; disputes over the wage or contract type change the result — consult a specialist.')+'</li>'+
      '</ul></div>'+
    supportBlock();
  bindTiles();
}
function bindTiles(){ document.querySelectorAll('[data-go]').forEach(n => n.onclick = () => go(n.dataset.go)); }

function supportBlock(){
  return '<section class="support" id="support"><h2>'+L('دعم الموقع','Support the site')+'</h2>'+
    '<p>'+L('الموقع مجاني وسيظل مجانيًا. دعمك تطوعي تمامًا وغير إلزامي، ويساعدنا على تحديث الأرقام كل ما يتغير قانون أو نسبة.','The site is free and will stay free. Support is entirely voluntary, and it helps us keep the numbers updated whenever a law or rate changes.')+'</p>'+
    '<div class="bank">'+BANK.map(r => '<div class="b"><span>'+esc(L(r[0],r[1]))+'</span><strong dir="ltr">'+esc(L(r[2],r[3]))+'</strong></div>').join('')+'</div></section>';
}

function renderCalc(id){
  const c = CALCS.find(x => x.id === id);
  const fields = c.fields.map(f => {
    let ctl;
    if (f.t === 'sel') ctl = '<select id="f_'+f.k+'">'+f.opts.map(o =>
        '<option value="'+o.v+'"'+(o.v===f.d?' selected':'')+'>'+esc(L(o.ar,o.en))+'</option>').join('')+'</select>';
    else ctl = '<input type="number" inputmode="decimal" min="0" id="f_'+f.k+'" value="'+f.d+'">';
    return '<div class="field"><label for="f_'+f.k+'">'+esc(L(f.ar,f.en))+'</label>'+ctl+
      (f.hint ? '<span class="hint">'+esc(L(f.hint[0],f.hint[1]))+'</span>' : '')+'</div>';
  }).join('');
  $('#app').innerHTML = '<div class="panel"><h2>'+esc(L(c.ar.title,c.en.title))+'</h2>'+
    '<p class="lead">'+esc(L(c.ar.sub,c.en.sub))+'</p>'+
    '<div class="fields">'+fields+'</div>'+
    '<div class="actions"><button class="btn" id="calcBtn">'+t('calc')+'</button>'+
    '<button class="btn ghost" data-go="home">'+t('home')+'</button></div>'+
    '<div id="out"></div></div>'+
    '<div style="height:18px"></div>'+verBanner();
  $('#calcBtn').onclick = () => run(c);
  bindTiles();
  run(c);
}

function run(c){
  const v = {};
  c.fields.forEach(f => { const el = document.getElementById('f_'+f.k); v[f.k] = f.t === 'sel' ? el.value : (parseFloat(el.value)||0); });
  const r = c.compute(v);
  const out = $('#out');
  if (r.err) { out.innerHTML = '<div class="result"><p style="color:#a3271f;font-weight:700">'+esc(r.err)+'</p></div>'; return; }
  const rows = r.rows.map(row => row.length === 3
    ? '<tr><td>'+esc(L(row[0],row[1]))+'</td><td class="n">'+esc(row[2])+'</td></tr>'
    : '<tr><td>'+esc(row[0])+'</td><td class="n">'+esc(row[1])+'</td></tr>').join('');
  const extra = r.extra && r.extra.length
    ? '<table class="brk"><thead><tr><th>'+L('شريحة الضريبة','Tax band')+'</th><th>'+t('amount')+'</th></tr></thead><tbody>'+
      r.extra.map(b => '<tr><td dir="ltr">'+esc(b[0])+'</td><td class="n">'+esc(b[1])+'</td></tr>').join('')+'</tbody></table>' : '';
  out.innerHTML = '<div class="result"><div class="big"><span class="amt">'+fmt(r.amount)+'</span>'+
    '<span class="cur">'+curLabel(r.cur)+'</span><span class="tag">'+esc(L(r.tag[0],r.tag[1]))+'</span></div>'+
    '<table class="brk"><thead><tr><th>'+t('item')+'</th><th>'+t('value')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
    extra+
    '<div style="margin-top:14px;font-weight:800;color:#101c31">'+t('notes')+'</div>'+
    '<ul class="notes">'+r.notes.map(n => '<li>'+esc(L(n[0],n[1]))+'</li>').join('')+'</ul>'+
    '<div style="margin-top:14px;font-weight:800;color:#101c31">'+t('refs')+'</div>'+
    '<div class="cites">'+r.cites.map(ci =>
      '<div class="cite"><b>'+esc(ci.name.ar === undefined ? '' : '')+'</b>'+
      '<a href="'+ci.name.url+'" target="_blank" rel="noopener">'+esc(L(ci.name.ar,ci.name.en))+'</a> — '+esc(ci.art)+
      (ci.note ? ' · '+esc(ci.note) : '')+' · <span style="color:#5b6b86">'+t('checked')+': '+CHECKED+'</span></div>').join('')+
    '</div></div>';
}

function renderSources(){
  const rows = Object.keys(SRC).map(k => {
    const s = SRC[k];
    return '<tr><td>'+esc(L(s.ar,s.en))+'</td><td dir="ltr"><a href="'+s.url+'" target="_blank" rel="noopener">'+esc(s.url.replace(/^https?:\/\//,'').slice(0,46))+'…</a></td><td>'+CHECKED+'</td></tr>';
  }).join('');
  $('#app').innerHTML = verBanner()+'<div class="panel"><h2>'+t('sources')+'</h2>'+
    '<p class="lead">'+L('كل مصدر هنا رسمي: منصة التشريعات السعودية وهيئة الخبراء، وزارة الموارد البشرية، التأمينات الاجتماعية (GOSI)، مصلحة الضرائب المصرية، والهيئة القومية للتأمين الاجتماعي.',
      'Every source here is official: the Saudi legislation portal and Bureau of Experts, HRSD, GOSI, the Egyptian Tax Authority and NOSI.')+'</p>'+
    '<table class="src"><thead><tr><th>'+L('المصدر','Source')+'</th><th>'+L('الرابط','Link')+'</th><th>'+t('checked')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
    '<div style="margin-top:16px" class="cite">'+L('لو تغيّر رقم في قانون أو نسبة في التأمينات، الحاسبة بتتحدث وتاريخ المراجعة بيتغيّر معاها. الأرقام هنا مطابقة للنصوص المنشورة في التواريخ المذكورة.',
      'If a figure in a law or an insurance rate changes, the calculator is updated and the review date changes with it. The figures match the texts published on the dates shown.')+'</div></div>';
}

function render(){
  document.documentElement.lang = state.lang === 'ar' ? 'ar' : 'en';
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.setAttribute('data-lang', state.lang);
  $('#langBtn').textContent = state.lang === 'ar' ? 'English' : 'العربية';
  const hp = document.querySelector('.hero'); if (hp) hp.innerHTML = HERO[state.lang];
  const bs = document.querySelector('.hd h1 small'); if (bs) bs.textContent = state.lang === 'ar' ? 'HESBA · حاسبة الموظف' : 'HESBA · Employee calculator';
  const fn = document.getElementById('footNote'); if (fn) fn.textContent = state.lang === 'ar' ? 'الموقع مجاني — الحسابات إرشادية وليست استشارة قانونية' : 'Free site — calculations are guidance, not legal advice';
  document.title = state.lang === 'ar' ? 'حسبة — حاسبة الموظف: نهاية الخدمة والراتب والتأمينات | HESBA' : 'HESBA — employee calculator: end of service, salary, insurance';
  renderNav();
  if (state.view === 'home') renderHome();
  else if (state.view === 'sources') renderSources();
  else renderCalc(state.view);
  const f = document.querySelector('footer.net');
  if (f) f.innerHTML = '<b>'+L('شبكة إتقان','Itqan network')+'</b>'+
    ['<a href="https://itqan-ifrs.com/">IFRS</a>','<a href="https://elsayed1334.github.io/zomala/">SOCPA</a>',
     '<a href="https://elsayed1334.github.io/itqan-quiz/">Quiz</a>','<a href="https://elsayed1334.github.io/mizan/">Mizan</a>',
     '<a href="https://elsayed1334.github.io/rafiq/">Rafiq</a>','<a href="https://elsayed1334.github.io/wazaef/">MIHNA</a>',
     '<a href="https://elsayed1334.github.io/itqan-net/">'+L('كل المواقع','All sites')+'</a>'].join('<span style="color:#c9a22788">·</span>');
}
$('#langBtn').onclick = () => { state.lang = state.lang === 'ar' ? 'en' : 'ar'; render(); };
render();
