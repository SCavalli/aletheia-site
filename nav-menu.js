/* ALETHEIA — поведение мобильного меню (20.09).
   Само меню работает на CSS-чекбоксе и открывается без скрипта. Этот файл
   добавляет только то, чего CSS не умеет: закрыть меню после выбора пункта.

   Зачем: пункты вроде «Цены» — якоря на той же странице. Без закрытия человек
   нажимает пункт, страница прокручивается, а раскрытое меню остаётся висеть
   поверх контента. Ссылки на другие страницы закрываются сами — там новая загрузка.

   Скрипт не выполнился — навигация всё равно рабочая: меню открывается,
   ссылки ведут куда нужно, закрыть можно повторным нажатием на бургер. */
(function(){
  'use strict';
  var toggle = document.getElementById('nav-t');
  if (!toggle) return;
  var menu = document.querySelector('.nav-links');
  if (!menu) return;
  var burger = document.querySelector('.nav-burger');

  /* 20.09, аудит A09: кликабельная иконка без семантики — для скринридера просто
     картинка. Размечаем label как кнопку с состоянием и связью с меню, добавляем
     клавиатуру. Разметка остаётся label+checkbox, поэтому без JS меню по-прежнему
     открывается — здесь мы только досыпаем доступность.
     15.11: role="button" на label запрещён спецификацией ARIA (Lighthouse:
     aria-allowed-role). Теперь при живом JS label подменяется настоящей кнопкой:
     Enter/Space, фокус и роль у неё родные. Без JS остаётся label — как было. */
  if (burger && burger.tagName === 'LABEL'){
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = burger.className;
    btn.setAttribute('aria-label', burger.getAttribute('aria-label') || 'Меню');
    while (burger.firstChild) btn.appendChild(burger.firstChild);
    burger.replaceWith(btn);
    burger = btn;
    burger.addEventListener('click', function(){
      toggle.checked = !toggle.checked;
      syncState();
    });
  }
  if (burger){
    if (!menu.id) menu.id = 'nav-menu';
    burger.setAttribute('aria-controls', menu.id);
    burger.setAttribute('aria-expanded', toggle.checked ? 'true' : 'false');
  }

  function syncState(){
    if (burger) burger.setAttribute('aria-expanded', toggle.checked ? 'true' : 'false');
  }
  toggle.addEventListener('change', syncState);

  function close(focusBurger){
    var wasOpen = toggle.checked;
    toggle.checked = false;
    syncState();
    /* Закрыли с клавиатуры — фокус возвращаем на кнопку, иначе он улетает в начало. */
    if (wasOpen && focusBurger && burger) burger.focus();
  }

  /* 1. Выбрали пункт — меню закрывается. */
  menu.addEventListener('click', function(e){
    if (e.target.closest('a')) close();
  });

  /* 2. Нажали мимо меню и мимо бургера — тоже закрываем.
        Важно (для варианта без подмены на кнопку): нажатие на label порождает
        ВТОРОЙ click, у которого target — сам скрытый чекбокс. Без проверки на него меню закрывалось в тот же миг,
        как открывалось, и бургер выглядел неработающим. */
  document.addEventListener('click', function(e){
    if (!toggle.checked) return;
    if (e.target === toggle) return;
    if (e.target.closest && (e.target.closest('.nav-links') ||
        e.target.closest('.nav-burger') || e.target.closest('.nav-toggle'))) return;
    close();
  });

  /* 3. Esc — привычный выход с клавиатуры. */
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') close(true);
  });

  /* 4. Вернулись на десктопную ширину с открытым меню — снимаем состояние,
        иначе при следующем сужении окна меню окажется уже раскрытым. */
  if (window.matchMedia){
    var wide = window.matchMedia('(min-width:1081px)');
    var onChange = function(m){ if (m.matches) close(); };
    if (wide.addEventListener) wide.addEventListener('change', onChange);
    else if (wide.addListener) wide.addListener(onChange);
  }
})();


/* ---------- ЛИПКАЯ МОБИЛЬНАЯ КНОПКА И ПЕРВЫЙ ЭКРАН (20.09 вечер) ----------
   На 390 нижняя липкая кнопка стоит ровно под кнопкой первого экрана и повторяет
   её текст: две одинаковые кнопки вплотную читаются как ошибка вёрстки, а не как
   выбор. Пока первый экран на виду, липкую прячем — она нужна ниже, когда кнопка
   героя уже уехала. Скрипт не выполнится — кнопка просто останется видимой,
   то есть поведение вернётся к нынешнему, а не сломается. */
(function(){
  var cta  = document.querySelector('.m-cta');
  var hero = document.querySelector('.hero, .subhero');
  if (!cta || !hero || !('IntersectionObserver' in window)) return;

  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      /* 0.3 вместо простого isIntersecting: когда от первого экрана остался
         нижний край, кнопка героя уже не видна и липкая снова уместна. */
      cta.classList.toggle('m-cta-off', e.isIntersecting && e.intersectionRatio > 0.3);
    });
  }, { threshold: [0, 0.3, 0.6, 1] });

  io.observe(hero);
})();
