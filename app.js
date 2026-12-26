'use strict';

const products = [
  ['osso', 'Mordedor Osso', 'Cães', 'Borracha', 2490, '#ffe3d8'],
  ['arranhador', 'Arranhador Mini', 'Gatos', 'Sisal', 7990, '#eae4ff'],
  ['bola', 'Bola Saltitante', 'Cães', '6 cm', 1990, '#dbf2ee'],
  ['peixe', 'Peixinho de feltro', 'Gatos', '15 cm', 2290, '#fff1be'],
  ['biscoito', 'Biscoitos de frango', 'Cães', '150 g', 2890, '#fff1be'],
  ['tigela', 'Tigela Bigodes', 'Gatos', '300 ml', 3990, '#ffe3d8'],
  ['coleira', 'Coleira Pop', 'Cães', 'Ajustável', 4490, '#eae4ff'],
  ['novelo', 'Bolinha de lã', 'Gatos', '8 cm', 1690, '#dbf2ee'],
].map(([id, name, pet, detail, price, tint]) => ({ id, name, pet, detail, price, tint }));
const services = [
  { name: 'Banho', description: 'Lavagem, secagem e escovação', price: 5500, duration: 45 },
  { name: 'Tosa higiênica', description: 'Aparação localizada dos pelos', price: 4000, duration: 30 },
  {
    name: 'Banho e tosa completa',
    description: 'Banho, secagem e corte dos pelos',
    price: 9500,
    duration: 90,
  },
];
const sizes = ['Pequeno', 'Médio', 'Grande'];
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const money = (cents) => currency.format(cents / 100);
const $ = (selector) => document.querySelector(selector);
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const dialog = $('dialog');
const content = $('#content');
const cart = new Map();
const itemImage = (p) => `<img style="--tint:${p.tint}" src="assets/${p.id}.svg" alt="">`;
function panel(title, html) {
  $('#title').textContent = title;
  content.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  $('#title').focus();
  dialog.scrollTop = 0;
}
function summary(key, value) {
  return `<div class="summary-line"><span>${key}</span><b>${value}</b></div>`;
}
function done(message) {
  panel('Simulação concluída', `<p>${message}</p><button class="btn" data-close>Voltar à loja</button>`);
}

function catalog(filter = 'Todos') {
  const visible = products.filter((p) => filter === 'Todos' || p.pet === filter);
  $('#catalog').innerHTML = visible
    .map(
      (p) => `
    <article class="product">
      ${itemImage(p)}
      <small>${p.pet} · ${p.detail}</small>
      <h3>${p.name}</h3>
      <div class="price"><strong>${money(p.price)}</strong>
        <button class="circle" data-add="${p.id}" aria-label="Adicionar ${p.name} ao carrinho">${icon('plus')}</button>
      </div>
    </article>`,
    )
    .join('');
  $('#notice').textContent = visible.length + ' produtos';
}

function updateCount() {
  const quantity = [...cart.values()].reduce((sum, n) => sum + n, 0);
  $('#count').textContent = quantity;
  $('#cart small').textContent = quantity === 1 ? ' item' : ' itens';
}
function showCart() {
  if (!cart.size) {
    panel(
      'Carrinho',
      '<p>Seu carrinho está vazio.</p><a class="btn" href="#produtos" data-close>Ver produtos</a>',
    );
    return;
  }
  let total = 0;
  const items = products
    .filter((p) => cart.has(p.id))
    .map((p) => {
      const n = cart.get(p.id);
      total += n * p.price;
      return `<div class="item">
      ${itemImage(p)}
      <div><strong>${p.name}</strong><small>${money(p.price)} por unidade</small>
        <div class="qty">
          <button data-less="${p.id}" aria-label="${n === 1 ? 'Remover' : 'Diminuir'} ${p.name}">−</button>
          <b>${n}</b>
          <button data-more="${p.id}" aria-label="Aumentar ${p.name}" ${n === 99 ? 'disabled' : ''}>+</button>
          <strong>${money(n * p.price)}</strong>
        </div>
      </div>
    </div>`;
    })
    .join('');
  panel(
    'Carrinho',
    items +
      `
    <div class="summary-line total" role="status">Total <b>${money(total)}</b></div>
    <button class="btn" id="buy">Simular pedido</button>
    <button class="btn outline" data-close>Continuar comprando</button>`,
  );
}

function change(id, step, adding) {
  const quantity = (cart.get(id) || 0) + step;
  if (quantity > 99) return;
  if (quantity) cart.set(id, quantity);
  else cart.delete(id);
  updateCount();
  showCart();
  if (!adding && quantity) {
    const key = step === 1 && quantity < 99 ? 'more' : 'less';
    $('[data-' + key + '="' + id + '"]').focus();
  }
}

$('#services').innerHTML = services
  .map(
    (s, i) => `
  <button class="service" data-book="${i}" aria-haspopup="dialog">
    <span><b>${s.name}</b><small>${s.description}</small><small>A partir de ${money(s.price)}</small></span>
    ${icon('arrow')}
  </button>`,
  )
  .join('');

let booking;
const fmt = (date, options) => date.toLocaleDateString('pt-BR', options);
function startBooking(i) {
  booking = { service: i, size: 0, month: 0, date: null, time: null };
  showServices();
}
const price = () => services[booking.service].price + 1500 * booking.size;
const duration = () => services[booking.service].duration + 15 * booking.size;
function quote() {
  $('#quote').innerHTML = summary('Duração', duration() + ' min') + summary('Valor', money(price()));
}
function showServices() {
  panel(
    'Agendar cuidado',
    `
    <label for="service">Serviço</label>
    <select id="service">${services.map((s, i) => `<option value="${i}" ${booking.service === i ? 'selected' : ''}>${s.name}</option>`).join('')}</select>
    <h3 id="size">Porte do pet</h3>
    <div class="choices" role="group" aria-labelledby="size">
      ${sizes.map((s, i) => `<button data-size="${i}" aria-pressed="${booking.size === i}">${s}</button>`).join('')}
    </div>
    <div id="quote" aria-live="polite"></div>
    <button class="btn" id="calendar">Escolher data</button>`,
  );
  quote();
  $('#service').onchange = (e) => {
    booking.service = Number(e.target.value);
    quote();
  };
}
function dateAtOffset(n) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
}
function showDates() {
  const today = dateAtOffset(0);
  const end = dateAtOffset(45);
  const year = today.getFullYear(),
    month = today.getMonth() + booking.month;
  const first = new Date(year, month, 1, 12);
  const last = new Date(year, month + 1, 0, 12);
  let cells = [...'DSTQQSS'].map((d) => '<b aria-hidden="true">' + d + '</b>').join('');
  cells += '<span></span>'.repeat(first.getDay());
  for (let i = 1; i <= last.getDate(); i++) {
    const date = new Date(year, month, i, 12);
    const unavailable = date <= today || date > end || date.getDay() === 0;
    const label = fmt(date, { dateStyle: 'full' });
    cells += `<button data-date="${+date}" aria-label="${i}, ${label}" aria-pressed="${+date === +booking.date}" ${unavailable ? 'disabled' : ''}>${i}</button>`;
  }
  panel(
    'Data e horário',
    `
    <p>${services[booking.service].name} · ${sizes[booking.size]} · ${money(price())}</p>
    <div class="row">
      <button id="prev" aria-label="Mês anterior" ${!booking.month ? 'disabled' : ''}>${icon('arrow')}</button>
      ${fmt(first, { month: 'long', year: 'numeric' })}
      <button id="next" aria-label="Próximo mês" ${end <= last ? 'disabled' : ''}>${icon('arrow')}</button>
    </div>
    <div class="days">${cells}</div>
    <div id="available" aria-live="polite"><small>Escolha um dia nos próximos 45 dias. Fechado aos domingos.</small></div>
    <button class="btn outline" id="edit">Alterar serviço ou porte</button>`,
  );
  if (booking.date) showTimes();
}
function showTimes() {
  const day = booking.date;
  const times = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  const free = times.filter(
    (t, i) => (i + day.getDate()) % 4 !== 0 && Number(t.slice(0, 2)) * 60 + duration() <= 18 * 60,
  );
  $('#available').innerHTML = `<h3>Horários de ${fmt(day, { day: '2-digit', month: 'long' })}</h3>
    <div class="times">${free.map((t) => `<button data-time="${t}">${t}</button>`).join('')}</div>`;
}
function review() {
  panel(
    'Revisar agendamento',
    summary('Serviço', services[booking.service].name) +
      summary('Porte', sizes[booking.size]) +
      summary('Data', fmt(booking.date, { dateStyle: 'short' })) +
      summary('Horário', booking.time) +
      summary('Duração', duration() + ' min') +
      summary('Valor', money(price())) +
      '<button class="btn" id="confirm">Confirmar simulação</button><button class="btn outline" id="change">Alterar data ou horário</button>',
  );
}

const toggle = $('#toggle');
function closeNav() {
  toggle.setAttribute('aria-expanded', 'false');
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeNav();
    toggle.focus();
  }
});
document.addEventListener('click', (e) => {
  const button = e.target.closest('button,a');
  if (button === toggle) {
    toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
    return;
  }
  closeNav();
  if (!button) return;
  const data = button.dataset;
  if (data.filter) {
    document
      .querySelectorAll('[data-filter]')
      .forEach((b) => b.setAttribute('aria-pressed', b === button));
    catalog(data.filter);
  }
  if (data.add) change(data.add, 1, true);
  if (data.more) change(data.more, 1, false);
  if (data.less) change(data.less, -1, false);
  if ('close' in data) dialog.close();
  if ('book' in data) startBooking(Number(data.book));
  if (data.size) {
    booking.size = Number(data.size);
    document
      .querySelectorAll('[data-size]')
      .forEach((b) => b.setAttribute('aria-pressed', b === button));
    quote();
  }
  if (data.date) {
    booking.date = new Date(Number(data.date));
    document
      .querySelectorAll('[data-date]')
      .forEach((b) => b.setAttribute('aria-pressed', b === button));
    showTimes();
    $('.times button').focus();
  }
  if (data.time) {
    booking.time = data.time;
    review();
  }
  switch (button.id) {
    case 'cart':
      showCart();
      break;
    case 'close':
      dialog.close();
      break;
    case 'buy':
      cart.clear();
      updateCount();
      done('Nenhum pedido ou pagamento foi enviado. O carrinho foi esvaziado.');
      break;
    case 'calendar':
    case 'change':
      showDates();
      break;
    case 'prev':
    case 'next':
      booking.month += button.id === 'prev' ? -1 : 1;
      booking.date = null;
      showDates();
      break;
    case 'edit':
      showServices();
      break;
    case 'confirm':
      done('O agendamento foi apenas uma demonstração. Nenhum horário foi reservado.');
      break;
  }
});
catalog();
updateCount();
