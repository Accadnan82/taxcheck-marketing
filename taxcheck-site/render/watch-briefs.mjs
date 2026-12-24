import { href } from '../lib/layout.mjs';
import { esc } from '../lib/html.mjs';
import { bulletins } from '../lib/bulletins.mjs';

const articles = {
  'fta-9-2026': {
    pdf: 'https://tax.gov.ae/Datafolder/Files/Legislation/2026/2026-09%20-%20%20CT%20-%20Revenue%20and%20Turnover%20for%20transactions%20with%20Related%20Parties.pdf',
    en: {
      label: 'Corporate tax · FTA Directive 9/2026',
      source: 'FTA directive, clauses 1–3 (PDF)',
      index: 'https://tax.gov.ae/en/legislation.aspx',
      indexTitle: 'FTA legislation index',
      scope: 'If a client trades with related parties, start with the accounting standards under Ministerial Decision 114/2023. Check revenue under Article 1 of the Corporate Tax Law and turnover under Cabinet Decision 49/2023 for natural persons.',
      example: 'A service provider records AED 900,000 from unrelated customers and AED 80,000 from a related party. Suppose a documented comparison supports AED 120,000 for the same service on comparable terms, with no other differences.',
      rows: [['Recorded revenue','900,000 + 80,000 = 980,000'],['Comparison amount','900,000 + 120,000 = 1,020,000'],['Difference to review','1,020,000 − 980,000 = 40,000']],
      caution: 'The AED 40,000 is a pricing difference to investigate. It does not by itself establish tax due or require a journal entry.',
      steps: [
        'Identify related parties under Article 35. Include arrangements as well as invoiced transactions.',
        'Before finalising revenue or turnover tests, document the method, comparable terms and any adjustments under Article 34(2)–(5).',
        'Keep the top-up tax analysis separate. Clause 2 excludes Decision 142/2024 read with Article 3(3) of the Corporate Tax Law from clause 1.'
      ],
      timing: 'Clause 3 covers periods starting on or after 1 January 2026. A period beginning 1 July 2025 falls outside this directive even if it ends in 2026. There is no separate filing deadline in the directive.',
      dates: 'Page 3 gives 18 December 2026 as the issue date and ties effect to issuance. The FTA index lists 23 December 2026 for both issue and publication. Check the discrepancy if the exact date affects the file.'
    },
    ar: {
      label: 'ضريبة الشركات · توجيه الهيئة 9/2026',
      source: 'نص توجيه الهيئة، البنود 1 إلى 3 (PDF)',
      index: 'https://tax.gov.ae/ar/legislation.aspx',
      indexTitle: 'فهرس تشريعات الهيئة',
      scope: 'إذا تعامل عميلك مع طرف مرتبط، ابدأ بالمعايير المحاسبية المعمول بها وفق القرار الوزاري 114 لسنة 2023. راجع الإيرادات بتعريف المادة 1 من قانون ضريبة الشركات، والعائدات وفق قرار مجلس الوزراء 49 لسنة 2023 الخاص بالأشخاص الطبيعيين.',
      example: 'سجّلت منشأة خدمات 900,000 درهم من عملاء مستقلين و80,000 درهم من طرف مرتبط. نفترض أن مقارنة موثّقة تدعم سعراً محايداً قدره 120,000 درهم للخدمة نفسها بشروط مماثلة ودون فروق أخرى.',
      rows: [['الإيرادات المسجّلة','900,000 + 80,000 = 980,000'],['مبلغ المقارنة','900,000 + 120,000 = 1,020,000'],['الفرق للمراجعة','1,020,000 − 980,000 = 40,000']],
      caution: 'فرق التسعير البالغ 40,000 درهم يستدعي المراجعة. ولا يكفي وحده لإثبات ضريبة مستحقة أو إجراء قيد محاسبي.',
      steps: [
        'حدّد الأطراف المرتبطة وفق المادة 35، وراجع الترتيبات إلى جانب المعاملات المفوترة.',
        'قبل اعتماد اختبارات الإيرادات والعائدات، وثّق طريقة تحديد السعر المحايد وشروط المقارنة وأي تعديلات وفق البنود من 2 إلى 5 من المادة 34.',
        'افصل ملف الضريبة التكميلية. يستثني البند 2 من حكم البند 1 القرار 142 لسنة 2024 مقروءاً مع البند 3 من المادة 3 من قانون ضريبة الشركات.'
      ],
      timing: 'يشمل البند 3 الفترات التي تبدأ في 1 يناير 2026 أو بعده. فالفترة التي بدأت في 1 يوليو 2025 لا يشملها التوجيه حتى لو انتهت في 2026. لم يحدّد التوجيه مهلة تقديم مستقلة.',
      dates: 'تذكر الصفحة الثالثة أن تاريخ الإصدار هو 18 ديسمبر 2026 وأن النفاذ من تاريخ الإصدار. يورد فهرس الهيئة 23 ديسمبر 2026 للإصدار والنشر معاً. تحقّق من هذا الاختلاف إذا كان اليوم الدقيق مؤثراً في الملف.'
    }
  },
  'cd-194-2026': {
    pdf: 'https://mof.gov.ae/wp-content/uploads/2026/12/Cabinet-Decision-No.-194-of-2026-on-the-Amendment-of-Certain-Provisions-of-Cabinet-Decision-No.-142-of-2024-EN.pdf',
    en: {
      label: 'Top-up tax · Cabinet Decision 194/2026',
      source: 'Ministry of Finance · Decision and annex (English PDF)',
      index: 'https://mof.gov.ae/en/financial-legislation/',
      indexTitle: 'Ministry legislation index',
      scope: 'For UAE entities, joint ventures and JV subsidiaries subject to top-up tax under Decision 142/2024, check the reporting year and the group’s transition history before setting a due date.',
      example: 'Assume the amended rules apply, the reporting year ended 31 December 2025 and no extension applies. Article 8.1.2 gives two possible deadlines for the top-up tax return.',
      rows: [['Ordinary deadline · 15 months','31 March 2027'],['First transition year · 18 months','30 June 2027']],
      caution: 'Use 18 months only if this is the first transition year of any constituent entity, joint venture or JV subsidiary of the group. These are filing dates for the top-up tax return.',
      steps: [
        'Confirm who files under Article 8.1.1 and document any appointment under Article 17 Bis (1). Check Pillar Two information reporting and notifications separately under Articles 15.1 and 15.4.',
        'Revisit the transitional country-by-country reporting safe harbour. The extended window requires a year starting before 1 January 2028 and ending before 1 July 2029. Check all other conditions under Article 8.2.1.',
        'Check the simplified effective tax rate election for years starting from 31 December 2025 and the substance-based tax incentive election from 1 January 2026. Each has its own tests under Articles 8.2.4 and 8.2.5.'
      ],
      timing: 'Article 17 Bis (2) bars using non-refundable credits under Decree-Law 47/2022 against top-up tax. Assuming AED 100,000 of top-up tax, a credit of AED 20,000 of this type and no other offsets, the liability remains AED 100,000.',
      dates: 'Issued 11 December 2026 and announced 23 December. Articles 1–3 amend the annex to Decision 142/2024 for fiscal years starting from 1 January 2025, subject to specific start dates. Verify Official Gazette publication before relying on the changes. Entry into force is the following day.'
    },
    ar: {
      label: 'الضريبة التكميلية · قرار مجلس الوزراء 194/2026',
      source: 'وزارة المالية · القرار والملحق بالإنجليزية (PDF)',
      index: 'https://mof.gov.ae/ar/financial-legislation/',
      indexTitle: 'فهرس الوزارة والنص العربي',
      scope: 'إذا كان مكتبك يتولّى ملفات كيانات أو مشاريع مشتركة أو شركات تابعة لمشاريع مشتركة في الإمارات تخضع للضريبة التكميلية وفق القرار 142 لسنة 2024، فراجع السنة المالية وسجلّ السنوات الانتقالية للمجموعة قبل تثبيت الموعد.',
      example: 'نفترض سريان التعديلات وانتهاء السنة المالية المشمولة بالتقرير في 31 ديسمبر 2025 وعدم وجود تمديد. تحدّد المادة 8.1.2 مهلة إقرار الضريبة التكميلية وفق حالة المجموعة.',
      rows: [['المهلة المعتادة · 15 شهراً','31 مارس 2027'],['السنة الانتقالية الأولى · 18 شهراً','30 يونيو 2027']],
      caution: 'تسري مهلة 18 شهراً فقط إذا كانت تلك السنة أول سنة انتقالية لأي كيان مكوّن أو مشروع مشترك أو شركة تابعة لمشروع مشترك في المجموعة. يخص الموعدان تقديم إقرار الضريبة التكميلية.',
      steps: [
        'حدّد من سيقدّم الإقرار وفق المادة 8.1.1 ووثّق أي تعيين وفق المادة 17 مكرراً (1). راجع إقرار معلومات الركيزة الثانية والإخطارات بشكل مستقل وفق المادتين 15.1 و15.4.',
        'أعد تقييم الملاذ الآمن الانتقالي للتقارير حسب كل دولة. تشمل الفترة الممددة السنوات التي تبدأ قبل 1 يناير 2028 وتنتهي قبل 1 يوليو 2029، مع مراعاة بقية شروط المادة 8.2.1.',
        'افحص أهلية اختيار الملاذ الآمن لمعدل الضريبة الفعلي المبسّط للسنوات التي تبدأ من 31 ديسمبر 2025، وملاذ الحوافز الضريبية المرتبطة بالنشاط الاقتصادي الفعلي من 1 يناير 2026، وفق الشروط الخاصة بكل منهما في المادتين 8.2.4 و8.2.5.'
      ],
      timing: 'تمنع المادة 17 مكرراً (2) استخدام الأرصدة الضريبية غير القابلة للاسترداد المقررة بموجب المرسوم بقانون 47 لسنة 2022 لتخفيض الضريبة التكميلية. بافتراض ضريبة تكميلية قدرها 100,000 درهم ورصيد من هذا النوع قدره 20,000 درهم ودون مقاصات أخرى، تبقى الضريبة 100,000 درهم.',
      dates: 'صدر القرار في 11 ديسمبر 2026 وأعلنت عنه الوزارة في 23 ديسمبر. تعدّل المواد 1 إلى 3 ملحق القرار 142 لسنة 2024 للسنوات المالية التي تبدأ من 1 يناير 2025، مع مراعاة تواريخ الأحكام الخاصة. تحقّق من تاريخ نشر القرار في الجريدة الرسمية قبل تطبيقه، فالنفاذ في اليوم التالي للنشر.'
    }
  }
};

export const briefs = bulletins.filter(b => articles[b.id]).map(b => ({...b, copy: articles[b.id]}));

export function renderBrief({lang, route}) {
  const b = briefs.find(item => item.route === route);
  const c = b.copy[lang];
  const watch = href(lang, 'tax-watch');
  const t = (en, ar) => lang === 'ar' ? ar : en;
  return `<div class="wrap tw">
    <div class="tw-bar"><a href="${watch}">${t('UAE Tax Watch','المرصد الضريبي الإماراتي')}</a>
      <a href="${watch}#alerts">${t('Get alerts','اشترك بالتنبيهات')}</a></div>
    <article id="${b.id}">
      <div class="tw-grid">
        <div class="tw-intro">
          <div class="tw-tag">${esc(c.label)}</div>
          <h1>${esc(b[lang].title)}</h1>
          <p>${esc(c.scope)}</p>
          <a class="tw-link" href="${esc(b.copy.pdf)}">${esc(c.source)}</a>
          <small>${t('Reviewed 24 December 2026','تاريخ المراجعة 24 ديسمبر 2026')}</small>
        </div>
        <section class="tw-box">
          <h2>${t('Worked example','مثال تطبيقي')}</h2>
          <p>${esc(c.example)}</p>
          ${c.rows.map(([label,value]) => `<div class="tw-row"><span>${esc(label)}</span><bdi dir="${value.includes('=') ? 'ltr' : 'auto'}">${esc(value)}</bdi></div>`).join('')}
          <p>${esc(c.caution)}</p>
        </section>
      </div>
      <div class="tw-body">
        <section><h2>${t('File review','خطوات مراجعة الملف')}</h2>
          <ol>${c.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol>
        </section>
        <section><h2>${t('Scope and dates','نطاق التطبيق والتواريخ')}</h2>
          <p>${esc(c.timing)}</p>
          <aside class="tw-note">${esc(c.dates)} <a class="tw-link" href="${c.index}">${esc(c.indexTitle)}</a></aside>
        </section>
      </div>
    </article>
  </div>`;
}
