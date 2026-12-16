/** Run node build.mjs && node tests/conversion.mjs. No external requests. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
const read = p => readFileSync(p, 'utf8');
for (const prefix of ['dist/', 'dist/ar/']) {
  const page = path => read(prefix + path + 'index.html');
  assert.match(page(''), /TaxCheck-summary.txt/);
  assert.match(page(''), /INV-042/);
  assert.doesNotMatch(page('demo/'), /data-slots|10 Aug|10 أغسطس/);
  assert.doesNotMatch(page('pricing/'), /1 October 2026|1 أكتوبر 2026|costs more than/);
  assert.doesNotMatch(page('challenge/'), /entries close|آخر موعد للمشاركة/);
}
const source = read('api/demo.js').replace(/^import .*?;/gm, '')
  .replace('export default async function handler', 'async function handler');
const env = {RESEND_API_KEY:'mock', DEMO_TO_EMAIL:'sales@example.org', DEMO_FROM_EMAIL:'test@example.org'};
let outgoing, result, failReceipt=false;
const receipts=[];
const fetch = async (url, options) => {
  assert.equal(url,'https://api.resend.com/emails');
  receipts.push({key:options.headers['Idempotency-Key'], ...JSON.parse(options.body)});
  if (failReceipt) throw Error('provider unavailable');
  return {ok:true,json:async()=>({id:'receipt-id'})};
};
class Resend {
  emails = {send: async msg => { outgoing=msg; return result; }};
}
const handle = vm.runInNewContext(source + '\nhandler', {process:{env},Resend, createHash,fetch,AbortSignal, console:{log(){},warn(){},error(){}}});
const lead = {name:'Test',email:'visitor@example.org',message:'VAT'};
const run = body => handle({method:'POST',body},{status(status){return {json: obj=>({status,...obj})}}});
assert.equal((await run({})).status,400);
assert.equal((await run({...lead,email:'invalid'})).status,400);
assert.equal(outgoing,undefined);
for (result of [{error:{message:'unavailable'}},{data:{}}]) assert.equal((await run(lead)).status,500);
assert.equal(receipts.length,0);
result={data:{id:'mock-id'}};
assert.equal((await run(lead)).success,true);
assert.equal(outgoing.replyTo,lead.email);
assert.match(outgoing.text,/VAT/);
assert.equal((await run({...lead,phone:'12345'})).status,200);
assert.match(outgoing.text,/12345/);
console.log('PASS: bilingual output and demo API with simulated mail');

for (const lang of ['en','ar']) {
  for (const kind of ['demo','contact','subscription']) {
    const body = {...lead,kind,lang,plan:kind==='subscription'?'Firm':'', message:'private data'};
    const ack = await run(body);
    assert.equal(ack.confirmationSent,true);
    assert.equal(outgoing.to,env.DEMO_TO_EMAIL);
    assert.equal(outgoing.replyTo,lead.email);
    assert.match(outgoing.text,/private data/);
    if (kind==='subscription') assert.match(outgoing.text,/Plan: Firm/);
    const mail=receipts.at(-1);
    assert.equal(mail.to[0],lead.email);
    assert.doesNotMatch(mail.text,/private data/);
    assert.equal(/[ء-ي]/.test(mail.subject),lang==='ar');
    assert.ok(mail.key.startsWith('receipt/'+kind+'/'));
  }
}
const confirmationKeys = new Set();
for (const lang of ['en','ar']) {
  const page = read('dist/' + (lang === 'ar' ? 'ar/' : '') + 'contact/index.html');
  for (const [plan, arabic] of Object.entries({Basic:'الأساسية',Professional:'الاحترافية',Firm:'المكاتب'})) {
    assert.ok(page.includes('data-summary="' + plan + '"'));
    await run({...lead,kind:'subscription',lang,plan,company:'Sample office'});
    const receipt = receipts.at(-1);
    assert.ok(receipt.text.includes(lang === 'ar' ? arabic : plan));
    assert.ok(!receipt.text.includes('Sample office'));
    assert.ok(outgoing.text.includes('Company: Sample office'));
    confirmationKeys.add(receipt.key);
  }
}
assert.equal(confirmationKeys.size,6);
for(const bad of [{email:'a@example.org,b@example.com'},{website:'bot'},{kind:'contact',message:''},{kind:'subscription',plan:'Invalid'},{message:'a'.repeat(3001)}]){
  assert.equal((await run({...lead,...bad})).status,400);
}
failReceipt=true;
const partial=await run(lead);
assert.equal(partial.success,true);
assert.equal(partial.confirmationSent,false);
console.log('PASS: receipts, subscription, validation and partial failure');

// Run the actual client submit callback against a small form fixture.
const js = read('public/site.js');
for (const rtl of [true,false]) for (const kind of ['demo','contact','subscription']) {
  const values = {message:'Question',plan:kind==='subscription'?'Firm':'',name:'Test',email:'visitor@example.org',scope:'VAT'};
  const state={}, btn={}, echo={}, attrs={}, handlers={};
  let sent=false, calls=0, reply;
  const form={
    nextElementSibling:{focus(){},scrollIntoView(){}},
    getAttribute:key=>({'data-kind':kind==='demo'?'demo':'contact','data-endpoint':'/api/demo',...attrs})[key],
    setAttribute:(key,v)=>{attrs[key]=v},removeAttribute:key=>{delete attrs[key]},
    querySelector:key=>{
      if (key==='label[for="f-message"]') return {dataset:{},textContent:'Message'};
      if (key==='button[type=submit]') return btn;
      if (key.startsWith('[data-field')) return {classList:{toggle(){}}};
      const value=values[key.match(/name="(.*?)"/)?.[1]];
      return value ? {value} : null;
    },
    classList:{add(){sent=true}}
  };
  vm.runInNewContext(js.slice(js.indexOf('  var emailRe'),js.indexOf('  // ---------- careers')),{
    document:{title:'Test',documentElement:{lang:rtl?'ar':'en'}},rtl,window:{dataLayer:[]},URLSearchParams,location:{search:'?plan=Firm'},AbortController,setTimeout,clearTimeout,
    $:key=>({'.form-state':state,'.echo':echo})[key],
    $$:key=>key==='form[data-kind]'?[form]:[],
    on:(el,key,fn)=>{if(el===form)handlers[key]=fn}, reduced:true,
    fetch:async(url,params)=>{calls++;assert.equal(url,'/api/demo');assert.equal(JSON.parse(params.body).email,values.email);assert.equal(JSON.parse(params.body).kind,kind);return reply;}
  });
  const submit=()=>handlers.submit({preventDefault(){}});
  for (reply of [{ok:false},{ok:true,json:async()=>({success:false})},{ok:true,json:async()=>{throw Error()}}]){
    await submit();assert.ok(state.textContent);assert.equal(sent,false);assert.equal(btn.disabled,false);
  }
  reply={ok:true,json:async()=>({success:true})};
  await Promise.all([submit(),submit()]);
  assert.equal(sent,true);assert.equal(calls,4);assert.equal(echo.textContent,values.email);
}
console.log('PASS: EN/AR form failure, retry and double-submit guard');

for (const rtl of [false,true]) {
  const element=()=>({style:{},classList:{add(){},remove(){}},focus(){},getAttribute(){return '1'},appendChild(){},textContent:'sample'});
  const el={},steps=Array.from({length:9},element);
  for(const step of steps)step.opts=[element(),element()];
  const $=key=>el[key]??=element();
  const $$=(key,parent)=>key==='.step'?steps:key==='.opt'?parent.opts||steps.flatMap(s=>s.opts):[];
  vm.runInNewContext(js.slice(js.indexOf("  var wiz ="),js.indexOf("  // ---------- AI assistant")),{
    $, $$, rtl, reduced:true, document:{createElement:element},
    on:(e,k,fn)=>{e[k]=fn},setTimeout:f=>f()
  });
  steps[0].opts[0].click();assert.equal(steps[1].hidden,false);
  $('.prev-step').click();assert.equal(steps[0].hidden,false);
  for(const step of steps)step.opts[1].click();
  assert.match($('.report').href,/^data:text\/plain/);
  assert.equal(decodeURIComponent($('.report').href).split('sample — sample').length,10);
  $('.restart').click();assert.equal(steps[0].hidden,false);
}
console.log('PASS: quiz back, reselect, summary and restart');
