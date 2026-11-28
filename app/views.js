// DealSleuth views — HTML for the deal list and the one-deal page. Every value
// from the data is escaped before it goes into the page, so a deal title or a
// store name can never break the markup.

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saveAmount = (d) => d.was - d.price;

const SIGNAL_LABEL = {
  'new-low': 'New low',
  strong: 'Strong price',
  routine: 'Routine sale',
};

const SIGNAL_TITLE = {
  'new-low': 'The lowest price reported this season',
  strong: 'A deep cut, at or near the best price seen',
  routine: 'A small cut, or a sale price that is nothing special',
};

export function signalBadge(d) {
  return `<span class="signal signal-${d.signal}" title="${escape(SIGNAL_TITLE[d.signal])}">${SIGNAL_LABEL[d.signal]}</span>`;
}

export function checkedLine(d) {
  const day = new Date(`${d.checked}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `Checked ${day} · ${escape(d.source)}`;
}

function storeLink(d) {
  return `<a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>`;
}

export function card(d) {
  return `<article class="card">
  <div class="card-top">
    <span class="store">${escape(d.store)}</span>
    <span class="category">${escape(d.category)}</span>
  </div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="prices"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saveAmount(d))}</p>
  <p class="signal-row">${signalBadge(d)}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">${checkedLine(d)}</p>
  ${storeLink(d)}
</article>`;
}

export function rows(list) {
  if (list.length === 0) {
    return '<li class="empty">No deal matches those filters. Loosen the discount or clear the search.</li>';
  }
  return list.map((d) => `<li>${card(d)}</li>`).join('');
}

// A compact one-line summary of a deal, used by the "best of the sale" strip on
// the list page: the five deepest cuts, so a shopper sees the strongest deals
// without scrolling or filtering.
export function topDealLine(d) {
  return `<li><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a> — ${escape(d.store)} ${usd(d.price)} (${percentOff(d)}% off)</li>`;
}

const SORT_LABELS = {
  saving: 'sorted by biggest saving',
  discount: 'sorted by biggest discount',
  price: 'sorted by lowest price',
  signal: 'sorted by best verdict first',
};

export function listPage(list, total, sort) {
  return `<section class="summary" aria-live="polite">
  <p><strong>${list.length}</strong> of <strong>${total}</strong> deals shown · ${SORT_LABELS[sort] ?? SORT_LABELS.saving}</p>
</section>
<ul class="deals">${rows(list)}</ul>`;
}

export function dealPage(d, sameProduct) {
  const others = sameProduct.filter((o) => o.id !== d.id);
  const compare =
    others.length === 0
      ? ''
      : `<section class="compare"><h2>Same product, other stores</h2><ul>${others
          .map(
            (o) =>
              `<li><a href="#/deal/${encodeURIComponent(o.id)}">${escape(o.store)} — ${usd(o.price)}</a> (${percentOff(o)}% off, ${checkedLine(o)})</li>`,
          )
          .join('')}</ul></section>`;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="store">${escape(d.store)}</span>
    <span class="category">${escape(d.category)}</span>
  </div>
  <h1>${escape(d.title)}</h1>
  <p class="prices big"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saveAmount(d))} off the usual price.</p>
  <p class="signal-row">${signalBadge(d)} <span class="signal-why">${escape(SIGNAL_TITLE[d.signal])}.</span></p>
  <h2>Why this counts as a deal</h2>
  <p>${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off (save ${usd(saveAmount(d))})</dd>
    <dt>Price checked</dt><dd>${checkedLine(d)}</dd>
  </dl>
  <p>${storeLink(d)}</p>
  <p class="note">Prices move during Black Friday week. The store page is the final word — if it shows a different price, the deal has changed.</p>
</article>
${compare}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
