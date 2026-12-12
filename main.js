/* Vértice: site de lançamento (sem backend; todas as chamadas levam ao WhatsApp) */
(function () {
  'use strict';
  var WA = '552139553365';
  var forceMotion = document.documentElement.classList.contains('movimento');
  var reduce = !forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* menu: some ao rolar para baixo, volta ao rolar para cima */
  var header = $('.header');
  var burger = $('#burger'), menu = $('#mmenu');
  var lastY = window.scrollY;
  function menuOpen() { return menu.classList.contains('open'); }
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    var focoDentro = header.contains(document.activeElement);
    if (y <= 80 || menuOpen() || focoDentro) header.classList.remove('oculta');
    else if (y > lastY + 4) header.classList.add('oculta');
    else if (y < lastY - 4) header.classList.remove('oculta');
    lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  header.addEventListener('focusin', function () { header.classList.remove('oculta'); });

  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) header.classList.remove('oculta');
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen()) { setMenu(false); burger.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });

  /* aparecer ao rolar */
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else {
    rev.forEach(function (el) { el.classList.add('in'); });
  }

  /* calculadora */
  var brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  var num = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
  var r = { leads: $('#r-leads'), lost: $('#r-lost'), ticket: $('#r-ticket'), close: $('#r-close') };
  var planos = $$('input[name="plano"]');
  function calc() {
    var L = +r.leads.value, P = +r.lost.value, T = +r.ticket.value, C = +r.close.value;
    $('#o-leads').textContent = num.format(L);
    $('#o-lost').textContent = P + '%';
    $('#o-ticket').textContent = brl.format(T);
    $('#o-close').textContent = C + '%';
    var vendas = L * (P / 100) * (C / 100);
    var v = vendas * T;
    $('#roi-val').textContent = brl.format(v);
    $('#roi-yr').textContent = brl.format(v * 12);
    var vr = Math.round(vendas);
    $('#roi-sales').textContent = vr < 1 ? 'menos de 1 venda' : (vr === 1 ? '1\u00a0venda' : num.format(vr) + '\u00a0vendas');
    var sel = planos.filter(function (p) { return p.checked; })[0] || planos[0];
    var preco = +sel.value, nome = sel.getAttribute('data-name');
    var n = Math.max(1, Math.ceil(preco / T));
    $('#roi-pay').textContent = (n === 1 ? '1\u00a0venda' : n + '\u00a0vendas') + ' de ' + brl.format(T) + ' por\u00a0mês ' + (n === 1 ? 'cobre' : 'cobrem') +
      ' a\u00a0mensalidade ' + (nome === 'Secretária IA' ? 'da\u00a0' : 'do\u00a0') + nome.replace(' ', '\u00a0') + ' (' + brl.format(preco) + ').';
    Object.keys(r).forEach(function (k) {
      var el = r[k], p = (el.value - el.min) / (el.max - el.min) * 100;
      el.style.setProperty('--p', p + '%');
    });
    var msg = 'Olá! Fiz a conta no site da Vértice e quero ver a IA funcionando. ' +
      'Meus números: ' + num.format(L) + ' contatos por mês, ' + P + '% sem resposta, venda média de ' + brl.format(T) +
      ' e ' + C + '% de compra. Plano que comparei: ' + nome + '.';
    $('#roi-cta').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
  }
  Object.keys(r).forEach(function (k) { r[k].addEventListener('input', calc); });
  planos.forEach(function (p) { p.addEventListener('change', calc); });
  calc();

  /* simulação de conversa no celular */
  var SCRIPTS = {
    bike: { name: 'Loja de bikes', av: 'B', msgs: [
      ['in', 'Oi! Vi a bike elétrica aro 26 no Instagram. Quanto tá?', '22:47'],
      ['out', 'Oi! Ela está R$ 7.490 à vista ou em até 10x no cartão. Tem na cor preta e na cinza.', '22:47'],
      ['in', 'Áudio, 0:09', '22:48'],
      ['out', 'Entendi: você quer saber da autonomia. Ela roda até 60 km por carga. Quer fazer um test ride? Tenho amanhã às 10h ou às 16h.', '22:48'],
      ['in', 'Amanhã 10h', '22:49'],
      ['out', 'Test ride marcado: amanhã, 10h. Um vendedor te espera com a bike carregada. Te mando a localização.', '22:49']
    ]},
    carro: { name: 'Revenda de carros', av: 'R', msgs: [
      ['in', 'Boa noite, o SUV 2022 prata ainda tá disponível? Pega meu carro na troca?', '21:15'],
      ['out', 'Boa noite! Está disponível sim. Aceitamos na troca: me manda o modelo, o ano e uma foto do seu carro?', '21:15'],
      ['in', 'Foto · Hatch 2018, 70 mil km', '21:16'],
      ['out', 'Recebi a foto. Para avaliar a troca, o vendedor precisa ver o carro. Pode trazer sábado às 9h ou às 11h?', '21:16'],
      ['in', '9h', '21:17'],
      ['out', 'Marcado: sábado, 9h, avaliação da troca e test ride do SUV. Te lembro na sexta.', '21:17']
    ]},
    estetica: { name: 'Clínica de estética', av: 'E', msgs: [
      ['in', 'Oi, quanto custa a limpeza de pele?', '23:02'],
      ['out', 'Oi! A limpeza de pele completa é R$ 220 e leva cerca de 1 hora. Quer que eu veja um horário?', '23:02'],
      ['in', 'Sábado de manhã tem?', '23:03'],
      ['out', 'Tem sim: sábado às 9h ou às 10h30. Qual fica melhor?', '23:03'],
      ['in', '10h30', '23:03'],
      ['out', 'Agendado: sábado, 10h30, limpeza de pele. Na sexta eu te mando um lembrete para confirmar.', '23:04']
    ]},
    clinica: { name: 'Clínica médica', av: 'C', msgs: [
      ['in', 'Boa noite! Vocês têm cardiologista? Quanto é a consulta particular?', '21:38'],
      ['out', 'Boa noite! Temos sim. A consulta particular com o cardiologista é R$ 350. Quer que eu veja um horário?', '21:38'],
      ['in', 'Quero. Pode ser essa semana?', '21:39'],
      ['out', 'Tenho quinta às 14h ou sexta às 8h30. Qual fica melhor?', '21:39'],
      ['in', 'Sexta 8h30', '21:40'],
      ['out', 'Consulta marcada: sexta, 8h30, com o cardiologista. Te mando o endereço agora e, na quinta, um lembrete para confirmar.', '21:40']
    ]},
    escola: { name: 'Escola de inglês', av: 'I', msgs: [
      ['in', 'Vocês têm inglês para adulto à noite?', '20:31'],
      ['out', 'Temos sim! Turmas às terças e quintas, às 19h. Você já estudou inglês ou vai começar do zero?', '20:31'],
      ['in', 'Estudei faz tempo, esqueci quase tudo', '20:32'],
      ['out', 'Tranquilo. A aula experimental é gratuita e serve para ver o seu nível. Pode ser quinta às 19h?', '20:32'],
      ['in', 'Pode', '20:33'],
      ['out', 'Reservado: quinta, 19h, aula experimental. Na quarta eu te lembro. Até lá!', '20:33']
    ]}
  };

  var chat = $('#chat'), screen = $('#screen'), tabs = $$('.tab');
  var run = 0, timer = null, visible = true;

  function mkMsg(m) {
    var d = document.createElement('div');
    d.className = 'msg ' + m[0];
    var t = document.createElement('span'); t.textContent = m[1].replace(/(^|[\s(])(a|o|e|é|à|de|da|do|na|no|em|um|se|ao|as|os|só|ou) (?=\S)/gi, '$1$2\u00a0').replace(/(^|[\s(])(a|o|e|é|à|de|da|do|na|no|em|um|se|ao|as|os|só|ou) (?=\S)/gi, '$1$2\u00a0');
    if (/^(Áudio|Foto)/.test(m[1])) t.className = 'media';
    d.appendChild(t);
    return d;
  }
  function scroll() { chat.scrollTop = chat.scrollHeight; }
  function sleep(fn, ms, id) { timer = setTimeout(function () { if (id === run) fn(); }, ms); }

  function play(key) {
    var sc = SCRIPTS[key];
    run++; var id = run;
    clearTimeout(timer);
    chat.innerHTML = '';
    $('#wa-name').textContent = sc.name;
    $('#wa-av').textContent = sc.av;
    var dia = document.createElement('div'); dia.className = 'dia'; dia.textContent = 'Hoje, ' + sc.msgs[0][2];
    chat.appendChild(dia);
    if (reduce) { sc.msgs.forEach(function (m) { chat.appendChild(mkMsg(m)); }); return; }
    var i = 0;
    (function next() {
      if (id !== run) return;
      if (!visible) { sleep(next, 600, id); return; }
      if (i >= sc.msgs.length) { sleep(function () { play(key); }, 4200, id); return; }
      var m = sc.msgs[i];
      var typ = document.createElement('div');
      typ.className = 'typing' + (m[0] === 'in' ? ' l' : '');
      typ.innerHTML = '<i></i><i></i><i></i>';
      chat.appendChild(typ); scroll();
      var wait = m[0] === 'in' ? 900 : 1300 + Math.min(m[1].length * 8, 900);
      sleep(function () {
        typ.remove();
        chat.appendChild(mkMsg(m)); scroll();
        while (chat.scrollHeight > chat.clientHeight + 2 && chat.children.length > 2) chat.removeChild(chat.firstChild);
        i++;
        sleep(next, 700, id);
      }, wait, id);
    })();
  }

  function selectTab(btn, focus) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', 'false'); t.tabIndex = -1; });
    btn.setAttribute('aria-selected', 'true'); btn.tabIndex = 0;
    screen.setAttribute('aria-labelledby', btn.id);
    if (focus) btn.focus();
    play(btn.dataset.n);
  }
  tabs.forEach(function (b, idx) {
    b.addEventListener('click', function () { selectTab(b); });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(idx + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') n = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.2 }).observe($('.phone'));
  }
  play('bike');
})();
