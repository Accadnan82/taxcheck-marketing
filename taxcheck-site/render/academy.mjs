import { readFileSync } from 'node:fs';
import { esc, attr } from '../lib/html.mjs';
import { href, SOCIAL } from '../lib/layout.mjs';

const lessons = JSON.parse(readFileSync(new URL('../content/academy.json', import.meta.url), 'utf8'));

export function academyMeta(lang) {
  return lang === 'ar' ? {
    title: 'أكاديمية تاكس تشيك',
    description: 'تعلّم إضافة عميل وتحديد فترة ضريبية ومراجعة ملفات المكتب من خلال دروس مصوّرة وبيانات تجريبية.',
  } : {
    title: 'TaxCheck Academy',
    description: 'Learn how to add clients, set tax periods and review your firm’s workload with illustrated lessons and sample data.',
  };
}

export function renderAcademy({ lang }) {
  const ar = lang === 'ar';
  const pick = (en, arabic) => ar ? arabic : en;
  const { title } = academyMeta(lang);
  const code = lang.toUpperCase();
  const url = id => `/lessons/${code}/TaxCheck-${id}-${code}.mp4`;
  const playlist = lessons.map(({ id, [lang]: lesson }, index) => `
    <li>
      <a href="${url(id)}" data-lesson="${id}" ${index ? '' : 'aria-current="true"'}>
        <span class="ac-no">${id.slice(0, 2)}</span><span>${esc(lesson.title)}</span><span dir="ltr">0:18</span>
      </a>
      <template><ol>${lesson.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol></template>
    </li>`).join('');
  const first = lessons[0][lang];
  return `
    <section class="wrap ac" data-academy>
      <div class="ac-heading">
        <div>
          <p class="ac-kicker">${pick('20 illustrated lessons · 18 seconds each', '٢٠ درساً مصوّراً · ١٨ ثانية لكل درس')}</p>
          <h1>${esc(title)}</h1>
          <p>${pick('Follow the steps with sample data. Start with a client or jump to any task.', 'تعلّم ببيانات تجريبية. ابدأ بإضافة عميل أو اختر مباشرةً المهمة التي تهمّك.')}</p>
        </div>
        <a class="btn btn-ghost ac-browse" href="#ac-list-title">${pick('Browse all lessons', 'اختر درساً')}</a>
        <a class="btn btn-ghost ac-channel" href="${SOCIAL.youtube}">${pick('Watch on YouTube', 'قناة يوتيوب')}</a>
      </div>
      <div class="ac-grid">
        <div class="ac-stage" id="lesson">
          <video controls playsinline preload="metadata" width="1080" height="1350" aria-labelledby="ac-title" aria-describedby="ac-steps" src="${url(lessons[0].id)}"></video>
          <div class="ac-info">
            <p class="ac-kicker"><bdi dir="ltr"><span data-number>01</span> / 20</bdi></p>
            <h2 tabindex="-1" aria-live="polite" id="ac-title">${esc(first.title)}</h2>
            <div id="ac-steps"><ol>${first.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol></div>
            <div class="ac-actions" hidden>
              <button type="button" class="btn btn-ghost" data-prev disabled>${pick('Previous', 'السابق')}</button>
              <button type="button" class="btn btn-gold" data-next>${pick('Next lesson', 'الدرس التالي')}</button>
            </div>
          </div>
        </div>
        <aside aria-labelledby="ac-list-title">
          <h2 id="ac-list-title">${pick('All lessons', 'كل الدروس')}</h2>
          <input type="search" hidden aria-label="${attr(pick('Search lessons', 'ابحث في الدروس'))}" placeholder="${attr(pick('Search by task…', 'ابحث عن مهمة…'))}">
          <p role="status" hidden>${pick('No match. Try another word.', 'لم نجد هذا الدرس. جرّب كلمة أخرى.')}</p>
          <ul>${playlist}</ul>
        </aside>
      </div>
      <div class="ac-try">
        <div><h2>${pick('Which client needs a reviewer?', 'أيّ عميل يحتاج إلى مراجع؟')}</h2>
        <p>${pick('Use the sample portfolio to find an overdue file without an assigned reviewer.', 'جرّب البحث في الملفات النموذجية عن ملف متأخر لم يُعيَّن له مراجع.')}</p></div>
        <a class="btn btn-gold" data-ac-sample href="${href(lang,'accountants')}">${pick('Try the sample portfolio', 'جرّب ملفات المكتب')}</a>
      </div>
    </section>`;
}
