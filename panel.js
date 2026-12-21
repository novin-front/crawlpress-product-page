(() => {
  const root = document.querySelector('#workshop');
  const dialog = root.querySelector('dialog');
  const scenes = [...root.querySelectorAll('#one-product, #category, .scene')];
  const tool = dialog.querySelector('select');
  const mount = dialog.querySelector('#mount');
  const forms = {};
  const number = n => n.toLocaleString('fa-IR');
  const money = n => number(n) + ' تومان';
  const write = (form, message) => {
    const out = form.querySelector('output');
    out.textContent = message;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      out.animate([{transform:'translateY(4px)',opacity:.5},{transform:'none',opacity:1}],220);
  };
  function row(parent, text, type, name, value) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = type;
    input.name = name;
    input.value = value;
    if (type === 'checkbox' || type === 'radio') label.append(input, text);
    else label.append(text, input);
    parent.append(label);
    return input;
  }
  const commerce = root.querySelector('#commerce');
  const commerceTitles = {pricing:'قیمت‌گذاری پیش‌نویس', runs:'همگام‌سازی قیمت و موجودی', reports:'گزارش تغییرات محصول', history:'تاریخچهٔ قیمت محصول'};
  let active, draft, commercePage;
  function unmount() {
    if (!active) return;
    if (mount.firstElementChild === commerce) root.querySelector('#commerce-home').append(commerce);
    else active.querySelector('.station').prepend(mount.firstElementChild);
    active = null;
  }
  function show(scene) {
    unmount();
    const linked = draft && commerceTitles[scene.id];
    active = scene;
    dialog.classList.toggle('guided', !!linked || ['one-product','category'].includes(scene.id));
    mount.append(linked ? commerce : forms[scene.id]);
    if (linked) openCommerce(scene.id);
    dialog.classList.toggle('managing',!!linked);
    for (const option of tool.options) {
      if (commerceTitles[option.value]) {
        option.textContent = draft ? commerceTitles[option.value] : document.getElementById(option.value).querySelector('strong').textContent;
      }
    }
    tool.value = scene.id;
    const heading = dialog.querySelector('h3');
    heading.textContent = linked || scene.querySelector('h3').textContent;
    dialog.querySelector('p').textContent = linked ? 'این تغییرها فقط روی پیش‌نویس آزمایشی همین صفحه اعمال می‌شوند.' : scene.querySelector('.scene-copy p:last-child').textContent;
    dialog.querySelectorAll('nav button').forEach(btn => btn.setAttribute('aria-pressed', btn.value === scene.id));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    heading.focus({preventScroll:true});
  }
  tool.onchange = () => show(document.getElementById(tool.value));
  dialog.querySelector('.exit').onclick = () => dialog.close();
  dialog.onclose = unmount;
  dialog.querySelector('.next-tool').onclick = () => show(scenes[(scenes.indexOf(active)+1)%scenes.length]);
  const launch = root.querySelector('.launch');
  launch.hidden = false;
  launch.onclick = () => show(scenes[0]);
  document.querySelectorAll('[data-launch]').forEach(link => {
    link.onclick = event => {
      event.preventDefault();
      show(scenes[0]);
    };
  });
  dialog.querySelectorAll('.more-tools a').forEach(link => link.onclick = () => dialog.close());
  scenes.forEach(scene => {
    const form = forms[scene.id] = scene.querySelector('form');
    form.hidden = false;
    form.addEventListener('submit', event => event.preventDefault());
    const label = scene.querySelector('strong').textContent;
    tool.add(new Option(label, scene.id));
    for (const target of [dialog.querySelector('nav'),scene.querySelector('.station')]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.value = scene.id;
      btn.textContent = target.tagName === 'NAV' ? label : 'تمرین در پنل آزمایشی ↗';
      if (target.tagName === 'NAV') {
        const icon = document.createElement('img');
        icon.src = scene.querySelector('.scene-copy img')?.src || 'assets/icons/catalog-3d.webp';
        icon.alt = '';
        btn.prepend(icon);
      }
      btn.onclick = () => show(scene);
      target.append(btn);
    }
  });

  const events = [];
  function record(message) {
    events.unshift(message);
    events.length = Math.min(10, events.length);
    forms.reports.querySelector('.log').textContent = events.join('\n');
  }
  record('آخرین فعالیت‌های تو در این قسمت ثبت می‌شوند.');
  const journey = forms['one-product'];
  const f = journey.elements;
  const preview = journey.querySelector('.live-item');
  const previous = journey.querySelector('.previous');
  const advance = journey.querySelector('[type=submit]');
  const choices = [[f.useName,f.newName,f.productName],[f.useText,f.newText,f.description],[f.useSeo,f.newSeo,f.seoTitle]];
  let step = 0;
  let sourceURL = '';
  let reviewed = '';
  const controls = commerce.elements;
  const card = commerce.querySelector('.live-item');
  const manage = journey.querySelector('#manage-draft');
  const submitPrice = commerce.querySelector('[data-view=pricing] button');
  const submitSync = commerce.querySelector('[data-view=runs] button');
  const revert = commerce.querySelector('.revert');
  const availability = value => value ? 'موجود' : 'ناموجود';
  const displayOffer = item => money(item.price)+' · '+availability(item.stock);
  const ruleLabel = rule => rule.kind === 'none' ? 'بدون سود' :
    rule.kind === 'percent' ? number(rule.amount)+'٪ سود' : money(rule.amount)+' سود ثابت';
  const markup = (cost,rule) => rule.kind === 'percent' ? Math.round(cost*rule.amount/100) : rule.amount;
  const selectedRule = () => ({
    kind: controls.rule.value,
    amount: controls.rule.value === 'none' ? 0 : Number(controls.gain.value)
  });
  const navigate = id => show(document.getElementById(id));
  manage.onclick = () => navigate('pricing');
  commerce.querySelectorAll('[data-page]').forEach(btn => btn.onclick = () => navigate(btn.dataset.page));

  function createDraft() {
    const price = Number(f.amount.value);
    draft = {price, cost:price, stock:true, rule:{kind:'none',amount:0}, changes:[], previous:null};
    commerce.reset();
    controls.cost.value = controls.offer.value = price;
    card.querySelector('img').src = preview.querySelector('img').src;
    card.querySelector('b').textContent = preview.querySelector('b').textContent;
    card.querySelector('bdi').textContent = sourceURL;
    manage.hidden = false;
    logChange('ساخت پیش‌نویس',draft,'موجودی اولیهٔ نمونه');
  }
  function logChange(action,before,detail) {
    draft.changes.unshift({action,before:displayOffer(before),after:displayOffer(draft),detail});
    card.querySelector('span').textContent = preview.querySelector('span').textContent = displayOffer(draft);
  }
  function applyOffer(action,next,detail) {
    const before = {...draft};
    if (draft.price !== next.price) draft.previous = draft.price;
    Object.assign(draft,next);
    controls.cost.value = controls.offer.value = draft.cost;
    controls.inStock.checked = draft.stock;
    logChange(action,before,detail);
  }
  function drawReport() {
    const list = commerce.querySelector('.changes');
    list.replaceChildren();
    list.scrollTop = 0;
    for (const [i,event] of draft.changes.entries()) {
      const item = document.createElement('li');
      const heading = document.createElement('b');
      heading.textContent = number(draft.changes.length-i)+' · '+event.action;
      const text = event.action === 'ساخت پیش‌نویس' ? event.after :
        'قبل · '+event.before+'\nبعد · '+event.after;
      item.append(heading,text+'\n'+event.detail);
      list.append(item);
    }
    const count = draft.changes.filter(e=>e.before !== e.after).length;
    commerce.querySelector('.summary').textContent = number(count)+' تغییر قیمت یا موجودی · جدیدترین رویداد در بالا';
    revert.hidden = draft.previous === null;
    if (!revert.hidden) revert.textContent = 'بازگردانی قیمت به '+money(draft.previous)+' با حفظ موجودی';
  }
  function quote() {
    const cost = Number(controls.offer.value);
    const price = controls.syncPrice.checked ? cost + markup(cost,draft.rule) : draft.price;
    const stock = controls.syncStock.checked ? controls.inStock.checked : draft.stock;
    return {price,stock,cost:controls.syncPrice.checked ? cost : draft.cost};
  }
  function renderCommerce() {
    if (commercePage === 'reports') return drawReport();
    if (commercePage === 'pricing') {
      const rule = selectedRule();
      controls.gain.parentElement.hidden = controls.gain.disabled = rule.kind === 'none';
      commerce.querySelector('#gain-label').textContent = rule.kind === 'fixed' ? 'سود ثابت (تومان)' : 'درصد سود';
      const cost = Number(controls.cost.value);
      const gain = markup(cost,rule);
      const valid = controls.cost.validity.valid && controls.gain.validity.valid && cost+gain <= 99999999999;
      submitPrice.disabled = !valid;
      commerce.querySelector('.receipt').style.setProperty('--share',valid ? 100*gain/(cost+gain)+'%' : '0%');
      commerce.querySelector('.bill').textContent = valid ?
        'سود · '+money(gain)+'\nقیمت فروش · '+money(cost+gain) : 'مبلغ پایه و سود را بررسی کن.';
      return;
    }
    controls.offer.disabled = !controls.syncPrice.checked;
    controls.inStock.disabled = !controls.syncStock.checked;
    commerce.querySelector('.saved-rule').textContent = 'قاعدهٔ ثبت‌شده · '+ruleLabel(draft.rule)+'؛ قیمت و موجودی منبع را برای این نوبت شبیه‌سازی کن.';
    const next = quote();
    const error = controls.offer.disabled && controls.inStock.disabled ? 'حداقل یک گزینه را فعال کن.' :
      !controls.offer.disabled && !controls.offer.validity.valid ? 'قیمت معتبر وارد کن.' :
      Math.abs(next.price-draft.price) > draft.price*.3 ? 'اختلاف بیش از ۳۰٪ است. قیمت منبع را بررسی کن یا فقط موجودی را تغییر بده.' : '';
    submitSync.disabled = !!error;
    commerce.querySelector('.compare').textContent = error || 'اکنون · '+displayOffer(draft)+'\nپس از تأیید · '+displayOffer(next);
  }
  function openCommerce(id) {
    commercePage = id === 'history' ? 'reports' : id;
    commerce.querySelectorAll('[data-view]').forEach(view => {
      view.hidden = view.dataset.view !== commercePage;
      view.querySelectorAll('input,select,button').forEach(el => el.disabled = view.hidden);
    });
    commerce.querySelectorAll('[data-page]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.page === commercePage));
    write(commerce,'');
    renderCommerce();
  }
  commerce.oninput = () => { write(commerce,'');renderCommerce(); };
  controls.rule.onchange = () => {
    controls.gain.value = controls.rule.value === 'fixed' ? 15000 : 10;
    renderCommerce();
  };
  commerce.onsubmit = event => {
    event.preventDefault();
    renderCommerce();
    if (commercePage === 'pricing' && !submitPrice.disabled) {
      const cost = Number(controls.cost.value);
      const rule = selectedRule();
      applyOffer('قیمت‌گذاری',{cost,rule,price:cost+markup(cost,rule)},money(cost)+' · '+ruleLabel(rule));
      navigate('runs');
      write(commerce,'قیمت فروش ثبت شد. حالا تغییر منبع را امتحان کن.');
    } else if (commercePage === 'runs' && !submitSync.disabled) {
      const next = quote();
      const unchanged = draft.price === next.price && draft.stock === next.stock;
      applyOffer(unchanged ? 'بررسی بدون تغییر' : 'همگام‌سازی',next,
        controls.syncPrice.checked ? 'منبع · '+money(next.cost)+' · '+ruleLabel(draft.rule) : 'فقط موجودی');
      navigate('reports');
      write(commerce,unchanged ? 'قیمت و موجودی تغییری نکردند.' : 'پیش‌نویس به‌روز شد.');
    }
  };
  revert.onclick = () => {
    if (draft.previous === null) return;
    const before = {...draft};
    draft.price = draft.previous;
    draft.previous = null;
    logChange('بازگردانی قیمت',before,'موجودی و قاعدهٔ سود حفظ شدند.');
    drawReport();
    write(commerce,'قیمت قبلی برگشت.');
  };
  function refreshProduct() {
    const [title,description,seo] = choices.map(([check,proposal,original]) => {
      proposal.required = check.checked;
      proposal.disabled = !check.checked;
      return (step >= 2 && check.checked ? proposal : original).value.trim();
    });
    preview.querySelector('small').textContent = ['','پیش‌نمایش زنده','نتیجهٔ انتخاب‌ها','پیش‌نویس آزمایشی ووکامرس ساخته شد'][step];
    preview.querySelector('b').textContent = title;
    preview.querySelector('span').textContent = draft ? displayOffer(draft) : f.amount.value ? money(+f.amount.value) : 'قیمت وارد نشده';
    preview.querySelector('.item-text').textContent = description;
    preview.querySelector('.item-seo').textContent = 'عنوان سئو · '+(seo || 'تعیین نشده');
    preview.querySelector('bdi').textContent = sourceURL;
  }
  function stage(index) {
    step = index;
    [...journey.querySelectorAll('fieldset')].forEach((group,i) => {
      group.hidden = group.disabled = i !== index;
    });
    journey.querySelectorAll('li').forEach((item,i) => {
      item.setAttribute('aria-current',i === index ? 'step' : 'false');
      item.classList.toggle('done',i < index);
    });
    previous.hidden = !index || index === 3;
    preview.hidden = !index;
    advance.textContent = ['پیش‌نمایش محصول','بازنویسی با هوش مصنوعی','تأیید و ساخت پیش‌نویس','شروع محصول جدید'][index];
    refreshProduct();
    dialog.scrollTop = 0;
    (index === 3 ? manage : journey.querySelector('fieldset:not([hidden]) input')).focus({preventScroll:true});
  }
  journey.oninput = ({target}) => {
    target.setCustomValidity('');
    refreshProduct();
  };
  previous.onclick = () => stage(step-1);
  journey.onsubmit = () => {
    if (step === 0) {
      const url = new URL(f.address.value);
      if (!['http:','https:'].includes(url.protocol) || url.username || url.password) {
        f.address.setCustomValidity('نشانی عمومی با http یا https وارد کن.');
        return f.address.reportValidity();
      }
      if (sourceURL !== f.address.value) {
        sourceURL = f.address.value;
        reviewed = '';
        const sample = url.hostname === 'shop.example' && url.pathname === '/watch-w20';
        let slug = url.pathname.split('/').filter(Boolean).pop() || '';
        try { slug = decodeURIComponent(slug); } catch { slug = ''; }
        f.productName.value = sample ? 'ساعت W20' : slug.replace(/[-_]+/g,' ').slice(0,110);
        f.amount.value = sample ? '920000' : '';
        f.description.value = sample ? 'بند چرمی، صفحهٔ گرد، رنگ مشکی' : '';
        f.seoTitle.value = '';
        preview.querySelector('img').src = sample ? 'assets/watch-sample.webp' : 'assets/icons/catalog-3d.webp';
      }
    } else if (step === 1) {
      const title = f.productName.value.trim();
      const facts = f.description.value.trim();
      if (!title || !facts) {
        const missing = title ? f.description : f.productName;
        missing.setCustomValidity('متن را وارد کن.');
        return missing.reportValidity();
      }
      const signature = JSON.stringify([title,facts,f.seoTitle.value]);
      if (signature !== reviewed) {
        reviewed = signature;
        const points = facts.split(/[،,؛\n]/).map(v=>v.trim()).filter(Boolean);
        f.newName.value = (title+' | '+(points[0] || 'مشخصات محصول')).slice(0,160);
        f.newText.value = title+'؛ '+(points.length > 1 ? points.slice(0,-1).join('، ')+' و '+points.at(-1) : facts);
        f.newSeo.value = 'مشخصات و جزئیات '+title;
        choices.forEach(([check,proposal],i)=>{check.checked = i !== 2;proposal.setCustomValidity('');});
      }
    } else if (step === 2) {
      for (const [check,proposal] of choices) {
        if (check.checked && !proposal.value.trim()) {
          proposal.setCustomValidity('پیشنهاد را کامل کن یا تیک آن را بردار.');
          return proposal.reportValidity();
        }
      }
      createDraft();
      record('پیش‌نویس · '+preview.querySelector('b').textContent);
    } else {
      draft = null;
      manage.hidden = true;
      journey.reset();
      sourceURL = reviewed = '';
      return stage(0);
    }
    stage(step+1);
  };
  stage(0);

  // The category walkthrough has its own queue and clock, independent of the single draft.
  function setupBatch(form) {
    const fields = form.elements;
    const steps = [...form.querySelectorAll('fieldset')];
    const next = form.querySelector('[type=submit]');
    const back = form.querySelector('.back-batch');
    const run = form.querySelector('.run-batch');
    const pausePlan = form.querySelector('.pause-batch');
    const progress = form.querySelector('progress');
    const catalogs = [
      ['کلاسیک W20','اسپرت W32','دیجیتال D14','چرمی L40','هوشمند S10'],
      ['آریا A12','رها R20','نووا N15','موج M60','صبا S11'],
      ['نوین N12','آوا A30','راد R11','آریا A20','پویا P10']
    ];
    const digital = [
      ['آیفون ۱۶ پرو','گوشی اپل / ۲۵۶ گیگابایت / تیتانیوم طبیعی','آیفون ۱۶ پرو اپل با رنگ تیتانیوم طبیعی عرضه می‌شود. این نسخه ۲۵۶ گیگابایت فضای ذخیره‌سازی دارد.',89500000],
      ['مک‌بوک ایر M4','لپ‌تاپ اپل / ۱۳ اینچ / ۱۶ گیگابایت رم','این مدل مک‌بوک ایر اپل به تراشهٔ M4 و ۱۶ گیگابایت رم مجهز است و نمایشگر ۱۳ اینچی دارد.',98700000],
      ['آیپد ایر M2','تبلت اپل / ۱۱ اینچ / وای‌فای / ۱۲۸ گیگابایت','آیپد ایر M2 با نمایشگر ۱۱ اینچی و حافظهٔ ۱۲۸ گیگابایتی، نسخهٔ وای‌فای این تبلت اپل است.',46300000],
      ['هدفون سونی WH-1000XM5','رنگ مشکی / بی‌سیم / حذف نویز','هدفون بی‌سیم سونی مدل WH-1000XM5 از قابلیت حذف نویز پشتیبانی می‌کند. رنگ این مدل مشکی است.',21800000],
      ['پلی‌استیشن ۵ اسلیم','کنسول سونی / دیسک‌خور / یک ترابایت','این نسخه از پلی‌استیشن ۵ اسلیم سونی دیسک‌خوان دارد و یک ترابایت فضای ذخیره‌سازی در اختیارت می‌گذارد.',42900000]
    ];
    const rewrite = form.querySelector('.rewrite-group');
    const review = form.querySelector('.copy-review');
    const comparisons = form.querySelector('.comparisons');
    const drafts = form.querySelector('.draft-list');
    const approveAll = form.querySelector('.approve-group');
    let comparing = false;
    function makeComparison(item) {
      const card = form.querySelector('#compare-product').content.firstElementChild.cloneNode(true);
      const edit = card.querySelector('textarea');
      const original = card.querySelector('.keep-original');
      const approved = card.querySelector('.approved');
      card.setAttribute('aria-label',item.title);
      card.querySelector('h4').textContent = item.title;
      card.querySelector('p').textContent = item.source;
      edit.value = item.proposal;
      function invalidate() {
        approved.checked = false;
        edit.disabled = original.checked;
        approved.disabled = !original.checked && !edit.value.trim();
      }
      edit.oninput = original.oninput = invalidate;
      return {card,approved,text:()=>original.checked ? item.source : edit.value.trim()};
    }
    function syncComparisons() {
      rewrite.disabled = !selected.length;
      rewrite.textContent = comparing ? 'رفتن به مقایسهٔ متن‌ها ↓' : '✦ بازنویسی انتخاب‌ها با هوش مصنوعی';
      review.hidden = !comparing || !selected.length;
      if (!comparing) {
        next.textContent = 'تأیید و ساخت پیش‌نویس با متن مبدأ';
        return;
      }
      for (const product of items) {
        if (!product.check.checked && product.review) {
          product.review.approved.checked = false;
          product.review.card.remove();
        }
      }
      selected.forEach((product,i)=>{
        product.review ??= makeComparison(product);
        const card = product.review.card;
        if (comparisons.children[i] !== card) comparisons.insertBefore(card,comparisons.children[i] || null);
      });
      const approved = selected.filter(p=>p.review.approved.checked).length;
      approveAll.disabled = selected.some(p=>p.review.approved.disabled) || approved === selected.length;
      next.disabled = !selected.length || approved !== selected.length;
      next.textContent = 'ساخت گروهی '+number(selected.length)+' پیش‌نویس';
      write(form,number(approved)+' از '+number(selected.length)+' متن تأیید شد. کالایی را که نمی‌خواهی از صف انتخاب خارج کن.');
    }
    rewrite.onclick = () => {
      comparing = true;
      update();
      comparisons.scrollIntoView({block:'start'});
    };
    approveAll.onclick = () => {
      selected.forEach(p=>p.review.approved.checked=true);
      update();
    };
    function createBatchDrafts() {
      drafts.replaceChildren();
      for (const p of selected) {
        p.copy = comparing ? p.review.text() : p.source;
        const entry = document.createElement('details');
        const title = document.createElement('summary');
        title.textContent = p.title;
        entry.append(title,p.copy);
        drafts.append(entry);
      }
      form.querySelector('.draft-count').textContent = number(selected.length)+' پیش‌نویس آزمایشی ساخته شد · برای دیدن متن، نام محصول را باز کن.';
    }
    let phase = 0, items = [], selected = [], plan, busy = false;
    const dateText = date => date.toLocaleString('fa-IR-u-ca-gregory',{weekday:'long',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
    function following(from) {
      const due = new Date(from);
      const [hour,minute] = fields.time.value.split(':').map(Number);
      due.setHours(hour,minute,0,0);
      if (fields.cycle.selectedIndex === 2) {
        due.setDate(+fields.monthday.value);
        if (due <= from) due.setMonth(due.getMonth()+1);
      } else {
        const weekly = fields.cycle.selectedIndex === 1;
        if (weekly) due.setDate(due.getDate()+(fields.weekday.selectedIndex-due.getDay()+7)%7);
        if (due <= from) due.setDate(due.getDate()+(weekly ? 7 : 1));
      }
      return due;
    }
    const rule = () => ({kind:fields.kind.value,amount:fields.kind.value === 'none' ? 0 : +fields.margin.value});
    function sourceList() {
      const catalog = fields.catalog.selectedIndex;
      comparing = false;
      comparisons.replaceChildren();
      drafts.replaceChildren();
      const specs = [
        ['بند چرمی','بند سیلیکونی','نمایشگر دیجیتال','بند قهوه‌ای','صفحهٔ گرد'],
        ['اتصال بی‌سیم','رنگ سفید','میکروفون داخلی','رنگ مشکی','اتصال سیمی'],
        ['حافظهٔ ۱۲۸ گیگابایت','رنگ آبی','حافظهٔ ۲۵۶ گیگابایت','رنگ سفید','رنگ مشکی']
      ];
      const rows = catalog === 0 ? digital : catalogs[catalog-1].map((model,index)=>{
        const title = fields.catalog.value+' '+model;
        const fact = specs[catalog-1][index];
        return [title,model+' / '+fact,title+' با '+fact+' عرضه می‌شود.',
          [920000,740000,1250000,680000,1090000][index]*[1,2,12][catalog-1]];
      });
      items = rows.map(([title,source,proposal,cost],index)=>({
        title,source,proposal,cost,initialStock:index !== 3,stock:index !== 3
      }));
      form.querySelector('.origin').textContent = fields.categoryURL.value;
      const list = form.querySelector('.review-list');
      list.replaceChildren();
      items.forEach((product,index)=>{
        product.check = row(list,product.title+' · '+money(product.cost)+' · '+availability(product.stock),'checkbox','chosen',index);
        product.check.checked = true;
        if (!catalog) {
          const icon = document.createElement('span');
          icon.className = 'device device-'+index;
          icon.setAttribute('aria-hidden','true');
          product.check.after(icon);
        }
      });
    }
    function update() {
      next.disabled = false;
      if (phase === 1) {
        selected = items.filter(item=>item.check.checked);
        fields.allItems.checked = selected.length === items.length;
        fields.allItems.indeterminate = !!selected.length && !fields.allItems.checked;
        next.disabled = !selected.length;
        write(form,number(selected.length)+' از '+number(items.length)+' محصول انتخاب شد.');
        syncComparisons();
      } else if (phase === 2) {
        const current = rule();
        fields.margin.parentElement.hidden = fields.margin.disabled = current.kind === 'none';
        fields.margin.previousElementSibling.textContent = current.kind === 'fixed' ? 'سود ثابت (تومان)' : 'درصد سود';
        const list = form.querySelector('.price-list');
        list.replaceChildren();
        if (!fields.margin.disabled && !fields.margin.validity.valid) {
          next.disabled = true;
          return write(form,'مقدار سود را بررسی کن.');
        }
        let total = 0;
        for (const product of selected) {
          const gain = markup(product.cost,current);
          total += gain;
          const line = document.createElement('div');
          line.textContent = product.title+' · پایه '+number(product.cost)+' ← فروش '+money(product.cost+gain);
          list.append(line);
        }
        write(form,'مجموع سود برای یک عدد از هر کالا · '+money(total));
      } else if (phase === 3) {
        fields.weekday.parentElement.hidden = fields.weekday.disabled = fields.cycle.selectedIndex !== 1;
        fields.monthday.parentElement.hidden = fields.monthday.disabled = fields.cycle.selectedIndex !== 2;
        next.disabled = !fields.priceSync.checked && !fields.stockSync.checked;
        write(form,next.disabled ? 'قیمت یا موجودی را انتخاب کن.' :
          number(selected.length)+' محصول · '+ruleLabel(rule())+' · '+fields.cycle.value+' '+fields.time.value);
      }
    }
    function page(index) {
      phase = index;
      steps.forEach((el,i)=>el.disabled = el.hidden = i !== index);
      form.querySelectorAll('.milestones li').forEach((el,i)=>{
        el.classList.toggle('done',i<index);
        el.setAttribute('aria-current',i===index?'step':'false');
      });
      const result = form.querySelector('output');
      if (index === 4) form.querySelector('.offers').before(result);
      else form.querySelector('.journey-actions').before(result);
      next.textContent = ['افزودن به صف بازبینی','تأیید و قیمت‌گذاری','ثبت قیمت‌ها و تنظیم برنامه','ذخیرهٔ برنامه و دیدن گزارش','شروع دستهٔ جدید'][index];
      back.hidden = !index;
      back.textContent = index===4 ? 'ویرایش برنامه' : 'مرحلهٔ قبل';
      next.disabled = false;
      write(form,'');
      update();
      dialog.scrollTop = 0;
    }
    function status() {
      form.querySelector('.plan').textContent = fields.cycle.value+' · '+ruleLabel(plan.rule)+' · '+
        [plan.price && 'قیمت',plan.stock && 'موجودی'].filter(Boolean).join(' و ')+
        (plan.paused ? ' · متوقف' : ' · '+(busy?'در حال اجرا ':'نوبت بعد ')+dateText(plan.due));
      run.disabled = busy || plan.paused;
      pausePlan.disabled = next.disabled = back.disabled = busy;
      pausePlan.textContent = plan.paused ? 'ادامهٔ برنامه' : 'توقف برنامه';
    }
    function report(product,message) {
      product.result.textContent = message;
      product.events.unshift(message);
      product.events.length = Math.min(10,product.events.length);
      product.log.textContent = product.events.join('\n');
    }
    function schedule() {
      const first = !plan;
      const clock = plan?.clock || new Date();
      plan = {clock,due:following(clock),rule:rule(),price:fields.priceSync.checked,stock:fields.stockSync.checked,paused:false};
      const offers = form.querySelector('.offers');
      offers.replaceChildren();
      for (const [i,p] of selected.entries()) {
        const box = document.createElement('article');
        const name = document.createElement('b');
        name.textContent = p.title;
        box.append(name);
        const draftText = document.createElement('details');
        const draftLabel = document.createElement('summary');
        draftLabel.textContent = 'متن پیش‌نویس';
        draftText.append(draftLabel,p.copy);
        box.append(draftText);
        const price = row(box,'قیمت منبع (تومان)','number','sourcePrice',p.input?.value ?? Math.round(p.cost*[1.05,.94,1,1.08,.97][i]));
        price.min = 1;
        price.max = 99999999999;
        price.disabled = !plan.price;
        const stock = row(box,'موجود در منبع','checkbox','sourceStock','yes');
        stock.checked = p.toggle?.checked ?? !p.stock;
        stock.disabled = !plan.stock;
        p.input = price;
        p.toggle = stock;
        p.result = document.createElement('div');
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = 'تاریخچهٔ این محصول';
        p.log = document.createElement('div');
        details.append(summary,p.log);
        box.append(p.result,details);
        offers.append(box);
        if (first) {
          p.price = p.cost+markup(p.cost,plan.rule);
          p.events = [];
          report(p,'قیمت‌گذاری · '+displayOffer(p));
        } else {
          p.result.textContent = p.events[0];
          p.log.textContent = p.events.join('\n');
        }
      }
      progress.max = selected.length;
      progress.value = 0;
      status();
      write(form,'برنامه برای '+number(selected.length)+' محصول ذخیره شد.');
    }
    pausePlan.onclick = () => {plan.paused = !plan.paused;status();write(form,plan.paused?'برنامه متوقف شد.':'برنامه دوباره فعال شد.');};
    run.onclick = () => {
      if (busy || plan.paused) return;
      busy = true;
      status();
      progress.value = 0;
      let changed = 0, blocked = 0;
      const stamp = dateText(plan.due);
      selected.forEach(p=>{
        p.input.disabled = p.toggle.disabled = true;
        p.result.textContent = 'در صف بررسی…';
      });
      write(form,'شروع بررسی '+number(selected.length)+' کالا');
      let cursor = 0;
      function tick() {
        const p = selected[cursor++];
        const cost = Number(p.input.value);
        const proposed = plan.price ? cost+markup(cost,plan.rule) : p.price;
        const before = displayOffer(p);
        let outcome;
        if (plan.price && (!Number.isSafeInteger(cost) || cost<=0 || cost>99999999999 || Math.abs(proposed-p.price)>p.price*.3)) {
          blocked++;
          outcome = 'توقف تغییر · قیمت نامعتبر یا اختلاف بیش از ۳۰٪ · '+before;
        } else {
          p.price = proposed;
          if (plan.stock) p.stock = p.toggle.checked;
          const after = displayOffer(p);
          if (after !== before) changed++;
          outcome = after===before ? 'بدون تغییر · '+after : 'قبل · '+before+'\nبعد · '+after;
        }
        report(p,stamp+'\n'+outcome);
        progress.value = cursor;
        write(form,number(cursor)+' از '+number(selected.length)+' بررسی شد · '+number(changed)+' تغییر · '+number(blocked)+' نیازمند بررسی');
        if (cursor < selected.length) return setTimeout(tick,550);
        plan.clock = plan.due;
        plan.due = following(plan.clock);
        selected.forEach(item=>{item.input.disabled=!plan.price;item.toggle.disabled=!plan.stock;});
        busy = false;
        status();
      }
      setTimeout(tick,550);
    };
    fields.allItems.oninput = () => {items.forEach(p=>p.check.checked=fields.allItems.checked);};
    fields.kind.onchange = () => {
      fields.margin.max = fields.kind.value === 'fixed' ? 100000000 : 1000;
      fields.margin.value = fields.kind.value === 'fixed' ? 15000 : 10;
      update();
    };
    form.oninput = ({target})=>{target.setCustomValidity('');if (phase<4) update();};
    back.onclick = () => {
      if (busy) return;
      if (phase===3 && plan && !confirm('با تغییر گروه، گزارش‌های این تمرین پاک می‌شوند. ادامه می‌دهی؟')) return;
      if (phase===3) {
        plan = null;
        for (const p of items) {
          p.input = p.toggle = null;
          p.stock = p.initialStock;
        }
      }
      page(phase-1);
    };
    form.onsubmit = event => {
      event.preventDefault();
      if (busy || next.disabled) return;
      if (!phase) {
        const url = new URL(fields.categoryURL.value);
        if (!['http:','https:'].includes(url.protocol) || url.username || url.password) {
          fields.categoryURL.setCustomValidity('لینک عمومی با http یا https وارد کن.');
          return fields.categoryURL.reportValidity();
        }
        sourceList();
      }
      if (phase===4) {
        if (!confirm('دستهٔ جدید جایگزین این گروه می‌شود و گزارش‌های فعلی پاک می‌شوند. ادامه می‌دهی؟')) return;
        form.reset();
        fields.margin.max = 1000;
        form.querySelector('.offers').replaceChildren();
        plan = null;
        items = selected = [];
        return page(0);
      }
      if (phase===1) createBatchDrafts();
      page(phase+1);
      if (phase===4) schedule();
    };
    root.querySelectorAll('.batch-launch').forEach(button=>{
      button.hidden = false;
      button.onclick = event => {
        event.preventDefault();
        navigate('category');
      };
    });
  }
  setupBatch(forms.category);
  function openDashboard() {
    if (location.hash === '#category') navigate('category');
    if (location.hash === '#sandbox' && !dialog.open) show(scenes[0]);
  }
  window.addEventListener('hashchange', openDashboard);
  openDashboard();

  const source = forms['source-test'];
  source.onsubmit = () => {
    const page = source.elements.url.selectedIndex;
    const n = page === 2 ? 0 : page === 1 && !source.elements.method.selectedIndex ? 2 : 3;
    source.querySelector('progress').value = n;
    write(source, n === 0 ? 'محتوای خواندنی پیدا نشد. صفحهٔ دیگری را امتحان کن.' :
      (page ? 'گوشی A12' : 'ساعت W20') + ' · عکس پیدا شد · ' +
      (n === 2 ? 'قیمت مبهم است. خواندن از داخل صفحه را امتحان کن.' : money(page ? 8700000 : 920000)));
    record('آزمایش منبع · ' + number(n) + ' فیلد از ۳');
  };
  source.oninput = () => { source.querySelector('progress').value = 0; write(source,'برای دیدن نتیجه، آزمایش را اجرا کن.'); };
  const templates = forms.templates;
  const fields = templates.querySelector('.fields');
  const presets = ['رنگ، حافظه، اندازه نمایشگر','جنس بند، رنگ، قطر صفحه','ظرفیت، ارتفاع، عرض','پردازنده، حافظه، وزن'];
  templates.elements.preset.onchange = ({target}) => {
    templates.elements.pattern.value = target.value + ' | ' + presets[target.selectedIndex];
    fields.replaceChildren();
    write(templates,'الگو را ویرایش کن یا ردیف بساز.');
  };
  templates.onsubmit = () => {
    const parts = templates.elements.pattern.value.split('|');
    const names = [...new Set((parts[1] || '').split(/[،,]/).map(s => s.trim()))];
    if (parts.length !== 2 || !parts[0].trim() || names.length > 30 || names.some(n => n.length < 2 || n.length > 80))
      return write(templates,'نمونهٔ معتبر برای یک دسته ← گوشی | رنگ، حافظه');
    const previous = new Map([...fields.querySelectorAll('label')].map(l => [l.textContent,l.firstElementChild.value]));
    fields.replaceChildren();
    names.forEach(name => row(fields,name,'text','fact',previous.get(name) || ''));
    fields.oninput = () => write(templates, number([...fields.querySelectorAll('input')].filter(el=>el.value.trim()).length)+' از '+number(names.length)+' ویژگی تکمیل شد.');
    fields.oninput();
  };
  const mapping = forms.mapping;
  mapping.onsubmit = () => {
    const {body,color} = mapping.elements;
    if (!body.selectedIndex || !color.selectedIndex) return write(mapping,'هر دو معادل را انتخاب کن.');
    const result = 'رنگ بدنه ← '+body.value+' · رنگ محصول ← '+color.value;
    write(mapping,result+' · برای ورود بعدی ذخیره شد.');
    record(result);
  };
  const queue = forms.duplicates;
  const items = ['تلویزیون ۵۵ اینچ','تلویزیون ۶۵ اینچ','ساعت W20 · بدون قیمت'];
  const imported = new Set();
  function filter() {
    const list = queue.querySelector('.queue');
    list.replaceChildren();
    items.forEach((text,i) => {
      const f = queue.elements.filter.selectedIndex;
      if (imported.has(i) || (f === 1 && i === 2) || (f === 2 && i !== 2)) return;
      row(list,text,'checkbox','item',i).disabled = i === 2;
    });
    write(queue,list.childElementCount ? 'در این نمونه قیمت الزامی است.' : 'این صف خالی است.');
  }
  queue.elements.filter.onchange = filter;
  filter();
  queue.onsubmit = () => {
    const checked = [...queue.querySelectorAll(':checked')].filter(input => input.name === 'item');
    if (!checked.length) return write(queue,'یک محصول کامل را انتخاب کن.');
    checked.forEach(input=>imported.add(+input.value));
    filter();
    const result = number(checked.length)+' پیش‌نویس ساخته شد · مجموع '+number(imported.size);
    write(queue,result); record(result);
  };
  const links = forms.links;
  function search() {
    const list = links.querySelector('.matches');
    list.replaceChildren();
    const term = links.elements.sku.value.trim().toUpperCase();
    ['A12 · ۶۴ گیگ','A12 · ۱۲۸ گیگ','W20 · ساعت'].filter(text=>term && text.includes(term)).forEach(text=>row(list,text,'radio','match',text));
    write(links,list.childElementCount ? 'مدل درست را انتخاب کن.' : 'نتیجه‌ای پیدا نشد.');
  }
  links.elements.sku.oninput = search;
  search();
  links.onsubmit = () => {
    const chosen = links.querySelector(':checked');
    if (chosen) {write(links,chosen.value+' متصل شد.');record('اتصال '+chosen.value);}
  };

  const {pricing,variants,history,runs,reports} = forms;
  const {base,profit,method} = pricing.elements;
  function calculate() {
    profit.disabled = method.selectedIndex === 2;
    if (!pricing.checkValidity()) { pricing.querySelector('.bill').textContent = ''; write(pricing,'مبلغ معتبر وارد کن.'); return; }
    const gain = [Math.round(+base.value * +profit.value / 100),+profit.value,0][method.selectedIndex];
    const total = +base.value + gain;
    pricing.querySelector('.receipt').style.setProperty('--share', (100*gain/total)+'%');
    pricing.querySelector('.bill').textContent = 'قیمت پایه '+money(+base.value)+' · سود '+money(gain);
    write(pricing,'قیمت فروش '+money(total));
    return total;
  }
  method.onchange = () => { profit.value = [10,15000,0][method.selectedIndex]; calculate(); };
  pricing.oninput = calculate;
  calculate();
  pricing.onsubmit = () => {
    const total = calculate();
    if (total > 1e9) return write(pricing,'برای این تمرین قیمت زیر یک میلیارد تومان انتخاب کن.');
    variants.elements.price.value = total;
    if (dialog.open) show(document.getElementById('variants'));
    else document.getElementById('variants').scrollIntoView();
    write(variants,'قیمت پیشنهادی '+money(total)+' آمادهٔ ثبت است.');
  };
  const colors = [{name:'آبی',price:200000,available:true,past:[190000]},{name:'سفید',price:250000,available:false,past:[240000]}];
  function renderStock() {
    variants.querySelector('.stock').textContent = colors.map(c=>c.name+' · '+money(c.price)+(c.available?' · موجود':' · ناموجود')).join('\n');
    const timeline = history.querySelector('.timeline');
    timeline.replaceChildren();
    colors.forEach((c,i) => {
      if (!c.past.length) return;
      row(timeline,c.name+' · از '+money(c.price)+' به '+money(c.past.at(-1)),'radio','undo',i);
      const older = document.createElement('small');
      older.textContent = 'قیمت‌های قبلی · '+c.past.slice().reverse().map(number).join('، ');
      timeline.append(older);
    });
    history.querySelector('button').disabled = !timeline.childElementCount;
    write(history,timeline.childElementCount?'یک رنگ را انتخاب کن.':'قیمت دیگری برای بازگردانی نمانده است.');
  }
  const {variant,price,available} = variants.elements;
  variant.onchange = () => {
    const c = colors[variant.selectedIndex];
    price.value = c.price;
    available.checked = c.available;
    write(variants,'قیمت و موجودی '+c.name+' را ویرایش کن.');
  };
  variants.onsubmit = () => {
    const c = colors[variant.selectedIndex];
    if (Math.abs(+price.value - c.price) > c.price * .30) return write(variants,'تغییر بیش از ۳۰٪ است. قیمت منبع را دوباره بررسی کن.');
    const old = c.price;
    if (+price.value !== old) { c.past.push(old); c.past = c.past.slice(-10); }
    c.price = +price.value;
    c.available = available.checked;
    renderStock();
    const result = c.name+' · '+number(old)+' ← '+money(c.price)+(c.available?' · موجود':' · ناموجود');
    record(result); write(variants,result);
  };
  history.onsubmit = () => {
    const choice = history.querySelector('input[type=radio]:checked');
    if (!choice || !history.elements.paused.checked) return write(history,'رنگ را انتخاب کن و توقف برنامه را تأیید کن.');
    const c = colors[+choice.value];
    c.price = c.past.pop();
    if (variant.selectedIndex === +choice.value) variant.onchange();
    renderStock();
    const result = c.name+' به '+money(c.price)+' برگشت. موجودی حفظ شد.';
    write(history,result);record(result);
  };
  renderStock();

  const [start,pause,cancel] = runs.querySelectorAll('button');
  const progress = runs.querySelector('progress');
  let timer;
  function stop(reason) {
    clearInterval(timer);
    start.disabled = false;
    pause.disabled = cancel.disabled = true;
    pause.textContent = 'توقف';
    runs.querySelectorAll('select,input').forEach(el=>el.disabled=false);
    const message = runs.elements.scope.value+' · '+reason+' · '+number(progress.value)+' بررسی';
    write(runs,message);record(message);
  }
  function resume() {
    pause.textContent = 'توقف';
    timer = setInterval(() => {
      progress.value++;
      write(runs,number(progress.value)+' از ۱۲ بررسی شد.');
      if (progress.value === 12) stop('پایان اجرا');
    },750);
  }
  runs.onsubmit = () => {
    if (start.disabled) return;
    start.disabled = true;
    pause.disabled = cancel.disabled = false;
    progress.value = 0;
    runs.querySelectorAll('select,input').forEach(el=>el.disabled=true);
    write(runs,runs.elements.period.value+' · '+runs.elements.hour.value+' · آغاز اجرا');
    resume();
  };
  pause.onclick = () => {
    if (pause.textContent === 'ادامه') return resume();
    clearInterval(timer);
    pause.textContent = 'ادامه';
    write(runs,'متوقف شد · '+number(12-progress.value)+' کالا باقی مانده است.');
  };
  cancel.onclick = () => stop('لغو شد');
  function chart() {
    const bars = reports.querySelector('.bars');
    bars.replaceChildren();
    const values = [[2,5,4,7,5,3],[45,62,47,38,64,59],[36,25,48,31,43,50]][reports.elements.metric.selectedIndex];
    values.forEach((val,i) => {
      const bar = document.createElement('button');
      bar.type='button';
      bar.style.height = (val / Math.max(...values) * 90 + 28)+'px';
      bar.textContent = number(val);
      bar.onclick = () => write(reports,'نوبت '+number(i+1)+' · '+reports.elements.metric.value+' · '+number(val));
      bars.append(bar);
    });
    bars.lastElementChild.click();
  }
  reports.oninput = chart;
  chart();
  const {files,repair,translation,photos,roles} = forms;
  const {format,fileText} = files.elements;
  function sample() {
    fileText.value = ['source_url,title\nhttps://shop.example/watch,ساعت W20',
      '<products><product><source_url>https://shop.example/watch</source_url><title>ساعت W20</title></product></products>',
      'هدفون آریا · دو تنوع\nآبی · سفید'][format.selectedIndex];
    fileText.readOnly = format.selectedIndex === 2;
    write(files,'نمونه را بررسی کن. هیچ فایلی ارسال نمی‌شود.');
  }
  format.onchange = sample;
  sample();
  files.onsubmit = () => {
    const raw = fileText.value.trim();
    let rows;
    if (format.selectedIndex === 2) return write(files,'نمایش محتوای بستهٔ نمونه · ۱ محصول متغیر و ۲ رنگ برای بررسی');
    if (!format.selectedIndex) {
      const [head,...lines] = raw.split(/\r?\n/);
      rows = lines.map(line => ['source_url','title'].map(key=>line.split(',')[head.split(',').indexOf(key)]));
    } else {
      if (/<!DOCTYPE/i.test(raw)) return write(files,'فقط ساختار سادهٔ نمونه را وارد کن.');
      const xml = new DOMParser().parseFromString(raw,'application/xml');
      rows = xml.querySelector('parsererror') ? [] : [...xml.querySelectorAll('products > product')].map(el=>['source_url','title'].map(key=>el.querySelector(key)?.textContent));
    }
    const ok = rows.length && rows.length <= 200 && rows.every(([url,title])=>/^https?:\/\/\S+$/.test(url) && title?.trim());
    write(files,ok ? number(rows.length)+' ردیف با عنوان و نشانی برای بازبینی پیدا شد.' : 'ساختار نمونه، نشانی source_url و عنوان title را بررسی کن.');
  };
  const {copy,approval,target} = repair.elements;
  const undo = repair.querySelector('button[type=button]');
  const titles = ['هدفون آریا','هدفون آریا مدل A'];
  let backup;
  function compare() {
    repair.querySelector('.compare').textContent = 'فعلی · '+titles[target.selectedIndex]+'\nپیشنهاد · '+copy.value;
    approval.checked = false;
    undo.disabled = !backup || backup.index !== target.selectedIndex;
    write(repair,'قیمت و تصویر ثابت می‌مانند.');
  }
  target.onchange = copy.oninput = compare;
  compare();
  repair.onsubmit = () => {
    const index = target.selectedIndex;
    if (!copy.value.trim() || copy.value.trim() === titles[index]) return write(repair,'عنوان تازه‌ای وارد کن.');
    backup = {index,title:titles[index]};
    titles[index] = copy.value.trim();
    compare();
    write(repair,'عنوان نمونه به‌روز شد.');
    record('اصلاح عنوان · '+target.value);
  };
  undo.onclick = () => {titles[backup.index]=backup.title;backup=null;compare();write(repair,'عنوان قبلی برگشت.');};
  const {mode,suggestion,dest} = translation.elements;
  function suggest() {
    translation.querySelector('blockquote').textContent = mode.selectedIndex ? 'مراقبت از باتری دستگاه' : 'How to care for your battery';
    suggestion.value = mode.selectedIndex ? 'چطور عمر باتری دستگاه را بیشتر کنیم؟' : 'چطور از باتری مراقبت کنیم؟';
    write(translation,'پیشنهاد آمادهٔ بازبینی است.');
  }
  mode.onchange = suggest;
  suggest();
  translation.onsubmit = () => write(translation,dest.value+' · '+suggestion.value);
  const {filename,alt,optimize} = photos.elements;
  photos.oninput = () => {
    photos.querySelector('figcaption').textContent = alt.value;
    photos.querySelector('img').alt = alt.value;
    write(photos,(filename.value.trim() || 'watch')+' · '+(optimize.checked?'بررسی امکان کاهش حجم و تبدیل به WebP':'حفظ فرمت اصلی'));
  };
  photos.oninput();
  const rights = [[true,false,false,false],[true,true,true,true]];
  const captions = ['بازبینی','ورود پیش‌نویس','حذف','مدیریت'];
  const checks = captions.map(text=>row(roles.querySelector('.rights'),text,'checkbox','right',text));
  function access() {
    write(roles,'مجوزهای انتخابی · '+(checks.filter(el=>el.checked).map(el=>el.value).join('، ') || 'هیچ‌کدام'));
  }
  const person = roles.elements.person;
  person.onchange = () => {checks.forEach((el,i)=>el.checked=rights[person.selectedIndex][i]);access();};
  checks.forEach(el=>el.onchange=access);
  person.onchange();
  roles.onsubmit = () => {
    rights[person.selectedIndex] = checks.map(el=>el.checked);
    write(roles,'دسترسی '+person.value+' ذخیره شد. همکار دیگر را بررسی کن.');
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
      if (entry.isIntersecting) {
        entry.target.classList.add('arrived');
        observer.unobserve(entry.target);
      }
    }), {threshold:.12});
    scenes.forEach(scene=>observer.observe(scene));
  }
})();
