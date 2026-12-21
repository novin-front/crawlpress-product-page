(() => {
  'use strict';

  const examples = {
    product: {
      type: 'محصول نمونه',
      icon: 'watch-sample.webp',
      title: 'ساعت مکانیکی آبان',
      url: 'example.com/watches/aban',
      review: 'صفحهٔ سرمه‌ای · بند چرمی · دستهٔ ساعت مچی',
      draft: 'پیش‌نویس ووکامرس · آمادهٔ بررسی در پیشخوان',
    },
    content: {
      type: 'نوشتهٔ نمونه',
      icon: 'icons/article-3d.webp',
      title: 'راهنمای نگهداری از ساعت مکانیکی',
      url: 'example.com/journal/watch-care',
      review: 'عنوان، خلاصه و تصویر شاخص · مقصد: نوشتهٔ وردپرس',
      draft: 'پیش‌نویس وردپرس · آمادهٔ بررسی در ویرایشگر',
    },
  };

  const byId = id => document.getElementById(id);
  const demo = byId('demo');
  const routes = [...demo.querySelectorAll('[data-route]')];
  const progress = [...demo.querySelectorAll('.demo-progress li')];
  const result = byId('demo-result');
  const stage = demo.closest('.hero-stage');
  const reset = byId('reset');
  const advance = byId('advance');
  let route = 'product';
  let phase = 0;

  function renderSample(announce = true) {
    const example = examples[route];
    const status = [example.type, 'آمادهٔ بازبینی', 'پیش‌نویس آزمایشی ساخته شد'][phase];
    stage.dataset.phase = result.dataset.phase = ['source', 'review', 'draft'][phase];
    byId('sample-icon').src = 'assets/' + (phase === 2 ? 'icons/review.svg' : example.icon);
    byId('sample-status').textContent = status;
    byId('sample-title').textContent = example.title;
    const detail = byId('sample-detail');
    if (phase === 0) {
      const address = document.createElement('bdi');
      address.textContent = example.url;
      detail.replaceChildren(address);
    } else {
      detail.textContent = phase === 1 ? example.review : example.draft;
    }
    routes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.route === route)));
    progress.forEach((step, index) => {
      if (index === phase) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    reset.hidden = phase !== 1;
    advance.firstChild.textContent = ['پیش‌نمایش منبع ', 'ساخت پیش‌نویس آزمایشی ', 'شروع دوباره '][phase];
    if (announce) byId('demo-announcement').textContent = [status, example.title, detail.textContent].join('، ');
    result.classList.toggle('is-reading', phase === 1);
    result.classList.toggle('is-drafted', phase === 2);
  }

  routes.forEach(button => button.addEventListener('click', () => {
    route = button.dataset.route;
    phase = 0;
    renderSample();
  }));
  function resetSample() {
    route = 'product';
    phase = 0;
    renderSample();
    advance.focus();
  }
  advance.addEventListener('click', () => {
    if (phase === 2) {
      resetSample();
      return;
    }
    phase += 1;
    renderSample();
  });
  reset.addEventListener('click', resetSample);
  demo.querySelector('.route-group').hidden = false;
  demo.querySelector('.demo-actions').hidden = false;
  renderSample(false);

  const lab = byId('ai-lab');
  const aiRoutes = [...lab.querySelectorAll('[data-ai-kind]')];
  const aiExamples = {
    product: {
      image: 'watch-sample.webp',
      alt: 'تصویر مفهومی ساعت مکانیکی نمونه',
      fields: [
        ['عنوان', 'ساعت آبان', 'ساعت مکانیکی آبان با صفحهٔ سرمه‌ای'],
        ['خلاصه', 'ساعت مکانیکی با بند چرمی.', 'صفحهٔ سرمه‌ای و بند چرمی، ترکیب اصلی ساعت مکانیکی آبان هستند.'],
        ['توضیحات محصول', 'ساعت آبان صفحهٔ سرمه‌ای و بند چرمی دارد.', 'صفحهٔ سرمه‌ای ساعت مکانیکی آبان با بند چرمی هماهنگ است. برای انتخاب، جنس بند و خوانایی صفحه را در نظر بگیرید.'],
        ['عنوان سئو', 'آبان | فروشگاه نمونه', 'ساعت مکانیکی آبان | صفحهٔ سرمه‌ای و بند چرمی'],
      ],
    },
    article: {
      image: 'icons/article-3d.webp',
      alt: '',
      fields: [
        ['عنوان', 'نگهداری ساعت', 'راهنمای نگهداری از ساعت مکانیکی'],
        ['خلاصه', 'این نوشته دربارهٔ مراقبت از ساعت است.', 'برای مراقبت از قاب و بند، راهنمای سازنده را ببینید و ساعت را پس از استفاده در محل خشک نگه دارید.'],
        ['بخشی از متن', 'بند ساعت را طبق راهنما تمیز کنید.', 'قبل از نظافت بند، روش پیشنهادی سازنده را بررسی کنید. دستور نگهداری بند چرمی ممکن است با قاب ساعت متفاوت باشد.'],
        ['عنوان سئو', 'نگهداری ساعت', 'راهنمای مراقبت از ساعت مکانیکی و بند چرمی'],
      ],
    },
  };
  const fieldList = byId('ai-fields');
  const preview = byId('ai-preview');
  const apply = byId('ai-apply');
  let aiRoute = 'product';
  let workingCopy = [];

  function element(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }

  function showWorkingCopy(changed = []) {
    const example = aiExamples[aiRoute];
    const heading = element('h4', 'پیش‌نمایش نسخهٔ کاری');
    const photo = document.createElement('img');
    photo.src = 'assets/' + example.image;
    photo.alt = example.alt;
    photo.width = 200;
    photo.height = 188;
    photo.loading = 'lazy';
    const details = document.createElement('dl');
    example.fields.forEach(([label], index) => {
      const value = element('dd', workingCopy[index]);
      if (changed.includes(index)) value.classList.add('updated');
      details.append(element('dt', label), value);
    });
    preview.replaceChildren(photo, heading, details);
  }

  function loadAiExample() {
    const { fields } = aiExamples[aiRoute];
    workingCopy = fields.map(([, before]) => before);
    fieldList.replaceChildren(...fields.map(([label, before, after], index) => {
      const field = document.createElement('label');
      field.className = 'ai-field';
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = String(index);
      const title = element('span', label);
      const current = element('span', 'فعلی: ' + before);
      const suggestion = element('span', 'پیشنهاد: ' + after);
      current.className = 'ai-current';
      suggestion.className = 'ai-suggestion';
      field.append(checkbox, title, current, suggestion);
      return field;
    }));
    apply.disabled = true;
    showWorkingCopy();
  }

  aiRoutes.forEach(button => button.addEventListener('click', () => {
    if (button.dataset.aiKind === aiRoute) return;
    aiRoute = button.dataset.aiKind;
    aiRoutes.forEach(routeButton => routeButton.setAttribute('aria-pressed', String(routeButton === button)));
    loadAiExample();
    byId('ai-announcement').textContent = 'نمونهٔ ' + button.textContent + ' نمایش داده شد.';
  }));
  fieldList.addEventListener('change', () => {
    apply.disabled = !fieldList.querySelector('input:checked');
  });
  apply.addEventListener('click', () => {
    const selected = [...fieldList.querySelectorAll('input:checked')];
    for (const checkbox of selected) {
      const index = Number(checkbox.value);
      workingCopy[index] = aiExamples[aiRoute].fields[index][2];
    }
    showWorkingCopy(selected.map(checkbox => Number(checkbox.value)));
    byId('ai-announcement').textContent = 'پیشنهادهای انتخاب‌شده در پیش‌نمایش اعمال شدند.';
  });
  byId('ai-reset').addEventListener('click', () => {
    loadAiExample();
    byId('ai-announcement').textContent = 'نسخهٔ کاری به متن اولیه برگشت.';
  });
  lab.querySelector('.route-group').hidden = false;
  lab.querySelector('.ai-actions').hidden = false;
  loadAiExample();

  const tabs = document.querySelector('.gallery-tabs');
  const panels = [...tabs.querySelectorAll('[data-screen]')];
  let selection = 0;
  tabs.hidden = false;
  panels.forEach(button => button.addEventListener('click', async () => {
    const attempt = ++selection;
    const src = 'assets/' + button.dataset.screen + '.webp';
    const caption = byId('screen-caption');
    const label = button.textContent.trim();
    const next = new Image();
    next.src = src;
    try {
      await next.decode();
    } catch {
      if (attempt === selection) caption.textContent = 'تصویر «' + label + '» بارگذاری نشد. دوباره امتحان کن.';
      return;
    }
    if (attempt !== selection) return;
    const current = byId('screen');
    next.id = current.id;
    next.className = 'screen-enter';
    next.alt = 'تصویر پنل ' + label + ' در Fetchino';
    current.replaceWith(next);
    byId('screen-link').href = src;
    caption.textContent = label + '؛ برای دیدن اندازهٔ اصلی روی تصویر بزن.';
    panels.forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
  }));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add('entered');
        if (target.matches('.handoff') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const sheet = byId('toy-sheet');
          sheet.addEventListener('load', () => target.classList.add('perform'), { once: true });
          sheet.setAttribute('href', target.querySelector('img').src);
          target.querySelector('.replay').onclick = () => {
            target.classList.remove("perform");
            void target.offsetWidth;
            target.classList.add("perform");
          };
        }
        observer.unobserve(target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.scribe, .feature-ribbon, .comparison-grid article, .capability h2, .audience article, .handoff, .ai-details article, .ai-steps li, .advantage-grid article, .ai-lab, .capability figure, .match-example, .sync-illustration, .screens figure, .stack article, .start-grid li').forEach(target => observer.observe(target));
  }
  document.documentElement.classList.add('motion-ready');

  // Pause one-shot motion while the browser tab is hidden.
  function syncVisibility() {
    document.documentElement.classList.toggle('motion-paused', document.hidden);
  }
  document.addEventListener('visibilitychange', syncVisibility);
  syncVisibility();
})();

document.querySelectorAll('.task .choices').forEach(group => {
  group.hidden = false;
  group.addEventListener('click', event => {
    const choice = event.target.closest('[data-example]');
    if (!choice) return;
    group.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button === choice));
    });
    const output = group.nextElementSibling;
    output.textContent = choice.dataset.example;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      output.animate([{opacity: .45, transform: 'translateY(5px)'}, {opacity: 1, transform: 'none'}], 240);
    }
  });
});

const priceRange = document.querySelector('.price-range');
const basePrice = priceRange.querySelector('input');
const methods = document.querySelectorAll('#pricing button');
function calculateExamples() {
  const price = Number(basePrice.value);
  const format = new Intl.NumberFormat('fa-IR');
  priceRange.querySelector('b').textContent = format.format(price);
  const totals = [price, price + 15000, Math.round(price * 1.1)];
  methods.forEach((button, index) => {
    button.dataset.example = format.format(totals[index]) + ' تومان';
    if (button.getAttribute('aria-pressed') === 'true') {
      document.querySelector('#pricing output').textContent = button.dataset.example;
    }
  });
}
priceRange.hidden = false;
basePrice.addEventListener('input', calculateExamples);
calculateExamples();
