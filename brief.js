// AIK Studio — локальный конструктор брифов. Никаких запросов к серверу.
(() => {
  function init() {
    const dialog = document.getElementById('brief');
    if (!dialog) return;

    const key = 'aik.studio.briefs.v2';
    const products = {
      site: 'Сайт',
      app: 'Приложение',
      web: 'Веб-приложение',
      system: 'Система',
      project: 'Спецпроект',
      '3d': '3D-анимация'
    };
    const prompts = {
      site: 'Хочу продавать туры на сайте и принимать оплату онлайн.',
      app: 'Нужно мобильное приложение для записи на тренировки.',
      web: 'Хочу, чтобы клиенты отслеживали заказы в личном кабинете на сайте.',
      system: 'Нужно связать склад, заказы и доставку в одной системе.',
      project: 'Для выставки нужна инсталляция, которая реагирует на движения гостей.',
      '3d': 'Хочу показать в 3D, как собирается наш продукт.'
    };
    const titles = ['Что создадим?', 'Детали проекта', 'Всё верно?'];
    const at = selector => dialog.querySelector(selector);
    dialog.setAttribute('aria-labelledby', 'br-title');
    dialog.innerHTML = `
      <div class="br-shell">
        <div class="br-bar">
          <small class="br-kicker"></small>
          <button type="button" class="br-close" aria-label="Закрыть бриф">×</button>
        </div>
        <h2 class="br-title" id="br-title" tabindex="-1" autofocus></h2>
        <div class="br-meter" aria-hidden="true"><i></i></div>
        <form class="br-form" novalidate>
          <fieldset class="br-step" aria-labelledby="br-title">
            <p class="br-note">Бриф останется в этом браузере. В студию данные не отправляются.</p>
            <div class="br-types" role="radiogroup" aria-label="Тип проекта" aria-required="true">
              ${Object.entries(products).map(([v, name]) =>
                `<label class="br-type"><input type="radio" name="product" value="${v}" required><span>${name}</span></label>`
              ).join('')}
            </div>
            <label class="br-field">
              <span>Какую задачу нужно решить?</span>
              <textarea name="goal" rows="4" maxlength="2000" required placeholder="Расскажи, кто будет пользоваться продуктом и для чего."></textarea>
            </label>
          </fieldset>
          <fieldset class="br-step" hidden aria-labelledby="br-title">
            <p class="br-note">Заполни только то, что уже знаешь. Этот шаг можно пропустить.</p>
            <div class="br-pair">
              <label class="br-field"><span>Срок запуска</span><input name="when" maxlength="100" placeholder="Например, к маю"></label>
              <label class="br-field"><span>Бюджет</span><input name="budget" maxlength="100" placeholder="Сумма или диапазон"></label>
            </div>
            <label class="br-field"><span>Как тебя зовут?</span><input name="client" autocomplete="name" maxlength="100" placeholder="Имя"></label>
            <label class="br-field"><span>Как с тобой связаться?</span><input name="contact" maxlength="160" placeholder="Почта, телефон или @username" autocapitalize="none" spellcheck="false"></label>
          </fieldset>
          <fieldset class="br-step" hidden aria-labelledby="br-title">
            <p class="br-note" id="br-notice"></p>
            <dl class="br-review"></dl>
            <div class="br-tools">
              <button type="button" class="br-link" data-br-copy>Скопировать</button>
              <button type="button" class="br-link" data-br-download>Скачать .txt ↓</button>
            </div>
          </fieldset>
          <div class="br-actions">
            <button type="button" class="br-secondary" hidden>← Назад</button>
            <button type="submit" class="br-primary">Дальше →</button>
          </div>
        </form>
        <div class="br-list" hidden></div>
        <p class="br-status" role="status" aria-live="polite"></p>
        <button type="button" class="br-history" hidden></button>
      </div>`;

    const form = at('.br-form');
    const { product, goal, contact } = form.elements;
    const fields = [...form.querySelectorAll('fieldset')];
    const title = at('.br-title');
    const meter = at('.br-meter');
    const status = at('.br-status');
    const back = at('.br-secondary');
    const next = at('.br-primary');
    const library = at('.br-history');
    const list = at('.br-list');
    const notice = at('#br-notice');
    const review = at('.br-review');
    let step = 0;
    let restoring = 0;
    let view = 'form';
    let opener, caseOpener;
    let currentText = '';

    function records() {
      const entries = JSON.parse(localStorage.getItem(key) || '[]');
      if (!Array.isArray(entries)) throw Error('Invalid brief data');
      return entries;
    }

    function showLibraryCount() {
      let n = 0;
      try { n = records().length; } catch { /* Экспорт работает без localStorage. */ }
      library.hidden = view === 'form' && !n;
      library.textContent = view === 'form' ? 'Сохранённые брифы · ' + n : '← Вернуться к форме';
    }

    function focusTitle() {
      dialog.scrollTop = 0;
      at('.br-shell').scrollTop = 0;
      title.focus({ preventScroll: true });
    }

    // Никогда не вставляем пользовательский текст через innerHTML.
    function node(tag, value, cls) {
      const el = document.createElement(tag);
      el.textContent = value;
      if (cls) el.className = cls;
      return el;
    }

    function compose() {
      return [
        ['Продукт', products[product.value]],
        ['Задача', goal.value.trim()],
        ['Запуск', form.elements.when.value.trim() || 'Обсудим'],
        ['Бюджет', form.elements.budget.value.trim() || 'Обсудим'],
        ['Имя', form.elements.client.value.trim()],
        ['Контакт', contact.value.trim()]
      ].filter(([, value]) => value);
    }

    function renderSummary(rows) {
      currentText = 'AIK Studio · Бриф\n\n' + rows.map(row => row.join(' — ')).join('\n\n');
      review.replaceChildren();
      for (const [label, value] of rows) {
        const row = document.createElement('div');
        row.append(node('dt', label), node('dd', value));
        review.append(row);
      }
    }

    function render(target, saved) {
      view = saved ? 'saved' : 'form';
      if (!saved) step = target;
      list.replaceChildren();
      list.hidden = true;
      form.hidden = false;
      fields.forEach((field, i) => { field.disabled = field.hidden = i !== target; });
      status.textContent = '';
      title.textContent = saved ? 'Сохранённый бриф' : titles[target];
      at('.br-kicker').textContent = saved ? 'AIK Studio · ' + saved.date : 'Бриф · Шаг ' + (target + 1) + ' из 3';
      meter.hidden = Boolean(saved);
      meter.firstElementChild.style.width = (target + 1) * 100 / 3 + '%';
      back.hidden = target === 0;
      next.textContent = ['Дальше →', 'Проверить →', 'Сохранить бриф'][target];
      next.hidden = Boolean(saved);
      back.textContent = saved ? '← К сохранённым' : '← Назад';
      if (target === 2) {
        renderSummary(saved ? saved.rows : compose());
        notice.textContent = saved
          ? 'Бриф сохранён в этом браузере. Скачай копию, чтобы она осталась после очистки данных.'
          : 'Проверь данные. Можно сохранить бриф в браузере или скачать файл.';
      }
      showLibraryCount();
      if (dialog.open) focusTitle();
    }

    function openLibrary() {
      view = 'list';
      status.textContent = '';
      meter.hidden = form.hidden = true;
      list.hidden = false;
      at('.br-kicker').textContent = 'AIK Studio · На устройстве';
      title.textContent = 'Сохранённые брифы';
      list.replaceChildren();
      try {
        const all = records();
        if (!all.length) list.append(node('p', 'Сохранённых брифов пока нет.', 'br-note'));
        for (const entry of all) {
          const item = node('div', '', 'br-item');
          const open = node('button', '', 'br-open');
          open.append(node('strong', entry.rows[0][1]), node('small', entry.date));
          open.onclick = () => render(2, entry);
          const remove = node('button', 'Удалить', 'br-delete');
          remove.setAttribute('aria-label', 'Удалить бриф «' + entry.rows[0][1] + '» от ' + entry.date);
          remove.onclick = () => {
            if (!confirm('Удалить этот бриф из браузера?')) return;
            try {
              const remaining = records().filter(r => r.id !== entry.id);
              if (remaining.length) localStorage.setItem(key, JSON.stringify(remaining));
              else localStorage.removeItem(key);
              openLibrary();
              status.textContent = 'Бриф удалён.';
            } catch { status.textContent = 'Не удалось удалить бриф.'; }
          };
          item.append(open, remove);
          list.append(item);
        }
      } catch { status.textContent = 'Не удалось прочитать сохранённые брифы.'; }
      showLibraryCount();
      focusTitle();
    }

    function invalid(el, message) {
      status.textContent = message;
      el.setAttribute('aria-invalid', 'true');
      el.focus();
    }

    function updatePrompt() {
      goal.placeholder = prompts[product.value] || 'Расскажи, кто будет пользоваться продуктом и для чего.';
    }

    form.oninput = e => {
      status.textContent = '';
      if (e.target.name === 'product') {
        updatePrompt();
        product[0].removeAttribute('aria-invalid');
      }
      e.target.removeAttribute('aria-invalid');
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (view !== 'form') return;
      if (step === 0) {
        if (!product.value) return invalid(product[0], 'Выбери тип проекта.');
        if (!goal.value.trim()) return invalid(goal, 'Коротко опиши задачу.');
      }
      if (step === 1) {
        const v = contact.value.trim();
        const valid = /^@[a-z\d_]{3,}$/i.test(v) || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)
          || (/^\+?[\d ().-]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g, '')));
        if (v && !valid) return invalid(contact, 'Укажи почту, телефон или @username, либо оставь поле пустым.');
      }
      if (step < 2) return render(step + 1);
      const entry = {
        id: Date.now() + '-' + Math.random().toString(36).slice(2),
        date: new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }),
        rows: compose()
      };
      try {
        const data = records();
        data.unshift(entry);
        localStorage.setItem(key, JSON.stringify(data));
      } catch {
        status.textContent = 'Локальная запись недоступна. Скачай бриф или скопируй текст.';
        return;
      }
      form.reset();
      step = restoring = 0;
      render(2, entry);
      title.textContent = 'Бриф сохранён';
      library.textContent = 'Составить новый бриф';
    };

    back.onclick = () => view === 'saved' ? openLibrary() : render(step - 1);
    library.onclick = () => {
      if (view !== 'form') return render(restoring);
      restoring = step;
      openLibrary();
    };
    at('[data-br-copy]').onclick = async () => {
      try {
        await navigator.clipboard.writeText(currentText);
        status.textContent = 'Бриф скопирован.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(review);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Текст выделен. Выбери «Копировать» или скачай файл.';
      }
    };
    at('[data-br-download]').onclick = () => {
      const url = URL.createObjectURL(new Blob(['\ufeff', currentText], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'AIK-Studio-brief-' + Date.now() + '.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    };

    at('.br-close').onclick = () => dialog.close();
    dialog.addEventListener('close', () => {
      if (!dialog.open) opener?.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', e => {
      const b = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) dialog.close();
    });
    document.addEventListener('click', e => {
      // The case dialog closes before its brief button's click reaches document.
      const card = e.target.closest('[data-project]');
      if (card && !card.closest('#case')) caseOpener = card;
      const link = e.target.closest('[data-brief]');
      if (!link || dialog.open || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      opener = link.closest('#case') ? caseOpener || document.activeElement : link;
      const kind = link.dataset.brief;
      if (Object.hasOwn(products, kind)) product.value = kind;
      form.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
      updatePrompt();
      render(0);
      dialog.showModal();
      focusTitle();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
