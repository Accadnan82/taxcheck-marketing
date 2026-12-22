(() => {
  const el=id=>document.getElementById('tw-'+id);
  const ar=document.documentElement.lang==='ar';
  const t=(en,arabic)=>ar?arabic:en;
  const amount=s=>{
    const v=s.trim().replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/٫/g,'.').replace(/٬/g,',');
    if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(v))return null;
    const [whole,fraction='']=v.replaceAll(',','').split('.');
    return whole.length<=11?Number(whole)*100+Number(fraction.padEnd(2,'0')):null;
  };
  const format=f=>'<bdi dir="ltr">'+(f/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>';
  const vat=f=>Math.floor((f+10)/20);
  const row=(label,n)=>'<div class="tw-row"><span>'+label+'</span>'+format(n)+'</div>';
  function render(){
    const out=el('result'), date=el('date').value, method=el('method').value;
    const net=amount(el('net').value),prior=amount(el('prior').value);
    out.replaceChildren();
    if(!date||!/^\d{4}-/.test(date)||!net||prior===null){
      out.textContent=t('Enter a date, a positive purchase and a prior total of zero or more. Use up to two decimals.','أدخل تاريخاً وقيمة شراء موجبة ومجموعاً سابقاً لا يقل عن صفر، بمنزلتين عشريتين كحد أقصى.');
      return;
    }
    const tax=vat(net),gross=net+tax;
    let message='',extra='';
    if(date<'2027-01-01')message=t('This supply predates Decision 256. Check the rules in force on that date.','التوريد سابق لسريان القرار 256. راجع القواعد المطبقة في تاريخه.');
    else if(method==='bank')message=t('This documented transfer is outside the cash test. Keep evidence and check the other recovery conditions.','هذا التحويل الموثق خارج فحص السداد النقدي. احتفظ بالإثبات وراجع شروط الاسترداد الأخرى.');
    else if(method==='mixed')message=t('Review manually. The decision does not specify how to test mixed payments.','تحتاج العملية إلى مراجعة. لم يحدّد القرار كيفية احتساب الدفعات المختلطة.');
    else {
      const total=net+prior, grossTotal=gross+prior+vat(prior);
      extra=row(t('12 months before VAT','12 شهراً قبل الضريبة'),total)+row(t('Estimated total including VAT','المجموع التقديري مع الضريبة'),grossTotal);
      const check=(a,b,limit)=>a>limit?t('Above limit','فوق الحد'):b>limit?t('Review VAT basis','راجع أساس الضريبة'):b===limit?t('At gross limit','عند الحد مع الضريبة'):t('Below limit','دون الحد');
      message=t('One supply · ','التوريد · ')+check(net,gross,10000000)+'<br>'+t('12 months · ','12 شهراً · ')+check(total,grossTotal,100000000);
      message+='<p>'+(gross>10000000||grossTotal>100000000?
        t('Review before claiming. The VAT shown is the amount to examine. Any actual restriction needs confirmation.','راجع الاسترداد قبل الخصم. الضريبة المعروضة قيد المراجعة، ومقدار المنع الفعلي يحتاج إلى تحقق.'):
        t('Other VAT recovery conditions still apply.','تبقى شروط استرداد الضريبة الأخرى واجبة المراجعة.'))+'</p>';
    }
    out.innerHTML=row(t('Input VAT at 5%','ضريبة المدخلات 5٪'),tax)+row(t('Supplier total','الإجمالي للمورّد'),gross)+extra+'<div class="tw-verdict">'+message+'</div>';
  }
  for(const name of ['date','method','net','prior'])el(name).addEventListener('input',render);
  el('example').onclick=()=>{
    el('net').value='95000';el('prior').value='950000';el('method').value='cash';el('date').value='2027-11-01';render();
  };
  render();
  const form=el('signup');
  form.onsubmit=async e=>{
    e.preventDefault();
    const button=form.querySelector('button');
    if(button.disabled)return;
    button.disabled=true;
    const status=el('status');
    status.textContent=t('Requesting confirmation…','جارٍ طلب التأكيد…');
    try{
      const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
      if(!response.ok||!(await response.json()).ok)throw Error();
      status.textContent=t('Check your inbox and spam folder for a confirmation link. If you already receive alerts, no action is needed.','تحقق من الوارد والبريد غير المرغوب لتأكيد الاشتراك. لا يلزم إجراء إذا كنت مشتركاً بالفعل.');
      form.reset();
    }catch{status.textContent=t('We could not confirm the request. Try later or follow by RSS.','تعذّر تأكيد الطلب. حاول لاحقاً أو تابع عبر RSS.');}
    finally{button.disabled=false;}
  };
})();
