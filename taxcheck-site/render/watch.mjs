import { href, SITE_URL, ASSET_V } from '../lib/layout.mjs';
import { esc } from '../lib/html.mjs';
import { invoice } from './watch-invoicing.mjs';
import { medical, renderMedicalWatch } from './watch-medical.mjs';
import { bulletins } from '../lib/bulletins.mjs';

export function watchMeta(lang) {
  return lang==='ar'
    ? {title:'المرصد الضريبي الإماراتي',description:'تابع قرارات الفوترة الإلكترونية وضريبة القيمة المضافة. افحص شروط استثناء الاستيراد وأثر السداد النقدي على استرداد الضريبة.'}
    : {title:'UAE Tax Watch',description:'Check UAE e-invoicing exclusions for imported goods and the impact of cash payments on input VAT recovery.'};
}
export function watchFeed(lang) {
  const url=SITE_URL+href(lang,'tax-watch');
  const {title,description}=watchMeta(lang);
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>
  <title>${esc(title)}</title><link>${url}</link><description>${esc(description)}</description><language>${lang}</language>
  ${bulletins.map(b=>`<item><title>${esc(b[lang].title)}</title><description>${esc(b[lang].summary)}</description><guid>${url}#${b.id}</guid><link>${SITE_URL}${href(lang,b.route,b.id)}</link><pubDate>${new Date(b.date).toUTCString()}</pubDate></item>`).join('')}
  </channel></rss>`;
}
export function renderWatch({lang}) {
  const t=(en,ar)=>lang==='ar'?ar:en;
  const pdf='https://mof.gov.ae/wp-content/uploads/2026/12/Ministerial-Decision-No.-256-of-2026-On-the-Financial-Threshold-and-Controls-Relating-to-Disallowance-of-Input-Tax-Recovery-Where-the-Consideration-is-Paid-or-Intended-to-be-Paid-in-Cash-'+lang+'.pdf';
  const cash=bulletins.find(b=>b.id==='md-256-2026');
  return `<div class="wrap tw">
  <div class="tw-bar"><strong>${t('UAE Tax Watch','المرصد الضريبي الإماراتي')}</strong><a href="#alerts">${t('Get alerts','اشترك بالتنبيهات')} ↓</a></div>
  <nav class="tw-news" aria-label="${t('Decisions','القرارات')}">
    <a href="#${medical.id}"><span>${t('VAT · Decision 195','ضريبة القيمة المضافة · القرار 195')}</span><strong>${t('Review medical products','راجع المنتجات الطبية')} ↓</strong></a>
    <a href="${href(lang,invoice.route)}" id="${invoice.id}"><span>${t('E-invoicing · Decision 269','الفوترة الإلكترونية · القرار 269')}</span><strong>${t('Check the AED 1,000 import exclusion','افحص استثناء الاستيراد حتى 1,000 درهم')} ↗</strong></a>
    <a href="#${cash.id}" aria-current="page"><span>${t('VAT · Decision 256','ضريبة القيمة المضافة · القرار 256')}</span><strong>${t('Check a cash purchase','افحص عملية شراء نقدية')} ↓</strong></a>
  </nav>
  <article id="${cash.id}">
  <div class="tw-grid">
  <div class="tw-intro">
  <div class="tw-tag">${t('VAT · Ministerial Decision 256 of 2026','ضريبة القيمة المضافة · القرار الوزاري 256 لسنة 2026')}</div>
  <h1>${t('Paying in cash?','هل ستدفع نقداً؟')} <span>${t('Check your input VAT first.','راجع ضريبة المدخلات أولاً.')}</span></h1>
  <p>${t('For supplies dated on or after <b>1 January 2027</b>, how you pay or intend to pay can affect how much VAT you recover. Check both limits, even when each invoice is small.','إذا كان تاريخ التوريد في <b>1 يناير 2027</b> أو بعده، فقد تؤثر وسيلة السداد الفعلية أو المقصودة في مبلغ الضريبة الذي تسترده. راجع الحدّين حتى لو كانت كل فاتورة صغيرة.')}</p>
  <div class="tw-limits"><div><b>100,000</b>${t('AED per supply','درهم لكل توريد')}</div><div><b>1,000,000</b>${t('AED over 12 consecutive months','درهم خلال 12 شهراً متتالياً')}</div></div>
  <a class="tw-link" href="${pdf}">${t('Ministry of Finance · Articles 3–5 (PDF)','وزارة المالية · المواد من 3 إلى 5 (PDF)')} ↗</a>
  <small>${t('Issued 25 Nov 2026 · Reviewed 22 Dec 2026','صدر في 25 نوفمبر 2026 · راجعناه في 22 ديسمبر 2026')}</small>
  </div>
  <section class="tw-box" id="check">
    <h2>${t('Check a purchase','افحص عملية شراء')}</h2>
    <p>${t('Example in AED · All supplies at 5% VAT. Figures stay on this device.','مثال بالدرهم · جميع التوريدات بنسبة 5٪. تبقى الأرقام على جهازك.')}</p>
    <div class="tw-fields">
    <label>${t('Date of supply','تاريخ التوريد')}<input id="tw-date" type="date" value="2027-01-01" required></label>
    <label>${t('Payment or intention','طريقة الدفع أو النيّة')}<select id="tw-method">
    <option value="cash">${t('Cash','نقداً')}</option><option value="bank">${t('Verified bank transfer','تحويل بنكي موثّق')}</option><option value="mixed">${t('Mixed or unclear','مختلطة أو غير مؤكدة')}</option></select></label>
    <label>${t('Purchase before VAT','قيمة التوريد قبل الضريبة')}<input dir="ltr" id="tw-net" inputmode="decimal" value="200000" maxlength="17"></label>
    <label>${t('Previous cash total before VAT','إجمالي النقد السابق قبل الضريبة')}<input dir="ltr" id="tw-prior" inputmode="decimal" value="0" maxlength="17" aria-describedby="tw-hint"></label>
    </div>
    <small id="tw-hint">${t('Include other supplies paid or intended in cash in the same rolling 12 months. Exclude this purchase. Use actual records for other rates or transition periods.','اجمع التوريدات الأخرى المسددة أو المراد سدادها نقداً خلال فترة الـ12 شهراً المتحركة نفسها. استبعد التوريد الحالي. عند اختلاف النسب أو تداخل فترات التطبيق، راجع السجلات الفعلية.')}</small>
    <div id="tw-result" aria-live="polite" aria-atomic="true"></div>
    <noscript>${t('Enable JavaScript to calculate. See the worked example below.','فعّل جافاسكربت للحساب أو راجع المثال أدناه.')}</noscript>
    <button class="tw-link" type="button" id="tw-example">${t('Try 11 cash supplies of AED 95,000','جرّب 11 توريداً نقدياً بقيمة 95,000 لكل منها')}</button>
  </section></div>
  <div class="tw-body">
  <section>
  <h2>${t('How AED 10,000 changes the return','كيف يتغيّر الإقرار بمقدار 10,000 درهم؟')}</h2>
  <p>${t('A business buys goods for AED 200,000 plus AED 10,000 VAT in cash. The supplier receives AED 210,000 either way. Assume output VAT of AED 35,000 and other recoverable input VAT of AED 5,000.','اشترت شركة بضاعة نقداً بقيمة 200,000 درهم وضريبتها 10,000 درهم. يستلم المورّد 210,000 درهم في الحالتين. لنفترض أن ضريبة المخرجات 35,000 درهم وضريبة المدخلات الأخرى القابلة للاسترداد 5,000 درهم.')}</p>
  <div class="tw-row"><span>${t('With full recovery','مع استردادها بالكامل')}</span><bdi dir="ltr">35,000 − 5,000 − 10,000 = 20,000</bdi></div>
  <div class="tw-row"><span>${t('With no recovery on this purchase','إذا تعذّر استردادها بالكامل')}</span><bdi dir="ltr">35,000 − 5,000 = 30,000</bdi></div>
  <p>${t('That is up to AED 10,000 more VAT payable in this example. If permanently irrecoverable, it can increase inventory cost and reduce profit when sold. Do not book a loss from the screening result alone.','قد تزيد الضريبة المستحقة في هذا المثال بمقدار يصل إلى 10,000 درهم. وإذا تعذّر الاسترداد نهائياً، فقد تزداد تكلفة المخزون وينخفض الربح عند البيع. لا تسجّل خسارة اعتماداً على الفحص وحده.')}</p>
  </section>
  <section>
  <h2>${t('Before you pay','قبل اعتماد الدفعة')}</h2>
  <ol>
  <li>${t('Check the supply date and agreed payment method. Cash includes methods that cannot be verified through a licensed financial institution.','تحقق من تاريخ التوريد وطريقة السداد المتفق عليها. يشمل النقد أي وسيلة لا تتيح التحقق من انتقال المبلغ عبر مؤسسة مالية مرخّصة.')}</li>
  <li>${t('Review the whole supply and the rolling total across suppliers. Never split a supply, invoices or payments to avoid the limits.','راجع التوريد كاملاً والمجموع المتحرك عبر المورّدين. يُحظر تقسيم التوريد أو الفواتير أو الدفعات للتحايل على الحدود.')}</li>
  <li>${t('Keep proof of payment for the FTA. If a limit is at risk, consider a traceable bank transfer before committing.','احتفظ بإثبات وسيلة الدفع لتقديمه للهيئة عند الطلب. عند الاقتراب من الحد، ادرس التحويل البنكي الموثّق قبل الاتفاق على الدفع.')}</li>
  </ol>
  </section>
  </div>
  <aside class="tw-note">${t('The decision regulates input VAT recovery. Cash remains permitted. The text does not specify the VAT basis for the limits, the treatment of mixed payments or whether a restriction applies in full or in part. We compare net and gross values for screening. Confirm uncertain cases before filing.','ينظّم القرار استرداد ضريبة المدخلات، ويبقى الدفع النقدي مسموحاً. لم يحدّد نص القرار صراحةً احتساب الحدود قبل الضريبة أو بعدها، أو معاملة الدفع المختلط، أو مدى المنع الكلي أو الجزئي. نقارن القيمتين للفحص الأولي. راجع الحالات غير المحسومة قبل التقديم.')}</aside>
  </article>
  ${renderMedicalWatch(lang)}
  <section id="alerts" class="tw-alert">
  <div><h2>${t('Tax Watch alerts','تنبيهات المرصد الضريبي')}</h2>
  <p>${t('Receive new briefings by email in English. Confirm your address first. Unsubscribe in any message.','تصلك المستجدات بالعربية بعد تأكيد بريدك. يمكنك إلغاء الاشتراك من أي تنبيه.')}</p>
  <a class="tw-link" href="${href(lang,'tax-watch.xml')}">${t('Follow by RSS','تابع عبر RSS')}</a> · <a class="tw-link" href="${href(lang,'privacy')}">${t('Privacy','الخصوصية')}</a></div>
  <form id="tw-signup" method="post" action="/api/tax-watch">
  <label>${t('Email for tax alerts','البريد الإلكتروني للتنبيهات الضريبية')}<input type="email" name="email" dir="ltr" required maxlength="254" autocomplete="email" placeholder="name@company.ae"></label>
  <input type="hidden" name="lang" value="${lang}">
  <button class="btn btn-gold" type="submit">${t('Send confirmation link','أرسل رابط التأكيد')}</button>
  <p id="tw-status" role="status"></p></form></section>
  </div><script src="/tax-watch.js?v=${ASSET_V}" defer></script>`;
}

