import { href, ASSET_V } from '../lib/layout.mjs';
import { bulletins } from '../lib/bulletins.mjs';

export const invoice = bulletins.find(b=>b.id==='md-269-2026');
export function renderInvoicingWatch({lang}){
  const t=(en,ar)=>lang==='ar'?ar:en;
  const watch=href(lang,'tax-watch');
  const source='https://mof.gov.ae/wp-content/uploads/2026/12/Ministerial-Decision-No.-269-of-2026-amending-MD-No.-243-of-2025-'+t('En','Ar')+'.pdf';
  const options=`<option value="">${t('Not sure','غير متأكد')}</option><option value="yes">${t('Yes','نعم')}</option><option value="no">${t('No','لا')}</option>`;
  return `<div class="wrap tw tw-invoice">
    <div class="tw-bar"><a href="${watch}">${t('UAE Tax Watch','المرصد الضريبي الإماراتي')}</a>
      <a href="${watch}#alerts">${t('Get alerts','اشترك بالتنبيهات')}</a></div>
    <article id="${invoice.id}">
    <div class="tw-grid">
      <div class="tw-intro">
        <div class="tw-tag">${t('E-invoicing · Ministerial Decision 269 of 2026','الفوترة الإلكترونية · القرار الوزاري 269 لسنة 2026')}</div>
        <h1>${t('An import worth AED 1,000.','شحنة بقيمة 1,000 درهم.')} <span>${t('Does the exclusion apply?','هل يشملها الاستثناء؟')}</span></h1>
        <p>${t('Start with the customs value of the goods. Then check who cleared them and when. A low invoice amount on its own cannot establish the exclusion.','ابدأ بالقيمة الجمركية للبضاعة. ثم تحقّق من صفة وكيل التخليص وتاريخ الإفراج. لا تكفي قيمة الفاتورة وحدها لإثبات الاستثناء.')}</p>
        <div class="tw-limits"><div><b>1,000</b>${t('AED maximum customs value','درهم كحد أقصى للقيمة الجمركية')}</div><div><b>${t('30 Jun 2027','30 يونيو 2027')}</b>${t('Last eligible clearance date','آخر يوم للإفراج المشمول')}</div></div>
        <a class="tw-link" href="${source}">${t('Ministry of Finance · Decision 269 (PDF)','وزارة المالية · نص القرار 269 (PDF)')} ↗</a>
        <small>${t('Ministry announcement 21 Dec 2026 · Reviewed 22 Dec 2026','إعلان الوزارة 21 ديسمبر 2026 · راجعناه في 22 ديسمبر 2026')}</small>
        <p>${t('Article 4 ties entry into force to publication in the Official Gazette. Verify that date for the transaction before relying on this exclusion.','تربط المادة 4 بدء النفاذ بتاريخ النشر في الجريدة الرسمية. تحقّق من هذا التاريخ قبل تطبيق الاستثناء على المعاملة.')}</p>
      </div>
      <section class="tw-box" id="import-check">
        <h2>${t('Check one shipment','افحص شحنة واحدة')}</h2>
        <p>${t('Use the customs declaration. Your entries stay on this device.','استخدم البيان الجمركي. تبقى إجاباتك على جهازك.')}</p>
        <label>${t('Customs value of the goods in AED','كم تبلغ القيمة الجمركية للبضاعة بالدرهم؟')}<input id="imp-value" dir="ltr" maxlength="16" inputmode="decimal" placeholder="1,000.00"></label>
        <label>${t('Did you use an import agent under Article 50 of the VAT Executive Regulation?','هل استوردت البضاعة عبر وكيل استيراد وفق المادة 50 من اللائحة التنفيذية لضريبة القيمة المضافة؟')}<select id="imp-agent">${options}</select></label>
        <label>${t('Was the agent who cleared the goods registered for VAT?','هل كان الوكيل الذي أنجز التخليص مسجلاً لضريبة القيمة المضافة؟')}<select id="imp-registered">${options}</select></label>
        <label>${t('Date of customs clearance','متى تمّ الإفراج الجمركي؟')}<input id="imp-date" type="date"></label>
        <div class="tw-actions"><button type="button" class="btn btn-gold" id="imp-demo">${t('Try the AED 1,000 example','جرّب مثال 1,000 درهم')}</button><button type="button" class="tw-link" id="imp-clear">${t('Clear','مسح الإجابات')}</button></div>
        <div class="tw-verdict" id="imp-result" role="status" aria-atomic="true">${t('Enable JavaScript to check your answers.','فعّل جافاسكربت لفحص الإجابات.')}</div>
        <small>${t('Only this import exclusion is tested. Check all other obligations separately.','الفحص خاص باستثناء الاستيراد هذا فقط. راجع بقية الالتزامات بشكل مستقل.')}</small>
      </section>
    </div>
    <div class="tw-body">
      <section><h2>${t('What changes at the boundary?','ماذا يحدث عند الحدّ؟')}</h2>
      <p>${t('Assume the decision is in force and a qualifying VAT-registered import agent handles the clearance.','نفترض سريان القرار وتولّي وكيل استيراد مستوفٍ للشروط ومسجّل للضريبة إجراءات التخليص.')}</p>
      ${[
        ['1,000.00',t('30 Jun','30 يونيو'),t('Meets both limits','ضمن الحدّين')],
        ['1,000.01',t('30 Jun','30 يونيو'),t('Over by one fils','تجاوز بفلس واحد')],
        ['1,000.00',t('1 Jul','1 يوليو'),t('One day late','بعد الموعد بيوم')]
      ].map(([v,d,s])=>`<div class="tw-row"><bdi dir="ltr">AED ${v}</bdi><span>${d} 2027</span><strong>${s}</strong></div>`).join('')}
      <p>${t('Use the customs value shown on the declaration. If the conditions hold, the exclusion also covers related service fees the import agent charges to the importer. Keep the declaration, clearance date and evidence of the agent’s VAT registration.','اعتمد القيمة الجمركية الواردة في البيان. عند تحقق الشروط يشمل الاستثناء أيضاً رسوم الخدمات المرتبطة بالمعاملة التي يتقاضاها وكيل الاستيراد من المستورد. احتفظ بالبيان وتاريخ الإفراج وإثبات التسجيل الضريبي للوكيل.')}</p></section>
      <section><h2>${t('Two other new exclusions','استثناءان جديدان أيضاً')}</h2>
      <p><b>${t('Board members.','أعضاء مجالس الإدارة.')}</b> ${t('The exclusion covers duties performed by an individual for the board they serve on or its subcommittees, in the public or private sector. Review any separate consulting engagement on its own terms.','يشمل الاستثناء مهام الشخص الطبيعي بصفته عضواً لصالح مجلس الإدارة الذي ينتمي إليه أو لجانه الفرعية في القطاع الحكومي أو الخاص. راجع أي عقد استشارات منفصل على حدة.')}</p>
      <p><b>${t('Individuals.','الأشخاص الطبيعيون.')}</b> ${t('The exclusion covers business transactions by individuals who are not taxable persons for VAT. Check their tax status. A missing VAT number alone does not settle it.','يشمل الاستثناء معاملات الأعمال التي يجريها شخص طبيعي غير خاضع لضريبة القيمة المضافة. تحقّق من صفته الضريبية، فغياب رقم التسجيل وحده لا يحسمها.')}</p>
      <a class="tw-link" href="${watch}#md-256-2026">${t('Also check cash payments and input VAT','راجع أيضاً السداد النقدي وضريبة المدخلات')} ↗</a>
      </section></div>
      <aside class="tw-note">${t('These changes concern electronic invoice exchange and reporting. They do not by themselves change the VAT amount or waive customs duties. Failing this check does not establish that e-invoicing is mandatory for your transaction.','تخصّ التعديلات تبادل الفواتير الإلكترونية والإبلاغ عنها. لا تغيّر بحدّ ذاتها مبلغ الضريبة ولا تُسقط الرسوم الجمركية. عدم تحقق هذا الاستثناء وحده لا يعني إلزام المعاملة بالفوترة الإلكترونية.')}</aside>
      <a class="btn btn-gold" href="${watch}#alerts">${t('Subscribe to Tax Watch','اشترك في تنبيهات المرصد')}</a>
    </article>
    </div><script src="/watch-import.js?v=${ASSET_V}" defer></script>`;
}
