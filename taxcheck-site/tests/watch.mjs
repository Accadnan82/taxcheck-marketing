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
let sent=[],ops=[],claim=true,fail=false;
globalThis.fetch=async (url,opt)=>{
 const data=JSON.parse(opt.body);
 if(url==='https://api.resend.com/emails'){
   sent.push(data);return Response.json({id:'test'},{status:fail?503:200});
 }
 assert.ok(url.startsWith('https://test.invalid/'));
 ops.push(data.operation);
 if(data.operation==='claim'){
   if(!claim)return Response.json(null);
   claim=false;return Response.json({email:'fake@example.invalid',id:'12345678-1234-1234-1234-123456789012',lang:'en'});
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
