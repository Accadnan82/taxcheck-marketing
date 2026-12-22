import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { bulletins } from '../lib/bulletins.mjs';

const site='https://taxcheck.ae';
const hash=v=>createHash('sha256').update(v).digest('hex');
const matches=(a,b)=>timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)));
const sign=(secret,value)=>createHmac('sha256',secret).update(value).digest('hex');
const endpoint=(lang,action,token)=>site+'/watch-confirm#'+lang+'/'+action+'/'+token;

export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  const reply=(status,extra={})=>res.status(status).json({ok:status===200,...extra});
  try {
    const {secret,url,key}=JSON.parse(process.env.TAX_WATCH_CONFIG||'{}');
    const mailKey=process.env.RESEND_API_KEY||process.env.TAXCHECK;
    const from=process.env.DEMO_FROM_EMAIL||process.env.FROM;
    if(!secret||!key||!url||!mailKey||!from)return reply(503);
    async function db(operation,details={}) {
      const r=await fetch(url+'/rest/v1/rpc/tax_watch_dispatch',{
        method:'POST',headers:{apikey:key,'Content-Type':'application/json'},
        body:JSON.stringify({credential:secret,operation,details}),signal:AbortSignal.timeout(6000)
      });
      if(!r.ok)throw Error('Storage unavailable');
      return r.json();
    }
    async function mail(to,subject,text,id,unsubscribe) {
      const r=await fetch('https://api.resend.com/emails',{
        method:'POST',signal:AbortSignal.timeout(7000),
        headers:{Authorization:'Bearer '+mailKey,'Content-Type':'application/json','Idempotency-Key':id},
        body:JSON.stringify({from,to:[to],reply_to:'info@taxcheck.ae',subject:'TaxCheck UAE | '+subject,text,
          ...(unsubscribe?{headers:{'List-Unsubscribe':'<mailto:info@taxcheck.ae?subject=Unsubscribe%20Tax%20Watch>'}}:{})})
      });
      if(!r.ok||!(await r.json()).id)throw Error('Mail not confirmed');
    }
    if(req.method==='GET'){
      if(req.query?.health==='1')return reply(await db('health')===true?200:503);
      const cron=process.env.CRON_SECRET;
      if(!cron||!matches(req.headers.authorization||'','Bearer '+cron))return reply(403);
      const current=bulletins[0],issue=current.id;
      let sent=0;
      for(let i=0;i<35;i++){
        const person=await db('claim',{issue});
        if(!person)break;
        const {id,email,lang}=person, ar=lang==='ar';
        const stop=endpoint(lang,'stop',id+'.'+sign(secret,'stop/'+id));
        const edition=bulletins.filter(b=>b.date===current.date);
        const subject=edition.length===1 ? current[lang].title :
          (ar?'مستجدات المرصد الضريبي':'Tax Watch briefing')+' · '+current.date;
        const body=edition.map(b=>[b[lang].title,b[lang].summary,
          site+(ar?'/ar':'')+'/'+b.route+'#'+b.id].join('\n')).join('\n\n');
        await mail(email,subject,body+'\n\n'+(ar?'إلغاء الاشتراك':'Unsubscribe')+'\n'+stop,
          'watch/'+issue+'/'+id,stop);
        await db('accepted',{id,issue});
        sent++;
        await new Promise(resolve=>setTimeout(resolve,560));
      }
      return reply(200,{sent});
    }
    if(req.method!=='POST')return reply(405);
    if(req.headers.origin!==site||!req.headers['content-type']?.startsWith('application/json'))return reply(403);
    const {action='request',token,email,lang}=req.body||{};
    if(action==='confirm'){
      if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return reply(400);
      return reply(await db('confirm',{token:hash(token)})===true?200:410);
    }
    if(action==='stop'){
      if(typeof token!=='string'||!/^[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(token))return reply(400);
      const [id,sig]=token.split('.');
      if(!matches(sign(secret,'stop/'+id),sig))return reply(403);
      await db('stop',{id});
      return reply(200);
    }
    if(action!=='request'||!['en','ar'].includes(lang)||typeof email!=='string'||email.length>254||
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/.test(email)||
      /[\r\n]/.test(email))return reply(400);
    const recipient=email.toLowerCase(),proof=randomBytes(32).toString('hex'),digest=hash(proof);
    const source=sign(secret,'ip/'+(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||'unknown'));
    const result=await db('request',{email:recipient,lang,source,token:digest});
    if(result==='limited')return reply(429);
    if(result==='skip')return reply(200);
    if(result!=='send')return reply(503);
    const ar=lang==='ar';
    try {
      await mail(recipient,ar?'تأكيد الاشتراك في المرصد الضريبي':'Confirm Tax Watch alerts',
        (ar?'لتأكيد رغبتك بتلقي تنبيهات المرصد الضريبي اضغط الرابط وأكّد خلال 24 ساعة. تجاهل هذه الرسالة إذا لم تطلبها.':
        'Open this link and confirm within 24 hours to receive Tax Watch emails. Ignore this message if you did not sign up.')+
        '\n\n'+endpoint(lang,'confirm',proof)+'\n\nTaxCheck UAE · info@taxcheck.ae','watch/confirm/'+digest);
    }catch{
      await db('failed',{token:digest});
      return reply(502);
    }
    return reply(200);
  }catch{ return reply(503); }
}
