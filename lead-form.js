/* Форма заявки на сайте.

   23.11: заявки идут в группу менеджеров «ALETHEIA • Заявки» (кнопка «Беру») через
   релей лид-бота: форма с data-relay → https://lead.…/site-lead → бот на Mac mini.
   Человек сам выбирает канал ответа (WhatsApp / Telegram / почта / звонок) — Сергей:
   «только телефон» не годится, из Дубая в Москву не звонят.
   Если релей не ответил — запасной путь: письмо через formsubmit (action формы),
   чтобы заявка не потерялась. Форма без data-relay (пентест) работает как раньше.

   Без JS форма уходит обычным submit'ом на formsubmit. */
(function(){
  var CH = {
    whatsapp:{l:'Номер WhatsApp с кодом страны', p:'+7 900 123-45-67', m:'tel', a:'tel'},
    telegram:{l:'Ник или номер в Telegram', p:'@username или номер телефона', m:'text', a:'off'},
    email:   {l:'Почта', p:'name@company.ru', m:'email', a:'email'},
    phone:   {l:'Телефон для звонка с кодом страны', p:'+7 900 123-45-67', m:'tel', a:'tel'}
  };
  var BAD = {whatsapp:'Укажите номер WhatsApp: хотя бы 7 цифр', telegram:'Укажите @ник или номер телефона',
             email:'Проверьте адрес почты', phone:'Укажите номер: хотя бы 7 цифр'};
  function digits(s){ return (s.match(/\d/g)||[]).length; }
  function contactOk(ch, v){
    v = v.trim();
    if(ch==='email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    if(ch==='whatsapp' || ch==='phone') return digits(v) >= 7;
    if(ch==='telegram') return /^@?[A-Za-z0-9_]{4,32}$/.test(v.replace(/^(https?:\/\/)?t\.me\//,'')) || digits(v) >= 7;
    return !!v;
  }
  function channel(form){
    var r = form.querySelector('input[name="Канал"]:checked');
    return r ? r.value : '';
  }
  function syncContact(form){
    var c = CH[channel(form)], inp = form.querySelector('input[name="Контакт"]'),
        lab = form.querySelector('[data-contact-label]');
    if(!c || !inp) return;
    if(lab) lab.textContent = c.l;
    inp.placeholder = c.p; inp.inputMode = c.m; inp.autocomplete = c.a;
    inp.type = c.m === 'email' ? 'email' : 'text';
  }
  async function viaRelay(form){
    var fd = new FormData(form);
    var r = await fetch(form.dataset.relay, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({
        name: fd.get('Имя')||'', channel: fd.get('Канал')||'', contact: fd.get('Контакт')||'',
        comment: fd.get('Задача')||'', page: fd.get('Страница')||'', website: fd.get('website')||''
      })
    });
    var data = null; try{ data = await r.json(); }catch(e){}
    if(!r.ok || !data || data.ok !== true) throw new Error('relay '+r.status);
  }
  async function viaMail(form){
    var o = Object.fromEntries(new FormData(form).entries());
    delete o.website;
    var r = await fetch(form.action, {
      method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'},
      body: JSON.stringify(o)
    });
    if(!r.ok) throw new Error('bad status '+r.status);
    /* 20.09, аудит: HTTP 200 и «заявка принята» — разные события. Успех только при success=true. */
    var data=null; try{ data=await r.json(); }catch(e){}
    if(!(data && (data.success===true || String(data.success).toLowerCase()==='true'))) throw new Error('not accepted');
  }
  document.querySelectorAll('form.lead-form').forEach(function(form){
    form.querySelectorAll('input[name="Канал"]').forEach(function(r){
      r.addEventListener('change', function(){
        syncContact(form);
        var inp = form.querySelector('input[name="Контакт"]');
        if(inp){ inp.classList.remove('err'); inp.setCustomValidity(''); }
      });
    });
    syncContact(form);
    var cin = form.querySelector('input[name="Контакт"]');
    if(cin) cin.addEventListener('input', function(){ cin.setCustomValidity(''); cin.classList.remove('err'); });
    form.addEventListener('submit', async function(e){
      e.preventDefault();
      var btn=form.querySelector('button[type=submit]');
      var ok=form.parentElement.querySelector('.lead-ok');
      var fail=form.parentElement.querySelector('.lead-fail');
      var valid=true;
      /* 20.09: у чекбокса value непустое даже когда он снят — проверяем по checked. */
      form.querySelectorAll('input[required],select[required],textarea[required]').forEach(function(i){
        var good = (i.type === 'checkbox' || i.type === 'radio') ? i.checked : !!i.value.trim();
        if(good && i.name === 'Контакт' && channel(form) && !contactOk(channel(form), i.value)){
          good = false; i.setCustomValidity(BAD[channel(form)] || ''); i.reportValidity();
        }
        if(!good){ i.classList.add('err'); valid=false; } else i.classList.remove('err');
      });
      if(!valid){ var first=form.querySelector('.err'); if(first) first.focus(); return; }
      var label=btn.textContent;
      btn.disabled=true; btn.textContent='Отправляем…'; if(fail) fail.hidden=true;
      try{
        if(form.dataset.relay){
          try{ await viaRelay(form); }
          catch(err){ await viaMail(form); }
        } else {
          await viaMail(form);
        }
        form.hidden=true; if(ok) ok.hidden=false;
      }catch(err){
        /* Молча терять заявку нельзя: показываем запасной контакт, а не «ошибка». */
        btn.disabled=false; btn.textContent=label;
        if(fail) fail.hidden=false;
      }
    });
  });
})();
