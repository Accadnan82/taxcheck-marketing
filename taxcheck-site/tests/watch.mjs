import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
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
let sent=[],ops=[],claims=[],claim=true,fail=false,recipientLang='en';
globalThis.fetch=async (url,opt)=>{
 const data=JSON.parse(opt.body);
 if(url==='https://api.resend.com/emails'){
   sent.push(data);return Response.json({id:'test'},{status:fail?503:200});
 }
 assert.ok(url.startsWith('https://test.invalid/'));
 ops.push(data.operation);
 if(data.operation==='claim'){
   claims.push(data.details.issue);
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

assert.match(sent[1].text,/tax-watch#cd-195-2026/);
assert.match(sent[1].text,/1 October 2026/);
assert.doesNotMatch(sent[1].text,/md-269-2026|md-256-2026/);
assert.ok(claims.every(issue=>issue==='cd-195-2026'));
// A repeat claim after acceptance must not send another message.
fail=false;
const beforeRepeat=sent.length;
assert.equal(await call({},'GET','Bearer test'),200);
assert.equal(sent.length,beforeRepeat);
// Separate test recipient in Arabic; live storage and transport are never used.
claim=true;recipientLang='ar';
assert.equal(await call({},'GET','Bearer test'),200);
assert.equal(sent.length,beforeRepeat+1);
assert.match(sent.at(-1).text,/1 أكتوبر 2026/);
assert.match(sent.at(-1).text,/ar\/tax-watch#cd-195-2026/);
assert.doesNotMatch(sent.at(-1).text,/md-269-2026|md-256-2026/);
for (const lang of ['en','ar']) {
  const prefix=lang==='ar'?'/ar':'';
  const route=prefix+'/tax-watch/e-invoicing-269';
  const read=path=>readFileSync('dist'+path,'utf8');
  assert.ok(read(prefix+'/tax-watch/index.html').includes('href="'+route+'"'));
  assert.ok(read('/sitemap.xml').includes('https://taxcheck.ae'+route+'</loc>'));
  const rss=read(prefix+'/tax-watch.xml');
  assert.ok(rss.includes('<link>https://taxcheck.ae'+route+'#md-269-2026</link>'));
  const watch=read(prefix+'/tax-watch/index.html');
  assert.match(watch,/id="cd-195-2026"/);
  assert.match(watch,/href="#cd-195-2026"/);
  assert.ok(watch.includes('Tax-at-Zero-Rate-'+(lang==='ar'?'Ar':'En')+'.pdf'));
  assert.ok(watch.includes('20,000 × 0% = 0 AED')&&watch.includes('20,000 × 5% = 1,000 AED'));
  assert.equal((rss.match(/<item>/g)||[]).length,3);
  assert.equal((rss.match(/<guid>[^<]+#cd-195-2026<\/guid>/g)||[]).length,1);
  assert.ok(rss.includes('<link>https://taxcheck.ae'+prefix+'/tax-watch#cd-195-2026</link>'));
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
console.log('PASS Decision 269, both languages, official PDFs, VAT status, dates, one fils, Decision 195 bilingual alert, repeat claim, example, official sources and RSS');

