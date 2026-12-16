import { esc, attr, icons } from '../lib/html.mjs';
import { href, APP_URL, EMAIL, PHONE, PHONE_E164, pageHero, sectionHead, ctaBand } from '../lib/layout.mjs';

const field = (name, f, type = 'text', err = '', full = false) => `
<div class="field${full ? ' full' : ''}" data-field="${name}">
  <label for="f-${name}">${esc(f.l)}</label>
  <input ${name === 'name' ? 'maxlength="120"' : name === 'email' ? 'maxlength="254"' : ''} id="f-${name}" name="${name}" type="${type}" placeholder="${attr(f.ph || '')}" autocomplete="${{ name: 'name', email: 'email', phone: 'tel', company: 'organization', link: 'url' }[name] || 'off'}">
  ${err ? `<span class="err">${esc(err)}</span>` : ''}
</div>`;

const successBox = (title, p, another, x, extraP = '') => `
<div class="success" aria-live="polite">
  <div class="okic">${icons.check(28)}</div>
  <h3>${esc(title)}</h3>
  <p>${esc(p)} <b class="echo"></b>${extraP ? `<br>${esc(extraP)}` : ''}</p>
  <p class="note" style="margin-top:12px">${esc(x.prefillNote)}</p>
  <div class="acts2">
    <a class="btn btn-gold wa" href="https://wa.me/${PHONE_E164}" target="_blank" rel="noopener">${icons.wa(16)} ${esc(x.sendWhatsapp)}</a>
    <a class="btn btn-ghost mail" href="mailto:${EMAIL}">${icons.mail(16)} ${esc(x.sendEmail)}</a>
    <button type="button" class="btn btn-ghost again">${esc(another)}</button>
  </div>
</div>`;

// ---------------- Demo ----------------
export function renderDemo({ lang, t, x }) {
  const d = t.demo;
  return pageHero({ kicker: d.kicker, title: esc(d.title), sub: d.sub }) + `
<section style="padding-top:20px">
  <div class="wrap split">
    <div>
      <ul class="list rv" data-rv>${t.home.outcomes.items.map((o) => `<li>${esc(o.h)}</li>`).join('')}</ul>
      <div class="contact-cells" style="margin-top:28px">
        <a class="ccell rv" data-rv href="https://wa.me/${PHONE_E164}" target="_blank" rel="noopener"><div class="ic">${icons.wa(18)}</div><div><h3>${esc(t.contact.cells[1].h)}</h3><p dir="ltr">${PHONE}</p></div></a>
        <a class="ccell rv" data-rv href="mailto:${EMAIL}"><div class="ic">${icons.mail(18)}</div><div><h3>${esc(t.contact.cells[0].h)}</h3><p>${EMAIL}</p></div></a>
      </div>
    </div>
    <div class="fpanel rv" data-rv>
      <form class="form" id="demoForm" data-kind="demo" method="post" action="/api/demo" data-endpoint="/api/demo" data-subject="${attr(x.demoSubject)}" novalidate>
        ${field('name', d.fields.name, 'text', d.errs.name)}
        ${field('email', d.fields.email, 'email', d.errs.email)}
        <div class="field full">
          <label for="f-scope">${esc(d.scope.l)}</label>
          <select id="f-scope" name="scope">
            <option value="">${lang === 'ar' ? 'اختر الموضوع (اختياري)' : 'Choose a topic (optional)'}</option>
            ${d.scope.opts.slice(0, 3).map(o => `<option>${esc(o)}</option>`).join('')}
          </select>
        </div>
        <p class="full note">${lang === 'ar' ? 'نستخدم بريدك لتنسيق العرض.' : 'We use your email to arrange the demo.'} <a href="${href(lang,'privacy')}">${lang === 'ar' ? 'الخصوصية' : 'Privacy'}</a></p>
        <input type="hidden" name="lang" value="${lang}">
        <input hidden name="website" autocomplete="off" tabindex="-1">
        <p class="full form-state" role="status" aria-live="polite"></p>
        <div class="full"><button type="submit" class="btn btn-gold btn-lg" style="width:100%">${esc(d.submit)} ${icons.arrow(18)}</button></div>
      </form>
      <div class="success" role="status" tabindex="-1">
        <h3>${esc(d.success.title)}</h3>
        <p>${esc(d.success.p)} <bdi class="echo"></bdi></p>
        <p>${esc(d.success.p2)}</p>
        <p class="receipt"></p>
        <button type="button" class="btn btn-ghost again">${esc(d.success.another)}</button>
      </div>
    </div>
  </div>
</section>`;
}

// ---------------- Careers ----------------
export function renderCareers({ lang, t, x }) {
  const c = t.careers;
  const roles = c.roles.map((r, i) => `<button type="button" class="role rv" data-rv data-role="${attr(r.h)}"><div><h3>${esc(r.h)}</h3><p>${esc(r.d)}</p></div><span class="loc">${esc(r.loc)}</span></button>`).join('');
  return pageHero({ kicker: c.kicker, title: esc(c.title), sub: c.sub }) + `
<section style="padding-top:20px">
  <div class="wrap split">
    <div>
      <h2 class="rv" data-rv style="font-size:24px;margin-bottom:16px">${esc(c.rolesT)}</h2>
      <div class="roles" id="roles">${roles}</div>
    </div>
    <div class="fpanel rv" data-rv id="apply">
      <h2 style="font-size:24px;margin-bottom:18px">${esc(c.formT)}</h2>
      <form class="form" id="careerForm" data-kind="career" data-subject="${attr(x.careerSubject)}" novalidate>
        <div class="field full" data-field="role"><label for="f-role">${esc(c.roleL)}</label><select id="f-role" name="role"><option value="">${esc(x.chooseRole)}</option>${c.roles.map((r) => `<option value="${attr(r.h)}">${esc(r.h)}</option>`).join('')}</select><span class="err">${esc(c.errs.role)}</span></div>
        ${field('name', c.fields.name, 'text', c.errs.name)}
        ${field('email', c.fields.email, 'email', c.errs.email)}
        ${field('phone', c.fields.phone, 'tel')}
        ${field('link', c.fields.link, 'url')}
        <div class="field full"><label for="f-msg">${esc(c.msgL)}</label><textarea id="f-msg" name="message"></textarea></div>
        <div class="full"><button type="submit" class="btn btn-gold btn-lg" style="width:100%">${esc(c.submit)} ${icons.arrow(18)}</button></div>
      </form>
      ${successBox(c.success.title, c.success.p, c.success.another, x)}
    </div>
  </div>
</section>`;
}

// ---------------- Contact ----------------
export function renderContact({ lang, t, x }) {
  const c = t.contact;
  const ar = lang === 'ar';
  const paid = t.pricing.plans.filter(pl => pl.wa);
  const codes = { basic:'Basic', pro:'Professional', firm:'Firm' };
  const perYear = ar ? 'سنوياً' : 'per year';
  const cellIcons = [icons.mail(18), icons.wa(18), icons.pin(18)];
  const cellHref = [`mailto:${EMAIL}`, `https://wa.me/${PHONE_E164}`, ''];
  const cells = c.cells.map((cell, i) => {
    const inner = `<div class="ic">${cellIcons[i]}</div><div><h3>${esc(cell.h)}</h3><p${i === 1 ? ' dir="ltr"' : ''}>${esc(cell.p)}</p></div>`;
    return cellHref[i] ? `<a class="ccell rv" data-rv href="${cellHref[i]}"${i === 1 ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>` : `<div class="ccell rv" data-rv>${inner}</div>`;
  }).join('');
  return pageHero({ kicker: c.kicker, title: esc(c.title), sub: c.sub }) + `
<section style="padding-top:20px">
  <div class="wrap split">
    <div class="contact-cells">${cells}
      <a class="btn btn-teal btn-lg rv" data-rv href="https://wa.me/${PHONE_E164}" target="_blank" rel="noopener" style="margin-top:8px">${icons.wa(18)} ${esc(x.whatsapp)}</a>
    </div>
    <div class="fpanel rv" data-rv>
      <form class="form" id="contactForm" data-kind="contact" method="post" action="/api/demo" data-endpoint="/api/demo" data-subject="${attr(x.contactSubject)}" novalidate>
        <div class="field full">
          <input type="hidden" name="kind" value="contact">
          <label for="f-plan">${lang === 'ar' ? 'نوع الطلب' : 'How can we help?'}</label>
          <select id="f-plan" name="plan">
            <option value="">${lang === 'ar' ? 'استفسار عام' : 'General enquiry'}</option>
            ${paid.map(pl=>`<option value="${codes[pl.id]}">${ar ? 'طلب اشتراك' : 'Subscription request'} · ${esc(pl.name)}</option>`).join('')}
          </select>
        </div>
        <div class="full plan-review" hidden aria-live="polite">
          ${paid.map(pl=>`<div hidden data-summary="${codes[pl.id]}">
            <div class="plan-line"><strong>${esc(pl.name)}</strong><b>${esc(pl.pm)} ${perYear}</b></div>
            <p>${esc(pl.f[0])} · ${esc(pl.f[1])}</p>
          </div>`).join('')}
          <p>${ar ? 'لا يُخصم شيء الآن. نؤكّد بيانات الشركة ونرسل الفاتورة، ثم نفعّل الباقة بعد الدفع. لا يوجد تجديد تلقائي.' : 'No charge today. We confirm your company details, send an invoice and activate your plan after payment. No automatic renewal.'}</p>
          <div class="plan-line">
            <a href="${href(lang,'pricing')}#plan-1">${ar ? 'قارن الباقات' : 'Compare plans'}</a>
            <a href="${href(lang,'refund')}" target="_blank" rel="noopener">${ar ? 'الإلغاء والاسترداد' : 'Cancellation and refunds'}</a>
          </div>
        </div>
        <div class="field full" hidden data-company>
          <label for="f-company">${ar ? 'اسم الشركة (اختياري)' : 'Company name (optional)'}</label>
          <input id="f-company" name="company" autocomplete="organization" maxlength="180">
        </div>
        ${field('name', { l: c.form.name, ph: '' }, 'text', c.form.err)}
        ${field('email', { l: c.form.email, ph: '' }, 'email', c.form.err)}
        <div class="field full" data-field="message"><label for="f-message">${esc(c.form.msg)}</label><textarea maxlength="3000" id="f-message" name="message"></textarea><span class="err">${esc(c.form.err)}</span></div>
        <input type="hidden" name="lang" value="${lang}">
        <input hidden name="website" autocomplete="off" tabindex="-1">
        <p class="full note">${lang === 'ar' ? 'سنرسل تأكيداً بالبريد. لا تضع معلومات ضريبية أو بنكية في الرسالة.' : 'We’ll email a confirmation. Please omit tax and bank details.'} <a href="${href(lang,'privacy')}">${lang === 'ar' ? 'الخصوصية' : 'Privacy'}</a></p>
        <p class="full form-state" role="status" aria-live="polite"></p>
        <div class="full"><button type="submit" class="btn btn-gold btn-lg" style="width:100%"><span data-send data-default="${attr(c.form.send)}">${esc(c.form.send)}</span> ${icons.arrow(18)}</button></div>
      </form>
      <div class="success" role="status" tabindex="-1">
        <h3>${esc(c.form.sent)}</h3>
        <p class="plan-confirmed" hidden>${ar ? 'طلب اشتراك' : 'Subscription request'} · <strong></strong><br>${ar ? 'سنؤكّد التفاصيل قبل إصدار الفاتورة. لم يتم الدفع أو التفعيل بعد.' : 'We’ll confirm the details before invoicing. No payment or activation has taken place.'}</p>
        <p>${lang === 'ar' ? 'سنرد على' : 'We’ll reply to'} <bdi class="echo"></bdi></p>
        <p class="receipt"></p>
        <button type="button" class="btn btn-ghost again">${esc(t.demo.success.another)}</button>
      </div>
    </div>
  </div>
</section>` + ctaBand(lang, t, t.home.close.title, t.home.close.sub, t.ctaDemo, APP_URL, t.labels.demo, href(lang, 'demo'));
}
