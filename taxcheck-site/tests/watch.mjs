import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { bulletins } from '../lib/bulletins.mjs';
import handler from '../api/tax-watch.js';

for(const lang of ['en','ar']){
  const prefix=lang==='ar'?'/ar':'';
  const page=readFileSync('dist'+prefix+'/tax-watch/index.html','utf8');
  assert.ok(page.includes('Cash')||page.includes('السداد النقدي'));
  assert.ok(readFileSync('dist'+prefix+'/tax-watch.xml','utf8').includes('md-256-2026'));
  assert.ok(!page.includes('undefined'));
  const elements={};
  const getElementById=id=>elements[id]??={value:'',addEventListener(_,fn){this.update=fn;},replaceChildren(){this.innerHTML='';}};
  runInNewContext(readFileSync('public/tax-watch.js','utf8'),{document:{getElementById,documentElement:{lang}}});
  const el=k=>elements['tw-'+k];
  function check(net,prior='0',date='2027-01-01',method='cash'){
    Object.assign(el('net'),{value:net});el('prior').value=prior;el('date').value=date;el('method').value=method;
    el('net').update();return el('result').innerHTML;
  }
  assert.match(check('٢٠٠٬٠٠٠'),/10,000.00/);
  assert.match(check('100000'),/Review VAT basis|راجع أساس/);
  assert.match(check('100000.01'),/Above limit|فوق الحد/);
  assert.match(check('95000','950000'),/1,045,000.00/);
  assert.match(check('95000','950000'),/Below limit|دون الحد/);
  assert.match(check('95000','950000'),/Above limit|فوق الحد/);
  assert.match(check('200000','0','2026-12-31'),/predates|سابق/);
  assert.match(check('200000','0','2027-01-01','bank'),/documented|الموثق/);
  assert.match(check('200000','0','2027-01-01','mixed'),/manually|مختلطة/);
  for(const s of ['-2','1.009','','0','8,20','NaN','<svg>'])assert.equal(check(s),'');
}
Object.assign(process.env,{TAX_WATCH_CONFIG:JSON.stringify({secret:'test',url:'https://test.invalid',key:'test'}),RESEND_API_KEY:'demo',FROM:'test@example.invalid',CRON_SECRET:'test'});
let sent=[],ops=[],claim=true,fail=false,recipientLang='en';
globalThis.fetch=async (url,opt)=>{
 const data=JSON.parse(opt.body);
 if(url==='https://api.resend.com/emails'){
   sent.push(data);return Response.json({id:'test'},{status:fail?503:200});
 }
 assert.ok(url.startsWith('https://test.invalid/'));
 ops.push(data.operation);
 if(data.operation==='claim'){
   if(!claim)return Response.json(null);
   claim=false;return Response.json({email:'fake@example.invalid',id:'12345678-1234-1234-1234-123456789012',lang:recipientLang});
 }
 return Response.json(data.operation==='request'?'send':true);
};
const call=async(body,method='POST',authorization='')=>handler({headers:{origin:'https://taxcheck.ae','content-type':'application/json',authorization},body,method},{setHeader(){},status(s){return {json:()=>s}}});
const request={email:'fake@example.invalid',lang:'ar'};
assert.equal(await call({...request,email:'bad'}),400);
assert.equal(await call(request),200);
assert.match(sent[0].text,/تأكيد/);
assert.equal(await call({action:'confirm',token:sent[0].text.split('/confirm/')[1].split('\n')[0]}),200);
assert.equal(await call({},'GET'),403);
assert.equal(await call({},'GET','Bearer test'),200);
assert.equal(sent.length,2);
assert.ok(ops.includes('accepted'));
const token=sent[1].text.split('/stop/')[1];
assert.equal(await call({action:'stop',token}),200);
assert.equal(await call({action:'stop',token:token.replace(/^1/,'2')}),403);
fail=true;
assert.equal(await call(request),502);
assert.equal(ops.at(-1),'failed');
console.log('PASS bilingual VAT, arithmetic boundaries, RSS, opt-in, unsubscribe, batch and mail failure (mock transport)');

// Exercise both languages with a fake subscription and no network traffic.
fail=false;
recipientLang='ar';
claim=true;
const before=sent.length;
assert.equal(await call({},'GET','Bearer test'),200);
assert.equal(await call({},'GET','Bearer test'),200);
assert.equal(sent.length,before+1);
const edition=bulletins.filter(b=>b.date===bulletins[0].date);
assert.equal(new Set(bulletins.map(b=>b.id)).size,bulletins.length);
for (const lang of ['en','ar']) {
  const prefix=lang==='ar'?'/ar':'';
  const email=lang==='ar'?sent.at(-1):sent[1];
  const watch=readFileSync('dist'+prefix+'/tax-watch/index.html','utf8');
  const rss=readFileSync('dist'+prefix+'/tax-watch.xml','utf8');
  for(const item of bulletins){
    const path=prefix+'/'+item.route;
    const url='https://taxcheck.ae'+path+'#'+item.id;
    assert.equal(email.text.split(url).length-1,Number(edition.includes(item)));
    if(edition.includes(item))assert.ok(email.text.includes(item[lang].summary));
    assert.equal(rss.split('<link>'+url+'</link>').length-1,1);
    assert.ok(readFileSync('dist'+path+'/index.html','utf8').includes('id="'+item.id+'"'));
  }
  for(const id of ['fta-9-2026','cd-194-2026']){
    const b=bulletins.find(item=>item.id===id);
    const path=prefix+'/'+b.route;
    const page=readFileSync('dist'+path+'/index.html','utf8');
    assert.ok(watch.includes('href="'+path+'"'));
    assert.ok(readFileSync('dist/sitemap.xml','utf8').includes('https://taxcheck.ae'+path+'</loc>'));
    assert.ok(page.includes('<h1>'+b[lang].title+'</h1>'));
    assert.ok(!page.includes('undefined'));
    const ar=lang==='ar';
    if(id==='fta-9-2026'){
      assert.ok(page.includes('https://tax.gov.ae/Datafolder/Files/Legislation/2026/'));
      for(const date of [18,23])assert.ok(page.includes(date+(ar?' ديسمبر 2026':' December 2026')));
      assert.ok(page.includes('1,020,000 − 980,000 = 40,000'));
      assert.ok(page.includes(ar?'1 يناير 2026':'1 January 2026'));
    }else{
      assert.ok(page.includes('https://mof.gov.ae/wp-content/uploads/2026/12/Cabinet-Decision-No.-194'));
      for(const date of (ar?['31 مارس 2027','30 يونيو 2027','1 يوليو 2029','الجريدة الرسمية']:['31 March 2027','30 June 2027','1 July 2029','Official Gazette']))assert.ok(page.includes(date));
      assert.ok(page.includes(ar?'تبقى الضريبة 100,000':'liability remains AED 100,000'));
    }
  }
}
console.log('PASS bilingual briefs, RSS links, selected edition and mock delivery in both languages');
for (const lang of ['en','ar']) {
  const prefix=lang==='ar'?'/ar':'';
  const route=prefix+'/tax-watch/e-invoicing-269';
  const read=path=>readFileSync('dist'+path,'utf8');
  assert.ok(read(prefix+'/tax-watch/index.html').includes('href="'+route+'"'));
  assert.ok(read('/sitemap.xml').includes('https://taxcheck.ae'+route+'</loc>'));
  const rss=read(prefix+'/tax-watch.xml');
  assert.ok(rss.includes('<link>https://taxcheck.ae'+route+'#md-269-2026</link>'));
  const html=read(route+'/index.html');
  assert.ok(html.includes('https://taxcheck.ae'+route+'"'));
  assert.ok(html.includes('243-of-2025-'+(lang==='ar'?'Ar':'En')+'.pdf'));
  const nodes={};
  const getElementById=id=>nodes[id]??={value:'',addEventListener(_,fn){this.update=fn;}};
  runInNewContext(read('/watch-import.js'),{document:{getElementById,documentElement:{lang}}});
  const el=k=>nodes['imp-'+k];
  const result=()=>el('result').textContent;
  const check=(v,day='2027-06-30',agent='yes',reg='yes')=>{
    el('value').value=v;el('date').value=day;el('agent').value=agent;el('registered').value=reg;
    el('value').update();return result();
  };
  const yes=/conditions match|الشروط المدخلة متحققة/;
  const review=/Complete the four|أكمل الإجابات/;
  assert.match(result(),review);
  el('demo').onclick();assert.match(result(),yes);
  el('clear').onclick();assert.match(result(),review);
  for(const amount of ['١٬٠٠٠٫٠٠','999.99','1,000','1000.00'])assert.match(check(amount),yes);
  assert.match(check('1000.01'),/exceeds|تتجاوز/);
  assert.match(check('1000','2027-07-01'),/after 30|بعد 30/);
  assert.match(check('1000','2025-12-01'),/predates|يسبق/);
  assert.match(check('1000','2027-06-30','no'),/No qualifying|خارج نطاق/);
  assert.match(check('1000','2027-06-30','yes','no'),/not VAT registered|غير مسجّل/);
  for(const d of [['1000',''],['1000','2027-06-30',''],['1000','2027-06-30','yes',''],['']])assert.match(check(...d),review);
  for(const v of ['-1','1,00','12.345','<b>','3e2','0'])assert.match(check(v),/positive|موجبة/);
}
console.log('PASS Decision 269, both languages, official PDFs, VAT status, dates, one fils, combined alert and RSS');
