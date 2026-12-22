import { esc, icons } from '../lib/html.mjs';
import { href, APP_URL, pageHero, sectionHead, ctaBand } from '../lib/layout.mjs';

// Dictionary-driven pages: kicker/title/sub/sections[{h,p,items[{h,p}]}]/note
export function renderGeneric({ lang, t, x, route }) {
  const p = t.pages[route];
  const sections = p.sections.map((s) => {
    const hasItems = s.items && s.items.length;
    return `
<section class="gsec">
  <div class="wrap">
    <div class="grid2">
      <div class="rv" data-rv><h2>${esc(s.h)}</h2>${s.p && hasItems ? `<p class="p">${esc(s.p)}</p>` : ''}</div>
      <div>
        ${hasItems ? `<div class="items">${s.items.map((it) => `<div class="item rv" data-rv><h3>${esc(it.h)}</h3><p>${esc(it.p)}</p></div>`).join('')}</div>` : `<p class="prose rv" data-rv>${esc(s.p)}</p>`}
      </div>
    </div>
  </div>
</section>`;
  }).join('');

  const legal = ['privacy', 'terms', 'disclaimer', 'refund'].includes(route);
  const cta = legal ? '' : ctaBand(lang, t, t.home.close.title, t.home.close.sub, t.ctaDemo, APP_URL, t.labels.demo, href(lang, 'demo'));
  const ctas = route === 'services' ? `<a class="btn btn-gold btn-lg" href="${href(lang, 'contact')}">${esc(p.priceCta)}</a>` : legal ? '' : `<a class="btn btn-gold btn-lg" href="${APP_URL}">${esc(t.ctaDemo)} ${icons.arrow(18)}</a><a class="btn btn-ghost btn-lg" href="${href(lang, 'demo')}">${esc(t.labels.demo)}</a>`;
  const note = p.note ? `<section class="gsec"><div class="wrap"><p class="note rv" data-rv><span class="tag muted">${esc(route === 'product' ? t.sample : t.labels[route])}</span> ${esc(p.note)}</p></div></section>` : '';

  // Fixed-price services table (only on pages whose dictionary carries `prices`).
  const prices = p.prices ? `
<section class="gsec">
  <div class="wrap">
    ${sectionHead(p.priceKicker, p.priceTitle, p.priceSub)}
    <div class="tbl-wrap rv" data-rv><table class="tbl"><thead><tr>${p.priceCols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${p.prices.map((r) => `<tr><td>${esc(r.h)}</td><td>${esc(r.e)}</td><td class="num" style="text-align:start"><b>${esc(r.amt)}</b></td></tr>`).join('')}</tbody></table></div>
    <p class="note rv" data-rv>${esc(p.priceNote)}</p>
    <a class="btn btn-gold rv" data-rv style="margin-top:16px" href="${href(lang, 'contact')}">${esc(p.priceCta)} ${icons.arrow(16)}</a>
  </div>
</section>` : '';

  return pageHero({ kicker: p.kicker, title: esc(p.title), sub: p.sub, ctas }) + (['about', 'services'].includes(route) ? operatorProof(lang, t) : '') + prices + sections + note + cta;
}

export function operatorProof(lang, t) {
  const ar = lang === 'ar';
  return `
<aside class="wrap operator-proof" id="operator-proof" aria-labelledby="operator-name">
  <div>
    <strong id="operator-name">${ar ? 'مشغّل البرنامج · فين سويت للتكنولوجيا' : 'Software operator · Finsuite technologies'}</strong>
    <p>${ar ? 'رخصة تصميم برمجيات صادرة عن دائرة الاقتصاد والسياحة بدبي' : 'Software design licence issued by Dubai Economy and Tourism'}</p>
    <a href="${href(lang, 'privacy')}">${esc(t.labels.privacy)}</a> · <a href="${href(lang, 'contact')}">${esc(t.labels.contact)}</a>
  </div>
  <div>
    <p>${ar ? 'أدخل رقم الرخصة' : 'Enter licence number'} <b dir="ltr">1653679</b></p>
    <a href="https://app.invest.dubai.ae/search-license" target="_blank" rel="noopener noreferrer">${ar ? 'تحقّق عبر بوابة استثمر في دبي' : 'Check on Invest in Dubai'} ↗</a>
  </div>
</aside>`;
}
