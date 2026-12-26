import { esc } from '../lib/html.mjs';
import { bulletins } from '../lib/bulletins.mjs';

export const medical = bulletins.find(b => b.id === 'cd-195-2026');

const decision = 'https://mof.gov.ae/wp-content/uploads/2026/12/CD-195-of-2026-on-Medical-Products-Subject-to-Value-Added-Tax-at-Zero-Rate-';
const law = 'https://uaelegislation.gov.ae/en/legislations/2751/download#page=20';
const oldDecision = 'https://tax.gov.ae/-/media/Files/FTA/links/Legislation/VAT/04-Cabinet-Decision-No-56-of-2017-on-Medications-and-Medical-Equipment.pdf';
const vatLaw = 'https://www.uaelegislation.gov.ae/en/legislations/1227/download#page=8';

export function renderMedicalWatch(lang) {
  const t = (en, ar) => lang === 'ar' ? ar : en;
  return `<article id="${medical.id}" class="tw-body">
    <section>
      <div class="tw-tag">${t('VAT · Cabinet Decision 195 of 2026','ضريبة القيمة المضافة · قرار مجلس الوزراء 195 لسنة 2026')}</div>
      <h2>${esc(medical[lang].title)}</h2>
      <p>${t('Issued 11 December 2026. Announced by the Ministry of Finance on 25 December 2026. Article 5 sets the effective date at 1 October 2026. Article 4 repeals Decision 56 of 2017.',
        'صدر في 11 ديسمبر 2026 وأعلنت عنه وزارة المالية في 25 ديسمبر 2026. تحدد المادة 5 تاريخ العمل به في 1 أكتوبر 2026، وتلغي المادة 4 القرار 56 لسنة 2017.')}</p>
      <p>${t('Affected files include suppliers and importers of medical products, pharmacies, distributors and accounting teams reviewing these businesses. Article 1 uses the medical product definition in Federal Decree-Law 38 of 2024, Article 2(1), as amended or replaced.',
        'تشمل الملفات المتأثرة مورّدي المنتجات الطبية ومستورديها والصيدليات والموزعين ومكاتب المحاسبة التي تراجع أعمالهم. وتحيل المادة 1 في تعريف المنتج الطبي إلى البند 1 من المادة 2 من المرسوم بقانون اتحادي 38 لسنة 2024 وتعديلاته أو ما يحل محله.')}</p>
      <p>${t('The replaced rule referred to registration with, or permission or approval from, the Ministry of Health and Prevention. The new decision specifies the product definition and the permit or approval categories under the current regulatory authority.',
        'كان القرار الملغى يشير إلى التسجيل لدى وزارة الصحة ووقاية المجتمع أو إذنها أو موافقتها. ويحدد القرار الجديد تعريف المنتج وفئات الأذونات والموافقات لدى الجهة التنظيمية الحالية.')}
        <a class="tw-link" href="${oldDecision}">${t('Previous Decision 56/2017 · Article 2','القرار السابق 56/2017 · المادة 2 (بالإنجليزية)')}</a></p>
      <h3>${t('Check the evidence under Article 2','افحص مستندات الأهلية وفق المادة 2')}</h3>
      <p>${t('For supply or import of a qualifying medical product, Article 2(1) allows an import permit or one of four approvals from the Emirates Drug Establishment: marketing, conditional marketing, emergency use or exclusive marketing.',
        'يشترط البند 1 من المادة 2 لتطبيق نسبة الصفر على توريد أو استيراد المنتج الطبي المؤهل وجود إذن استيراد أو إحدى موافقات مؤسسة الإمارات للدواء الأربع: التسويقية، التسويقية المشروطة، الاستخدام الطارئ أو التسويق الحصري.')}</p>
      <p>${t('Article 2(2) excludes cosmetics, nutritional supplements and other pharmaceutical products without a medical effect on human health, as well as products specified by ministerial decision. Article 3 provides for implementation decisions.',
        'يستبعد البند 2 من المادة 2 المستحضرات التجميلية والمكملات الغذائية والمنتجات الصيدلانية الأخرى التي لا تأثير طبياً لها على صحة الإنسان، وأي منتجات يحددها قرار من وزير المالية. وتنظّم المادة 3 إصدار القرارات التنفيذية.')}</p>
      <a class="tw-link" href="${decision}${t('En','Ar')}.pdf">${t('Ministry of Finance · Articles 1–5 (PDF)','وزارة المالية · المواد 1–5 (PDF)')} ↗</a>
      · <a class="tw-link" href="${law}">${t('Federal Decree-Law 38/2024 · Article 2','المرسوم بقانون 38/2024 · المادة 2 (بالإنجليزية)')}</a>
    </section>
    <section>
      <h3>${t('Worked example in AED','مثال رقمي بالدرهم')}</h3>
      <p>${t('Assume two separate domestic supplies, each AED 20,000 before VAT, made by a VAT-registered business after 1 October 2026. One meets Article 2(1) and has no exclusion. The other is ordinarily taxable at 5% and has no other relief.',
        'نفترض توريدين محليين مستقلين بعد 1 أكتوبر 2026، قيمة كل منهما 20,000 درهم قبل الضريبة، من منشأة مسجلة. الأول مستوفٍ للبند 1 دون استثناء، والآخر خاضع للنسبة الأساسية 5٪ دون تسهيل آخر.')}</p>
      <div class="tw-row"><span>${t('Qualifying supply','التوريد المؤهل')}</span><bdi dir="ltr">20,000 × 0% = 0 AED</bdi></div>
      <div class="tw-row"><span>${t('Standard-rated supply','التوريد الخاضع للنسبة الأساسية')}</span><bdi dir="ltr">20,000 × 5% = 1,000 AED</bdi></div>
      <p>${t('The AED 1,000 difference illustrates output VAT under these assumptions. Actual treatment depends on the product, its evidence and transaction. A zero-rated taxable supply still needs to be recorded and reported correctly.',
        'يوضح الفرق البالغ 1,000 درهم أثر ضريبة المخرجات وفق هذه الفرضيات. تتوقف المعاملة الفعلية على المنتج ومستنداته والمعاملة. ويظل التوريد الخاضع للصفر توريداً خاضعاً للضريبة يتطلب التسجيل والإفصاح الصحيحين.')}</p>
      <a class="tw-link" href="${vatLaw}">${t('VAT Law · Article 3 (standard rate)','قانون القيمة المضافة · المادة 3 (النسبة الأساسية بالإنجليزية)')} ↗</a>
      <h3>${t('Review before the next applicable return','راجع قبل الإقرار التالي المستحق')}</h3>
      <ol>
        <li>${t('Map product codes to classification and the applicable permit or approval, including its scope and validity.',
          'اربط أكواد المنتجات بالتصنيف وإذن الاستيراد أو الموافقة المنطبقة، مع التحقق من نطاقها وصلاحيتها.')}</li>
        <li>${t('Review supply and import records from 1 October 2026, tax codes and affected invoices, including returns already filed.',
          'راجع سجلات التوريد والاستيراد من 1 أكتوبر 2026 والأكواد والفواتير المتأثرة، بما فيها الإقرارات المقدمة.')}</li>
        <li>${t('If a difference is identified, assess the applicable invoice and return correction procedure before posting an adjustment. Confirm the filing date for each client in EmaraTax.',
          'عند اكتشاف فرق، حدّد إجراء تصحيح الفاتورة والإقرار المنطبق قبل تسجيل التسوية. تحقّق من موعد الإقرار الخاص بكل عميل في إمارات تاكس.')}</li>
      </ol>
      <p>${t('The FTA calendar lists 28 December 2026 for VAT returns due on that date. Decision 195 sets an effective date and does not introduce a separate filing deadline.',
        'تورد أجندة الهيئة 28 ديسمبر 2026 للإقرارات المستحقة في ذلك التاريخ. يحدد القرار 195 تاريخ النفاذ ولا يستحدث موعد تقديم مستقلاً.')}
        <a class="tw-link" href="https://tax.gov.ae/en/VAT.aspx">${t('FTA calendar','أجندة الهيئة')} ↗</a></p>
    </section>
  </article>`;
}
