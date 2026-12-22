(() => {
  const t=(en,ar)=>document.documentElement.lang==='ar'?ar:en;
  const field=id=>document.getElementById('imp-'+id);
  const fields=['value','agent','registered','date'].map(field);
  const out=field('result');
  function render(){
    const [raw,agent,registered,date]=fields.map(e=>e.value.trim());
    const amount=raw.replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632))
      .replace(/٫/g,'.').replace(/٬/g,',');
    const invalid=amount&&!/^(?:\d{1,11}|\d{1,3}(?:,\d{3}){1,3})(?:\.\d{1,2})?$/.test(amount);
    const [whole,frac='']=amount.replaceAll(',','').split('.');
    const fils=Number(whole)*100+Number(frac.padEnd(2,'0'));
    const issues=[];
    if(invalid||amount&&fils<=0){
      out.textContent=t('Enter a positive customs value with up to two decimals.','أدخل قيمة جمركية موجبة بمنزلتين عشريتين كحدّ أقصى.');
      return;
    }
    if(fils>100000)issues.push(t('Customs value exceeds AED 1,000.','القيمة الجمركية تتجاوز 1,000 درهم.'));
    if(agent==='no')issues.push(t('No qualifying import agent.','الاستيراد خارج نطاق الوكالة المحددة.'));
    if(registered==='no')issues.push(t('The clearance agent was not VAT registered.','وكيل التخليص غير مسجّل للضريبة.'));
    if(date&&(!/^\d{4}-/.test(date)||date>'2027-06-30'))issues.push(t('Clearance is after 30 June 2027.','الإفراج بعد 30 يونيو 2027.'));
    if(issues.length)out.textContent=t('This exclusion does not fit. ','لا ينطبق هذا الاستثناء. ')+issues.join(' ');
    else if(!amount||!date||agent!=='yes'||registered!=='yes')out.textContent=t('Complete the four fields or try the example. Unknown details need review.','أكمل الإجابات الأربع أو جرّب المثال. أي معلومة غير مؤكدة تحتاج إلى مراجعة.');
    else if(date<'2026-01-01')out.textContent=t('This date predates Decision 269 of 2026. Check the rules in force at clearance.','التاريخ يسبق القرار 269 لسنة 2026. راجع القواعد السارية عند الإفراج.');
    else out.textContent=t('The stated conditions match. Verify the decision was in force on that date before applying the exclusion.','الشروط المدخلة متحققة. تأكّد من سريان القرار في ذلك التاريخ قبل اعتماد الاستثناء.');
  }
  function load(values){fields.forEach((f,i)=>{f.value=values[i]||'';});render();}
  fields.forEach(f=>f.addEventListener('input',render));
  field('demo').onclick=()=>load(['1000','yes','yes','2027-06-30']);
  field('clear').onclick=()=>load([]);
  render();
})();
