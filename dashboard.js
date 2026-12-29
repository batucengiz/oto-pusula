(() => {
  'use strict';

  const core = globalThis.OtoCore;
  const listingTools = globalThis.OtoListing;
  const charts = globalThis.OtoCharts;
  const store = globalThis.OtoStore;
  const openGate = globalThis.OtoOpenGate;
  const {
    element,
    cell,
    labelFor,
    badge,
    conditionLabels,
    bodyKinds,
    bodyCell,
    expertCell,
    dealCell,
    dealTitle,
    percent,
    isDeal,
    cleanBody,
    bodyScore,
    hasWarning,
    flagKinds,
    flagBadges,
    lira
  } = globalThis.OtoDashboardUI;
  const titles = {
    overview: ['Genel bakış', 'İzlediğiniz ilanları ve varsa stoğunuzu tek yerde görün.'],
    market: ['Piyasa ilanları', 'Analiz ettiğiniz ilanları piyasa aralığı ve fiyat geçmişiyle karşılaştırın.'],
    alerts: ['Bildirimler', 'Kayıtlı aramalarınıza uyan yeni ve indirimli ilanlar; SMS ya da e-posta gönderilmez.'],
    stock: ['Araç stoğu', 'Fiyat aralıkları ve brüt farklar, yalnızca içe aktardığınız verilerden hesaplanır.'],
    comparables: ['Karşılaştırmalar', 'Fiyat tahmininde kullanılan tüm kayıtlar: okunan ilanlar ve CSV verileri.'],
    method: ['Yöntem ve veri', 'Hesabın sınırlarını ve veri yönetimini görün.']
  };
  const $ = id => document.getElementById(id);
  let state = store.load();
  let activeView = 'overview';
  let selectedVehicle = null;
  let editingId = null;

  function save(next) {
    try {
      store.save(next);
      state = next;
      render();
      return true;
    } catch (error) {
      notice(
        `${globalThis.OtoStorageHealth?.writeErrorText(error) || 'Yerel depolama dolu olabilir. Önce yedek indirin.'} Bu değişiklik kaydedilmedi.`,
        true
      );
      return false;
    }
  }

  // Bildirim kendiliğinden kaybolur: kısa bilgi 4 sn, hata en az 8 sn, uzun mesaj okunacak kadar. Tıklayınca hemen kapanır.
  let noticeTimer = null;
  // Depolama bölümü (storage-ui.js); showView ilk çizimde de çağrıldığı için en başta tanımlanır.
  let storageUI = null;
  // action ({ label, run }) verilirse mesajın yanında bir düğme çıkar (ör. "Geri al"); bildirim daha uzun kalır.
  function notice(message, error = false, action = null) {
    const box = $('notice');
    box.textContent = message;
    if (action) {
      const button = element('button', 'notice-action', action.label);
      button.type = 'button';
      button.addEventListener('click', event => {
        event.stopPropagation();
        action.run();
      });
      box.append(' ', button);
    }
    box.className = error ? 'notice error' : 'notice';
    box.hidden = false;
    clearTimeout(noticeTimer);
    // Uzun mesaj (ör. kaç ilanın neden silinmediği) okunacak kadar kalır: karakter başına ~60 ms, en fazla 12 sn.
    const readable = Math.min(12000, Math.max(error ? 8000 : action ? 12000 : 4000, String(message).length * 60));
    noticeTimer = setTimeout(() => {
      box.hidden = true;
    }, readable);
  }

  // sahibinden'de ilan açan her yol (düğmeler, satırlar, bağlantılar) popup ile ortak sınırdan geçer (open-gate.js):
  // açılışlar arası en az 5 sn, 2 dakikada en fazla 5 sekme. Aşılırsa sekme açılmaz, uyarı gösterilir.
  const limitNote = message => openGate.toast(document, message);
  const openListingTab = url => openGate.open(url, target => window.open(target, '_blank', 'noopener'), limitNote);
  openGate.guardLinks(document, limitNote);

  function listings() {
    return state.comparables.filter(item => item.source === 'sahibinden');
  }

  // Piyasa ilanlarını bir kez değerlendirip görünümler arasında paylaşır. Kayıt dizisi her kayıtta
  // yenilendiği için aynı dizi = aynı sonuç; binlerce ilanda panelin donmasını önler.
  let evaluationCache = { comparables: null, entries: [] };
  function evaluateListings() {
    if (evaluationCache.comparables === state.comparables) return evaluationCache.entries;
    const entries = listings().map(record => {
      const result = core.estimate(record, state.comparables);
      return {
        record,
        result,
        advice: core.advise(record, result),
        change: core.priceChange(record),
        age: core.daysSince(record.firstSeen),
        deal: core.dealScore(record, result)
      };
    });
    evaluationCache = { comparables: state.comparables, entries };
    return entries;
  }

  function showView(view) {
    if (!titles[view]) return;
    activeView = view;
    document.querySelectorAll('.view').forEach(section => {
      section.hidden = section.id !== `${view}-view`;
    });
    document.querySelectorAll('.nav-button').forEach(button => {
      button.classList.toggle('active', button.dataset.view === view);
    });
    $('view-title').textContent = titles[view][0];
    $('view-subtitle').textContent = titles[view][1];
    if (view === 'method') storageUI?.refresh();
  }

  function renderOverview() {
    const summary = core.summary(state.stock, state.comparables);
    $('stat-units').textContent = String(summary.units);
    $('stat-ask').textContent = lira(summary.askTotal);
    $('stat-margin').textContent = summary.costKnown ? lira(summary.grossPotential) : '—';
    $('stat-margin-note').textContent =
      `Maliyeti bilinen ${summary.costKnown}/${summary.units} araçta · masraflar hariç`;
    $('stat-stale').textContent = String(summary.stale);
    $('stat-units-note').textContent = `${summary.comparables} karşılaştırma kaydı`;

    renderMarketSummary();
    // Bireysel kullanıcıda (stok yok, ilan var) galeri kutuları gizlenir.
    const buyerOnly = !state.stock.length;
    $('stock-overview').hidden = buyerOnly;
    $('stock-hint').hidden = !buyerOnly;
    const insights = $('insights');
    insights.replaceChildren();
    const quality = $('quality');
    quality.replaceChildren();
    const actions = $('action-list');
    actions.replaceChildren();
    if (!state.stock.length) {
      insights.append(
        element(
          'div',
          'empty-card',
          'Galerici iseniz Araç stoğu sekmesinden kendi araçlarınızı ekleyin veya stok CSV’nizi yükleyin.'
        )
      );
      quality.append(
        element('div', 'empty-card', 'Fiyat aralığı için eklentiyle ilan okuyun veya CSV ile fiyat kaydı yükleyin.')
      );
      actions.append(element('div', 'empty-card', 'Stok yüklediğinizde öncelikli inceleme listesi burada görünür.'));
      return;
    }
    const estimates = state.stock.map(vehicle => core.estimate(vehicle, state.comparables));
    const counts = {
      advantage: estimates.filter(item => item.status === 'düşük fiyat').length,
      expensive: estimates.filter(item => item.status === 'yüksek fiyat').length,
      belowCost: state.stock.filter(item => item.cost !== null && item.price < item.cost).length,
      little: estimates.filter(item => item.confidence === 'düşük' || item.confidence === 'yok').length,
      solid: estimates.filter(item => item.confidence === 'orta' || item.confidence === 'yüksek').length
    };
    for (const [title, value] of [
      ['Fiyat kontrolü adayı', counts.advantage],
      ['Yüksek fiyat uyarısı', counts.expensive],
      ['Maliyet altında', counts.belowCost],
      ['60+ gün stokta', summary.stale]
    ]) {
      const line = element('div', 'insight');
      line.append(element('span', '', title), element('strong', '', value));
      insights.append(line);
    }
    for (const [title, value] of [
      ['Yeterli karşılaştırması olan stok', `${counts.solid}/${state.stock.length}`],
      ['Az verili araç', counts.little],
      ['Maliyeti bilinen stok', `${summary.costKnown}/${state.stock.length}`]
    ]) {
      const line = element('div', 'quality-item');
      line.append(element('span', '', title), element('strong', '', value));
      quality.append(line);
    }
    const candidates = state.stock
      .map((vehicle, index) => {
        const result = estimates[index];
        const age = core.daysSince(vehicle.date);
        const old = age !== null && age >= 60;
        let priority = 0;
        let action = '';
        if (vehicle.cost !== null && vehicle.price < vehicle.cost) {
          priority = 6;
          action = `İlan fiyatı alış maliyetinin ${lira(vehicle.cost - vehicle.price)} altında; masraflar da hariç.`;
        } else if (old && result.status === 'yüksek fiyat') {
          priority = 5;
          action = `${age} gündür stokta; fiyatı ve satış hızını birlikte gözden geçirin.`;
        } else if (result.status === 'yüksek fiyat') {
          priority = 4;
          action = `İstenen fiyat, tahmini merkezin %${Math.round(result.gap * 100)} üzerinde.`;
        } else if (result.status === 'düşük fiyat') {
          priority = 3;
          action = `İstenen fiyat, tahmini merkezin %${Math.round(-result.gap * 100)} altında; fiyatı kontrol edin.`;
        } else if (old) {
          priority = 2;
          action = `${age} gündür stokta; ilanı ve satış planını inceleyin.`;
        } else if (result.confidence === 'düşük' || result.confidence === 'yok') {
          priority = 1;
          action = 'Fiyat kararı için daha güncel karşılaştırma verisi gerekli.';
        }
        return { vehicle, priority, action, age };
      })
      .filter(item => item.priority)
      .sort((a, b) => b.priority - a.priority || (b.age ?? 0) - (a.age ?? 0))
      .slice(0, 5);
    if (!candidates.length)
      actions.append(element('div', 'empty-card', 'Şu anda belirgin bir uyarı yok. Verileri güncel tutun.'));
    for (const item of candidates) {
      const button = element('button', 'action-item');
      button.type = 'button';
      const left = element('span');
      left.append(element('strong', '', labelFor(item.vehicle)), element('small', '', item.action));
      button.append(left, element('span', 'action-arrow', 'İncele →'));
      button.addEventListener('click', () => showDetail(item.vehicle));
      actions.append(button);
    }
  }

  function renderMarketSummary() {
    const box = $('market-summary');
    box.replaceChildren();
    const entries = evaluateListings();
    const csvCount = state.comparables.length - entries.length;
    $('hero-source').textContent =
      entries.length || csvCount
        ? `${entries.length} ilan${csvCount ? ` + ${csvCount} CSV kaydı` : ''}`
        : 'Henüz veri yok';
    // Sayaçlar boş durumda da güncellenir; yoksa tüm ilanlar silinince eski sayı yenilemeye kadar kalıyordu.
    const dealCount = entries.filter(isDeal).length;
    for (const id of ['go-deals', 'deal-shortcut']) {
      $(id).textContent = `Fırsat arabalar (${dealCount})`;
      $(id).classList.toggle('has-deals', dealCount > 0);
    }
    $('go-phones').textContent =
      `Görüştüklerim (WhatsApp) (${entries.filter(entry => entry.record.sellerPhone).length})`;
    if (!entries.length) {
      const guide = element('div', 'onboarding');
      guide.append(element('strong', 'onboarding-title', 'İlk analizinizi 1 dakikada yapın'));
      const steps = element('ol', 'onboarding-steps');
      for (const [title, text] of [
        ['sahibinden’de arama yapın', 'Örneğin “Fiat Egea”. Yıl ve km filtrelerini dilediğiniz gibi seçin.'],
        ['Eklentiye tıklayın', 'Sağ üstteki Oto Pusula simgesi → “Bu sayfayı analiz et”.'],
        [
          'Sonuçları burada görün',
          'Fırsatlar, piyasa aralığı, uyarılar ve Excel çıktısı. 2-3 sayfa okumak tahmini güçlendirir.'
        ]
      ]) {
        const li = element('li');
        li.append(element('b', '', title), element('span', '', text));
        steps.append(li);
      }
      guide.append(steps);
      box.append(guide);
      return;
    }
    for (const [title, value] of [
      ['İzlenen ilan', entries.length],
      ['Fırsat adayı (uygun ve altı)', dealCount],
      ['Fiyatı düşen', entries.filter(entry => entry.change && entry.change.amount < 0).length],
      [
        'Fırsat ama kaporta okunmadı (ilanı açıp analiz et)',
        entries.filter(entry => isDeal(entry) && !core.bodyReport(entry.record).known).length
      ],
      ['Dikkat gerektiren (risk uyarısı)', entries.filter(hasWarning).length],
      ['Takip listende', entries.filter(entry => entry.record.watched).length],
      [
        'Yeterli karşılaştırması olan',
        `${entries.filter(entry => ['orta', 'yüksek'].includes(entry.result.confidence)).length}/${entries.length}`
      ]
    ]) {
      const line = element('div', 'insight');
      line.append(element('span', '', title), element('strong', '', value));
      box.append(line);
    }
  }

  const tooltipNode = element('div', 'chart-tooltip');
  tooltipNode.hidden = true;
  const chartTooltip = {
    show(text, event) {
      tooltipNode.textContent = text;
      tooltipNode.hidden = false;
      this.move(event);
    },
    move(event) {
      const box = $('market-chart').getBoundingClientRect();
      const target = event.currentTarget?.getBoundingClientRect?.();
      const px = (event.clientX || (target ? target.left + target.width / 2 : box.left)) - box.left;
      const py = (event.clientY || (target ? target.top : box.top)) - box.top;
      tooltipNode.setAttribute('style', `left:${Math.max(0, Math.min(px + 14, box.width - 260))}px;top:${py + 14}px`);
    },
    hide() {
      tooltipNode.hidden = true;
    }
  };

  let shownIds = [];
  // Marka ve modele göre toplu silme / yalnızca seçilenleri tutma (brand-manage.js); dosya yoksa panel aynen çalışır.
  const brandManage = globalThis.OtoBrandManage?.mount({
    element,
    listings: () => listings(),
    onRequest: ({ mode, ids, message }) => {
      if (!confirm(message)) return;
      const result = core.removeListings(state, ids, { includeWatched: askIncludeWatched(ids) });
      applyRemoval(result, mode === 'keep' ? 'Yalnızca seçilenler kaldı' : 'Silme tamamlandı');
    }
  });

  // Arama sayfası adresindeki sayfalama bilgisinden "sayfa 2" gibi bir etiket çıkarır.
  function pageNumber(url) {
    try {
      const params = new URL(url).searchParams;
      const offset = Number(params.get('pagingOffset') || 0);
      const size = Number(params.get('pagingSize') || 20);
      return offset > 0 && size > 0 ? ` · sayfa ${Math.floor(offset / size) + 1}` : '';
    } catch {
      return '';
    }
  }

  function renderPages() {
    const pages = state.pages || [];
    const list = $('pages-list');
    list.replaceChildren();
    $('pages-panel').hidden = !pages.length;
    $('pages-summary').textContent = `Okunan sayfalar (${pages.length})`;
    const existing = new Set(state.comparables.map(item => item.id));
    for (const page of pages) {
      const row = element('div', 'page-row');
      const count = page.listingIds.filter(id => existing.has(id)).length;
      const info = element('span', 'page-info');
      info.append(
        element('strong', '', `${page.title}${page.kind === 'search' ? pageNumber(page.url) : ''}`),
        element(
          'small',
          '',
          `${page.date || ''} · ${page.kind === 'detail' ? 'ilan sayfası' : 'arama sayfası'} · ${count} ilan`
        )
      );
      const actions = element('span', 'page-actions');
      if (page.url) {
        const open = element('button', 'button button-secondary', 'Aç ↗');
        open.type = 'button';
        open.addEventListener('click', () => openListingTab(page.url));
        actions.append(open);
      }
      const remove = element('button', 'button button-danger', 'Sil');
      remove.type = 'button';
      remove.addEventListener('click', () => deletePage(page));
      actions.append(remove);
      row.append(info, actions);
      list.append(row);
    }
  }

  // Spam koruması: yeni satıcılara art arda yazmayı sınırlar (popup ile aynı sayaç).
  function openWhatsApp(record) {
    const result = listingTools.contactWhatsApp(state, record, record.sellerPhone);
    if (!result.allowed) {
      notice(`⏳ ${result.reason}`, true);
      return;
    }
    try {
      store.save(result.state);
      state = result.state;
    } catch {
      /* sayaç yazılamazsa da mesaj açılır */
    }
    window.open(result.link, '_blank', 'noopener');
  }

  function deletionNotice(prefix, result, undo = null) {
    const parts = [`${prefix}: ${result.removed} ilan silindi.`];
    if (result.kept)
      parts.push(
        `${result.kept} ilan takip listende (★) olduğu için korundu; onları da silmek için silme işlemini tekrarlayıp ikinci soruya Tamam deyin.`
      );
    if (result.shared) parts.push(`${result.shared} ilan başka bir okunan sayfada da olduğu için kaldı.`);
    notice(parts.join(' '), false, undo);
  }

  // Silinen ilanlar bu pencere açık kaldıkça bellekte durur: "Geri al" son silmeyi (ilanlar ve okunan sayfalar)
  // geri getirir. Silmeden sonra eklenen ilanlara dokunmaz.
  let lastRemoval = null;
  function updateUndoButton() {
    $('brand-undo').hidden = !lastRemoval;
  }

  function undoRemoval() {
    if (!lastRemoval) return;
    const restored = core.restoreRemoved(state, lastRemoval);
    lastRemoval = null;
    if (save(restored.state)) notice(`${restored.restored} ilan geri getirildi.`);
    updateUndoButton();
  }

  // Tüm toplu silmeler buradan geçer: kaydeder, sayaçları yeniler, silinenleri geri alma için saklar.
  function applyRemoval(result, prefix) {
    const remaining = new Set(result.state.comparables.map(item => item.id));
    const snapshot = {
      records: state.comparables.filter(item => !remaining.has(item.id)),
      pages: state.pages || []
    };
    if (!save(result.state)) return false;
    if (snapshot.records.length) lastRemoval = snapshot;
    deletionNotice(prefix, result, snapshot.records.length ? { label: 'Geri al', run: undoRemoval } : null);
    updateUndoButton();
    return true;
  }

  // Silinecekler arasında takipteki (★, WhatsApp numarası kayıtlı olanlar dahil) ilan varsa ayrıca sorulur.
  function askIncludeWatched(ids) {
    const watched = core.watchedAmong(state, ids);
    if (!watched) return false;
    return confirm(
      `Bunların ${watched} tanesi takip listende (★, WhatsApp numarası kaydettiklerin dahil).\n\nTamam: onları da sil\nİptal: onları koru, diğerlerini sil`
    );
  }

  function deletePage(page) {
    if (!confirm(`“${page.title}” sayfasından gelen ilanlar silinsin mi?`)) return;
    // Başka okunan sayfada da görünen ilanlar silinmeyeceği için soruda sayılmaz.
    const elsewhere = new Set((state.pages || []).filter(item => item.id !== page.id).flatMap(item => item.listingIds));
    const own = page.listingIds.filter(id => !elsewhere.has(id));
    const result = core.removePage(state, page.id, { includeWatched: askIncludeWatched(own) });
    applyRemoval(result, 'Sayfa silindi');
  }

  function renderMarketChart(entries) {
    const box = $('market-chart');
    const legend = $('market-legend');
    box.replaceChildren();
    legend.replaceChildren();
    const built = charts.fairValueChart(entries, {
      onSelect: record => showDetail(record),
      tooltip: chartTooltip,
      label: record => [labelFor(record), record.engine].filter(Boolean).join(' · ')
    });
    $('market-chart-panel').hidden = !built;
    if (!built) return;
    box.append(built.chart, tooltipNode);
    for (const item of built.legend) {
      const entry = element('span', 'legend-item');
      const swatch = element('span', 'swatch');
      swatch.setAttribute('style', `background:${item.color}`);
      entry.append(swatch, element('span', '', item.text));
      legend.append(entry);
    }
    if (built.skipped)
      legend.append(
        element('span', 'legend-note', `${built.skipped} ilan (az veri veya ağır hasar) grafikte yok, tabloda var.`)
      );
  }

  // Fiyat durumu: asıl rozet genel piyasaya göre (benzer ilan sayısı parantezde), altında stoğunuza göre durum.
  function priceStatusCell({ record, result }) {
    const node = element('span');
    const status = result.status || 'veri yok';
    node.append(badge(status));
    const note = (text, title) => {
      const line = element('span', 'vehicle-meta', text);
      if (title) line.title = title;
      node.append(line);
    };
    if (status === 'az veri' && result.trend)
      note(`(eğilim: ${result.trend})`, 'Az veriyle hesaplandığı için kesin değil.');
    if (status === 'az veri' || status === 'veri yok')
      note(
        `(piyasa: ${result.count || 0} benzer ilan, en az 4 gerekir)`,
        'Piyasa durumu, kayıtlı benzer ilan sayısına göre hesaplanır; stoğunuza bağlı değildir.'
      );
    const stock = core.stockView(record, state.stock);
    if (stock) {
      const sign = stock.gap < 0 ? 'ucuz' : 'pahalı';
      note(
        `(stok: ${stock.status}, ${Math.round(Math.abs(stock.gap) * 100)}% ${sign})`,
        `Stoğunuzdaki ${stock.count} benzer araç: ortanca fiyat ${lira(stock.median)}.`
      );
    } else note('(stok: aynı modelde araç yok)');
    return node;
  }

  const hasExpertise = record => !!globalThis.OtoExpertise?.verdict(record).has;

  function renderMarket() {
    const body = $('market-body');
    body.replaceChildren();
    const query = core.key($('market-search').value);
    const filter = $('market-filter').value;
    const sort = $('market-sort').value;
    const all = evaluateListings();
    const entries = [...all]
      .filter(({ record }) =>
        core
          .key([labelFor(record), record.engine, record.city, record.title, record.sellerName].join(' '))
          .includes(query)
      )
      .filter(entry =>
        filter === 'deal'
          ? isDeal(entry)
          : filter === 'drop'
            ? entry.change && entry.change.amount < 0
            : filter === 'body-clean'
              ? isDeal(entry) && cleanBody(entry.record)
              : filter === 'body-unknown'
                ? isDeal(entry) && !core.bodyReport(entry.record).known
                : filter === 'body-changed'
                  ? core.bodyReport(entry.record).known && core.bodyReport(entry.record).changed.length > 0
                  : filter === 'expensive'
                    ? ['yüksek fiyat', 'biraz yüksek'].includes(entry.result.status)
                    : filter === 'watch'
                      ? entry.record.watched
                      : filter === 'phone'
                        ? !!entry.record.sellerPhone
                        : filter === 'expert'
                          ? hasExpertise(entry.record)
                          : filter === 'no-expert'
                            ? !hasExpertise(entry.record)
                            : filter === 'warn'
                              ? hasWarning(entry)
                              : filter === 'stale'
                                ? (core.daysSince(entry.record.date) ?? 0) >= 30
                                : true
      );
    const gapOf = entry => (entry.record.condition === 'riskli' ? 1e6 : entry.result.center ? entry.result.gap : 2e6);
    // Kaporta puanı sıralamadan önce bir kez hesaplanır (karşılaştırma başına değil).
    const scores = sort === 'body' ? new Map(entries.map(entry => [entry, bodyScore(entry)])) : null;
    const scoreOf = entry => scores.get(entry);
    entries.sort((a, b) =>
      sort === 'price'
        ? a.record.price - b.record.price
        : sort === 'recent'
          ? String(b.record.date).localeCompare(String(a.record.date))
          : sort === 'age'
            ? (b.age ?? -1) - (a.age ?? -1)
            : sort === 'body'
              ? scoreOf(b) - scoreOf(a) || gapOf(a) - gapOf(b)
              : sort === 'deal'
                ? core.compareDeals(a.deal, b.deal) || gapOf(a) - gapOf(b)
                : gapOf(a) - gapOf(b)
    );
    const expertTotal = all.filter(entry => hasExpertise(entry.record)).length;
    $('market-count').textContent =
      `${entries.length}/${all.length} ilan gösteriliyor` + (expertTotal ? ` · eksper yorumu olan ${expertTotal}` : '');
    updateNextDealButton();
    updateNextMissingButton();
    // Fiyatı hesaplanamayan ilan çoksa (ör. karışık arama) nedeni ve çözümü tablonun üstünde yazar.
    const coverage = core.dataCoverage(all);
    $('market-coverage').textContent = coverage.hint;
    $('market-coverage').hidden = !coverage.hint;
    shownIds = entries.map(entry => entry.record.id);
    $('delete-shown').textContent = `Gösterilenleri sil (${entries.length})`;
    $('delete-shown').disabled = !entries.length;
    renderPages();
    brandManage?.render();
    updateUndoButton();
    renderMarketChart(entries);
    if (!entries.length) {
      const row = element('tr');
      // Kaporta süzgeçleri yalnızca ilan sayfası analiz edilmiş kayıtlarda sonuç verir; bunu açıkça söyle.
      const bodyHint = ['body-clean', 'body-changed'].includes(filter)
        ? ' Kaporta bilgisi yalnızca ilan sayfasını açıp “Bu sayfayı analiz et” dediğiniz ilanlarda bulunur.'
        : '';
      const td = cell(
        row,
        all.length
          ? `Filtreye uygun ilan yok.${bodyHint}`
          : 'Henüz ilan yok. Eklentiyle bir sahibinden arama sayfasını analiz edin.'
      );
      td.colSpan = 8;
      body.append(row);
      return;
    }
    // Takipteki (★) ilanlardan okunmamış fiyat düşüşü bildirimi olanlar satırda rozetle gösterilir.
    const watchDrops = globalThis.OtoAlerts?.watchDrops(state.alerts) || new Map();
    for (const entry of entries.slice(0, 500)) {
      const { record, result, change, age, advice } = entry;
      const row = element('tr', 'clickable');
      row.tabIndex = 0;
      row.setAttribute('role', 'button');
      row.setAttribute('aria-label', `${labelFor(record)} ilan detayını aç`);
      const nameCell = element('span');
      const nameText = `${record.watched ? '★ ' : ''}${record.sellerPhone ? '☎ ' : ''}${[labelFor(record), record.engine].filter(Boolean).join(' · ')}`;
      // İlan adı sahibinden'deki ilanı yeni sekmede açar; satırın geri kalanı analiz penceresini açar.
      const listingUrl = core.listingUrl(record);
      let name;
      if (listingUrl) {
        name = element('a', 'vehicle-name listing-link', `${nameText} ↗`);
        name.href = listingUrl;
        name.target = '_blank';
        name.rel = 'noopener noreferrer';
        name.title = 'sahibinden.com’da aç';
        name.addEventListener('click', event => event.stopPropagation());
      } else {
        name = element('span', 'vehicle-name', nameText);
      }
      nameCell.append(
        name,
        element(
          'span',
          'vehicle-meta',
          [record.year, `${record.km.toLocaleString('tr-TR')} km`, record.city].filter(Boolean).join(' · ')
        )
      );
      if (advice.flags.length) nameCell.append(flagBadges(advice.flags));
      const watchDrop = watchDrops.get(record.id);
      if (watchDrop) nameCell.append(watchDropBadge(watchDrop));
      // Numarası kullanıcı tarafından kaydedilmiş ilanlarda satırdan doğrudan WhatsApp açılır.
      const waLink = record.sellerPhone && listingTools.whatsappLink(record.sellerPhone, record);
      if (waLink) {
        const wa = element(
          'button',
          'button whatsapp-row',
          `WhatsApp · ${listingTools.formatPhone(record.sellerPhone)}`
        );
        wa.type = 'button';
        wa.addEventListener('click', event => {
          event.stopPropagation();
          openWhatsApp(record);
        });
        nameCell.append(wa);
      }
      cell(row, nameCell);
      const priceCell = element('span');
      priceCell.append(element('span', '', lira(record.price)));
      if (change)
        priceCell.append(
          element(
            'span',
            `trend ${change.amount < 0 ? 'down' : 'up'}`,
            `${change.amount < 0 ? '↓' : '↑'} ${lira(Math.abs(change.amount))}`
          )
        );
      cell(row, priceCell, 'money');
      cell(row, result.center ? `${lira(result.low)} – ${lira(result.high)}` : 'Veri yok');
      cell(row, result.center ? percent(result.gap) : '—', 'money');
      cell(row, age === null ? '—' : age === 0 ? 'bugün' : `${age} gün`);
      cell(row, bodyCell(record, isDeal(entry)));
      cell(row, expertCell(record));
      cell(row, priceStatusCell(entry));
      cell(row, dealCell(entry.deal));
      row.addEventListener('click', () => showDetail(record));
      row.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          showDetail(record);
        }
      });
      body.append(row);
    }
  }

  // Tek tıkla gerçek .xlsx: kalın başlıklar, sayı biçimli fiyatlar, filtre, tıklanabilir "İlana git".
  function exportMarket() {
    const table = listingTools.marketTable(state);
    if (!table.rows.length) {
      notice('Excel’e aktarılacak ilan yok. Önce eklentiyle bir sahibinden sayfası analiz edin.', true);
      return;
    }
    download(`oto-pusula-ilanlar-${core.localDate()}.xlsx`, globalThis.OtoXlsx.build(table), globalThis.OtoXlsx.MIME);
    notice(
      `${table.rows.length} ilan Excel dosyası olarak indirildi.${table.phones ? ` Dosyada ${table.phones} satıcı numarası var: kişisel veridir, paylaşmayın ve işiniz bitince silin.` : ''}`
    );
  }

  function renderStock() {
    const body = $('stock-body');
    body.replaceChildren();
    const query = core.key($('stock-search').value);
    const vehicles = state.stock.filter(vehicle =>
      core.key([labelFor(vehicle), vehicle.note].join(' ')).includes(query)
    );
    $('stock-count').textContent = `${vehicles.length} araç gösteriliyor`;
    if (!vehicles.length) {
      const row = element('tr');
      const td = cell(
        row,
        state.stock.length
          ? 'Aramanıza uygun araç yok.'
          : 'Henüz stok aracı yok. CSV yükleyin veya Araç ekle düğmesini kullanın.'
      );
      td.colSpan = 6;
      body.append(row);
      return;
    }
    for (const vehicle of vehicles) {
      const result = core.estimate(vehicle, state.comparables);
      const row = element('tr', 'clickable');
      row.tabIndex = 0;
      row.setAttribute('role', 'button');
      row.setAttribute('aria-label', `${labelFor(vehicle)} fiyat gerekçesini aç`);
      const name = element('span', 'vehicle-name', labelFor(vehicle));
      const meta = element('span', 'vehicle-meta', `${vehicle.year} · ${vehicle.km.toLocaleString('tr-TR')} km`);
      const nameCell = element('span');
      nameCell.append(name, meta);
      if (gradeBadges[vehicle.grade])
        nameCell.append(
          element('span', `badge ${gradeBadges[vehicle.grade][0]} grade-badge`, gradeBadges[vehicle.grade][1])
        );
      cell(row, nameCell);
      const days = core.daysSince(vehicle.date);
      cell(row, days === null ? 'Tarih yok' : `${days} gün`);
      cell(row, lira(vehicle.price), 'money');
      const rangeCell = cell(
        row,
        result.center
          ? `${lira(result.low)} – ${lira(result.high)}`
          : `Veri yok${result.hint ? ` · ${result.hint}` : ''}`
      );
      if (!result.center && result.reason) rangeCell.title = result.reason;
      cell(row, vehicle.cost === null ? '—' : lira(vehicle.price - vehicle.cost), 'money');
      cell(row, badge(result.status || 'veri yok'));
      row.addEventListener('click', () => showDetail(vehicle));
      row.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          showDetail(vehicle);
        }
      });
      body.append(row);
    }
  }

  // Seçili stok aracının seçenek listesini tazeler; silinmiş araç seçili kalmaz.
  let compareChoice = null; // null: otomatik (ilk stok aracı), '': kullanıcı tüm kayıtları istedi

  function fillCompareOptions() {
    const select = $('compare-vehicle');
    const current = compareChoice === null ? state.stock[0]?.id || '' : compareChoice;
    const empty = element('option', '', 'Seçilmedi (tüm kayıtlar)');
    empty.value = '';
    select.replaceChildren(
      empty,
      ...state.stock.map(vehicle => {
        const option = element('option', '', `${labelFor(vehicle)} · ${vehicle.year} · ${lira(vehicle.price)}`);
        option.value = vehicle.id;
        return option;
      })
    );
    // Seçili araç silindiyse kullanıcı "tüm kayıtlar" demedikçe kalan ilk araca geçilir.
    select.value = state.stock.some(vehicle => vehicle.id === current)
      ? current
      : compareChoice === ''
        ? ''
        : state.stock[0]?.id || '';
  }

  // Bağlantısı olan satır tıklanabilir: ilanı sahibinden'de yeni sekmede açar.
  function listingRow(url) {
    const row = element('tr', url ? 'clickable' : undefined);
    if (url) {
      row.tabIndex = 0;
      row.title = 'İlanı sahibinden.com’da aç';
      const open = () => openListingTab(url);
      row.addEventListener('click', open);
      row.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          open();
        }
      });
    }
    return row;
  }

  function setHead(titles) {
    $('comparable-head').replaceChildren(...titles.map(title => element('th', '', title)));
  }

  // Seçili aracın hesabında kullanılan ilanlar: aracın yılına/km'sine çevrilmiş fiyat ve aradaki fark.
  function renderVehicleComparison(vehicle) {
    const body = $('comparable-body');
    const summary = $('compare-summary');
    const result = core.estimate(vehicle, state.comparables);
    setHead(['Araç', 'Yıl / km', 'İlan fiyatı', 'Aracına göre düzeltilmiş', 'Senin fiyatınla fark', 'Son görülme']);
    summary.hidden = false;
    summary.replaceChildren();
    if (!result.center) {
      summary.append(
        element('strong', '', `${labelFor(vehicle)} · ${vehicle.year}`),
        element('span', '', result.reason)
      );
      $('comparable-count').textContent = '0 kayıt';
      const row = element('tr');
      cell(row, 'Bu araç için karşılaştırılabilir ilan yok.').colSpan = 6;
      body.append(row);
      return;
    }
    const used = result.comparables || [];
    summary.append(
      element('strong', '', `${labelFor(vehicle)} · ${vehicle.year} · ${vehicle.km.toLocaleString('tr-TR')} km`),
      element(
        'span',
        '',
        `${result.method === 'model' ? `${result.count} ilandan öğrenilen fiyat modeli` : `${used.length} benzer ilan`} · ${result.grade ? 'hedef (' + result.grade + ')' : 'piyasa ortası'} ${lira(result.center)} · senin fiyatın ${lira(vehicle.price)} (${percent(result.gap)})`
      ),
      element(
        'small',
        '',
        'Düzeltilmiş fiyat: ilanın, senin aracının yılına ve kilometresine çevrilmiş hâli. Fark = senin fiyatın − düzeltilmiş fiyat.'
      )
    );
    $('comparable-count').textContent = `${used.length} kayıt hesapta kullanıldı`;
    if (!used.length) {
      const row = element('tr');
      cell(
        row,
        'Bu araç benzer ilanlarla değil, öğrenilen fiyat modeliyle hesaplandı; ilan bazında karşılaştırma yok.'
      ).colSpan = 6;
      body.append(row);
      return;
    }
    for (const { item, adjustedPrice } of [...used].sort((a, b) => a.adjustedPrice - b.adjustedPrice)) {
      const url = core.listingUrl(item);
      const row = listingRow(url);
      const name = [labelFor(item), item.engine].filter(Boolean).join(' · ');
      if (url) {
        const link = element('a', 'vehicle-name listing-link', `${name} ↗`);
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.addEventListener('click', event => event.stopPropagation());
        cell(row, link);
      } else {
        cell(row, name);
      }
      cell(row, `${item.year} · ${item.km.toLocaleString('tr-TR')} km${item.city ? ` · ${item.city}` : ''}`);
      cell(row, lira(item.price), 'money');
      cell(row, lira(adjustedPrice), 'money');
      const diff = vehicle.price - adjustedPrice;
      const diffText =
        diff === 0
          ? 'aynı'
          : `${diff > 0 ? '+' : '−'}${lira(Math.abs(diff))} (${percent(diff / adjustedPrice)}) · ${diff > 0 ? 'seninki pahalı' : 'seninki ucuz'}`;
      cell(row, element('span', `trend ${diff > 0 ? 'up' : 'down'}`, diffText), 'money');
      cell(row, item.date || 'Tarih yok');
      body.append(row);
    }
  }

  // Seçili araçla farklı marka/modeldeki okunmuş ilanlar listede çıkmaz; nedenini söyler ve geçiş sunar.
  function otherModelNote(vehicle) {
    const sameModel = item =>
      core.brandKey(item.brand) === core.brandKey(vehicle.brand) && core.key(item.model) === core.key(vehicle.model);
    const counts = new Map();
    for (const item of state.comparables) {
      if (sameModel(item)) continue;
      const name = [item.brand, item.model].filter(Boolean).join(' ') || 'Modeli okunamayan';
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    if (!counts.size) return null;
    const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
    const top = [...counts].sort((a, b) => b[1] - a[1]);
    const names =
      top
        .slice(0, 2)
        .map(([name, n]) => `${name}: ${n}`)
        .join(', ') + (top.length > 2 ? ` ve ${top.length - 2} model daha` : '');
    const note = element('div', 'compare-note');
    note.append(
      element(
        'span',
        '',
        `Okuduğun ${total} ilan (${names}) farklı model olduğu için ${[vehicle.brand, vehicle.model].join(' ')} ile karşılaştırılmıyor.`
      )
    );
    const all = element('button', 'button button-secondary', 'Tüm kayıtları göster');
    all.type = 'button';
    all.addEventListener('click', () => {
      compareChoice = '';
      renderComparables();
    });
    const market = element('button', 'button button-secondary', 'Piyasa ilanlarına git');
    market.type = 'button';
    market.addEventListener('click', () => showView('market'));
    note.append(all, market);
    return note;
  }

  function renderComparables() {
    const body = $('comparable-body');
    body.replaceChildren();
    fillCompareOptions();
    const selected = state.stock.find(vehicle => vehicle.id === $('compare-vehicle').value);
    if (selected) {
      renderVehicleComparison(selected);
      const note = otherModelNote(selected);
      if (note) $('compare-summary').append(note);
      return;
    }
    $('compare-summary').hidden = true;
    setHead(['Araç', 'Yıl / km', 'Fiyat', 'Son görülme', 'Kaynak']);
    const query = core.key($('comparable-search').value);
    const records = state.comparables.filter(item =>
      core.key([labelFor(item), item.engine, item.city].join(' ')).includes(query)
    );
    $('comparable-count').textContent = `${records.length} kayıt gösteriliyor`;
    if (!records.length) {
      const row = element('tr');
      const td = cell(row, 'Henüz karşılaştırma kaydı yok. Eklentiyle ilan okuyun veya CSV yükleyin.');
      td.colSpan = 5;
      body.append(row);
      return;
    }
    for (const item of records.slice(0, 1000)) {
      const url = item.source === 'sahibinden' ? core.listingUrl(item) : '';
      const row = listingRow(url);
      const name = [labelFor(item), item.engine].filter(Boolean).join(' · ');
      if (url) {
        const link = element('a', 'vehicle-name listing-link', `${name} ↗`);
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.addEventListener('click', event => event.stopPropagation());
        cell(row, link);
      } else {
        cell(row, name);
      }
      cell(row, `${item.year} · ${item.km.toLocaleString('tr-TR')} km${item.city ? ` · ${item.city}` : ''}`);
      cell(row, lira(item.price), 'money');
      cell(row, item.date || 'Tarih yok');
      cell(row, item.source === 'sahibinden' ? 'İlan' : 'CSV');
      body.append(row);
    }
  }

  function render() {
    renderOverview();
    renderMarket();
    renderStock();
    renderComparables();
    renderAlerts();
    showView(activeView);
  }

  // Kayıtlı aramalar ve bildirimler (alerts-ui.js); bir hata olursa panelin geri kalanı etkilenmez.
  let alertsView = null;
  function renderAlerts() {
    try {
      alertsView?.render();
    } catch {
      /* bildirim görünümü çizilemedi */
    }
  }

  // Stok aracı için isteğe bağlı kondisyon seçimi; seçilmezse hesap ortalama kondisyona göredir.
  const gradeBadges = { iyi: ['good', 'çok iyi kondisyon'], kotu: ['warn', 'bakım isteyen'] };

  function gradeControl(vehicle) {
    const box = element('div', 'grade-control');
    box.append(element('span', 'grade-label', 'Kondisyon:'));
    for (const [value, text] of [
      ['', 'Ortalama'],
      ['iyi', 'Çok iyi'],
      ['kotu', 'Bakım ister']
    ]) {
      const option = element('button', `grade-option${(vehicle.grade || '') === value ? ' active' : ''}`, text);
      option.type = 'button';
      option.addEventListener('click', () => setGrade(vehicle.id, value));
      box.append(option);
    }
    box.append(
      element(
        'small',
        'grade-help',
        'Seçmezseniz ortalama kondisyona göre hesaplanır. “Çok iyi” hedefi benzer ilanların en pahalı dilimine, “Bakım ister” en ucuz dilimine taşır.'
      )
    );
    return box;
  }

  function setGrade(id, grade) {
    const stock = state.stock.map(vehicle => {
      if (vehicle.id !== id) return vehicle;
      const { grade: previous, ...rest } = vehicle;
      return grade ? { ...rest, grade } : rest;
    });
    if (save({ ...state, stock })) showDetail(stock.find(vehicle => vehicle.id === id));
  }

  // "↓ Fiyat düştü ₺1.250.000 → ₺1.190.000"; tıklanınca Bildirimler'de takipteki indirimler açılır.
  function watchDropBadge(item) {
    const text = item.from ? `↓ Fiyat düştü ${lira(item.from)} → ${lira(item.price)}` : '↓ Fiyat düştü';
    const badge = element('button', 'badge warn watch-drop', text);
    badge.type = 'button';
    badge.title = 'Takipteki ilanın fiyatı düştü. Bildirimlerde gör.';
    badge.addEventListener('click', event => {
      event.stopPropagation();
      const filter = $('alerts-filter');
      if (filter) filter.value = 'watch';
      showView('alerts');
      alertsView?.render();
    });
    return badge;
  }

  function showDetail(vehicle) {
    selectedVehicle = vehicle;
    const result = core.estimate(vehicle, state.comparables);
    const isListing = vehicle.type === 'comparable';
    $('detail-title').textContent = [labelFor(vehicle), vehicle.engine].filter(Boolean).join(' · ');
    $('edit-stock').hidden = isListing;
    $('compare-stock').hidden = isListing;
    $('remove-stock').textContent = isListing ? 'Listeden çıkar' : 'Stoktan çıkar';
    $('open-listing').hidden = !(isListing && core.listingUrl(vehicle));
    $('watch-listing').hidden = !isListing;
    $('expert-report').hidden = !(isListing && globalThis.OtoReport);
    $('listing-report').hidden = !(isListing && globalThis.OtoReport);
    $('whatsapp-listing').hidden = !(isListing && vehicle.sellerPhone);
    $('forget-phone').hidden = !(isListing && vehicle.sellerPhone);
    $('watch-listing').textContent = vehicle.watched ? '★ Takipten çıkar' : '☆ Takibe al';
    const content = $('detail-content');
    content.replaceChildren();
    const summary = element('div', 'detail-summary');
    for (const [label, value] of [
      ['İlan fiyatı', lira(vehicle.price)],
      [
        result.grade ? `Hedef aralık (${result.grade})` : 'Tahmini aralık',
        result.center ? `${lira(result.low)} – ${lira(result.high)}` : 'Veri yok'
      ],
      isListing
        ? ['Piyasaya göre', result.center ? percent(result.gap) : '—']
        : ['Brüt fark', vehicle.cost === null ? 'Maliyet yok' : lira(vehicle.price - vehicle.cost)]
    ]) {
      const box = element('div');
      box.append(element('span', '', label), element('strong', '', value));
      summary.append(box);
    }
    content.append(summary);
    if (!isListing) content.append(gradeControl(vehicle));
    // Kaporta, fiyat değerlendirmesinden ayrı: satıcının boya/değişen şeması, 100 üzerinden.
    if (isListing) {
      const body = core.bodyReport(vehicle);
      content.append(element('h3', '', 'Kaporta durumu (satıcı beyanı)'));
      if (body.known) {
        const head = element('p', 'detail-text');
        head.append(
          element('span', `badge ${bodyKinds[body.level]}`, body.label),
          document.createTextNode(` Kaporta puanı ${body.score}/100. Fiyat durumu bundan ayrı hesaplanır.`)
        );
        content.append(head);
        const parts = element('ul', 'detail-list');
        for (const [title, list] of [
          ['Değişen', body.changed],
          ['Boyalı', body.painted],
          ['Lokal boyalı', body.local]
        ]) {
          if (list.length) parts.append(element('li', '', `${title}: ${list.join(', ')}`));
        }
        if (!body.total) parts.append(element('li', '', 'Satıcı bütün parçaları orijinal işaretlemiş.'));
        content.append(parts);
        content.append(
          element(
            'p',
            'detail-text',
            'Bu bilgi satıcının ilandaki şemasından okunmuştur; ekspertiz raporu değildir. Almadan önce ekspertiz ve tramer kaydını doğrulayın.'
          )
        );
      } else {
        content.append(
          element(
            'p',
            'detail-text',
            'Bu ilanın boya/değişen şeması henüz okunmadı. İlanı sahibinden’de açıp eklentide “Bu sayfayı analiz et”e basın; parça bilgisi bu kayda eklenir.'
          )
        );
      }
    }
    if (isListing) {
      content.append(element('h3', '', 'Eksper yorumu'));
      const verdict = globalThis.OtoExpertise?.verdict(vehicle);
      const head = element('p', 'detail-text');
      head.append(expertCell(vehicle));
      content.append(head);
      if (verdict?.has) {
        const reasons = (vehicle.expertise?.reasons || []).filter(Boolean);
        const list = element('ul', 'detail-list');
        if (verdict.note) list.append(element('li', '', `Rapor fotoğrafı: ${verdict.note}`));
        reasons.forEach(reason => list.append(element('li', '', reason)));
        if (list.children.length) content.append(list);
        content.append(
          element(
            'p',
            'detail-text',
            'Yorum satıcının ilanından ve/veya yüklediğiniz rapor fotoğrafından çıkarıldı; ekspertiz yerine geçmez. Bu ilan için bir kez çıkar, kaydedilir; sohbet, karşılaştırma ve Excel aynı yorumu kullanır.'
          )
        );
      }
    }
    const deal = isListing ? core.dealScore(vehicle, result) : null;
    if (isListing) {
      content.append(element('h3', '', 'Fırsat puanı'));
      content.append(
        element(
          'p',
          'detail-text',
          deal
            ? `${deal.score}/100${deal.label ? ` · ${deal.label}` : ''}. ${dealTitle(deal)}. Satıcı tipi: ${vehicle.sellerType || 'bilinmiyor'}. Fiyat 60, kaporta 25, satıcı tipi ve beyan tutarlılığı 15 puan; bu puan yalnızca fırsatları sıralamak içindir, ekspertiz yerine geçmez.`
            : 'Bu ilana fırsat puanı verilmedi: ağır hasar beyanı, tavanı değişen kaporta veya yeterli veriyle hesaplanamayan fiyat.'
        )
      );
    }
    const pace = core.modelPace(vehicle, state.comparables);
    const advice = core.advise(vehicle, result, new Date(), pace);
    if (isListing && advice.flags.length) {
      content.append(element('h3', '', 'Dikkat edilmesi gerekenler'));
      const flagList = element('ul', 'detail-list flag-list');
      advice.flags.forEach(flag => {
        const li = element('li');
        li.append(
          element('span', `badge ${flagKinds[flag.level]}`, flag.label),
          document.createTextNode(` ${flag.text}`)
        );
        flagList.append(li);
      });
      content.append(flagList);
    }
    if (isListing && advice.offer && globalThis.OtoNegotiation)
      content.append(globalThis.OtoNegotiation.render(document, advice.offer));
    // Galeri için alım-satım kâr hesabı (flip.js); girilen değerler ilan başına bu cihazda kalır.
    if (isListing && globalThis.OtoFlip)
      content.append(
        globalThis.OtoFlip.render(document, {
          id: vehicle.id,
          buy: advice.offer?.target || vehicle.price,
          market: result?.center || null,
          pace
        })
      );
    // Kredi hesaplayıcı (loan.js), kâr hesabının hemen altında; faiz, vade ve gelir son girdilerle bu cihazda hatırlanır.
    if (isListing && globalThis.OtoLoan)
      content.append(
        globalThis.OtoLoan.render(document, { price: vehicle.price, target: advice.offer?.target || null })
      );
    // Galeri ilanıysa aynı satıcının kayıttaki diğer ilanları ve fiyat eğilimi (seller.js).
    if (isListing && globalThis.OtoSeller) {
      const sellerCard = globalThis.OtoSeller.render(
        document,
        globalThis.OtoSeller.profile(vehicle, evaluateListings()),
        { select: showDetail, currentId: vehicle.id }
      );
      if (sellerCard) content.append(sellerCard);
    }
    content.append(element('h3', '', 'Fiyat nasıl hesaplandı?'));
    content.append(element('p', 'detail-text', result.reason));
    core.paceLines(pace, vehicle).forEach(line => content.append(element('p', 'detail-text', line)));
    if (Number.isFinite(result.position)) {
      const rank =
        result.position === 0
          ? `Yıl/km farkı düzeltildiğinde bu ilan, karşılaştırılan ${result.count} ilanın en ucuzu.`
          : result.position === 1
            ? `Yıl/km farkı düzeltildiğinde bu ilan, karşılaştırılan ${result.count} ilanın en pahalısı.`
            : `Yıl/km farkı düzeltildiğinde karşılaştırılan ${result.count} ilanın %${Math.round(result.position * 100)}'i bu ilandan ucuz.`;
      content.append(element('p', 'detail-text', rank));
    }
    if (result.center) {
      content.append(
        element(
          'p',
          'detail-text',
          `Merkez tahmin: ${lira(result.center)} · Durum: ${result.status} · Veri güveni: ${result.confidence}. ${result.excluded ? `${result.excluded} uç kayıt dışarıda bırakıldı.` : ''}`
        )
      );
      if (result.comparables.length) content.append(element('h3', '', 'Hesapta kullanılan yakın kayıtlar'));
      const list = element('ul', 'detail-list');
      result.comparables.slice(0, 8).forEach(({ item, adjustedPrice }) => {
        const diff = vehicle.price - adjustedPrice;
        list.append(
          element(
            'li',
            '',
            `${labelFor(item)} · ${item.year} · ${item.km.toLocaleString('tr-TR')} km · kayıt ${lira(item.price)} → düzeltilmiş ${lira(adjustedPrice)} · fark ${diff >= 0 ? '+' : '−'}${lira(Math.abs(diff))}${item.date ? ` · ${item.date}` : ''}`
          )
        );
      });
      if (result.comparables.length) content.append(list);
    }
    if (isListing) {
      const facts = [
        vehicle.title && `Başlık: ${vehicle.title}`,
        vehicle.city && `Şehir: ${vehicle.city}`,
        vehicle.sellerPhone && `Satıcı: ${listingTools.formatPhone(vehicle.sellerPhone)}`,
        vehicle.firstSeen && `İlk görülme: ${vehicle.firstSeen} (${core.daysSince(vehicle.firstSeen)} gün)`,
        vehicle.date && `Son görülme: ${vehicle.date}`
      ];
      content.append(element('p', 'detail-text', facts.filter(Boolean).join(' · ')));
      // Fiyat geçmişi zaman çizgisi ve "X haftadır satılmıyor" ipucu (price-timeline.js, yalnızca kayıtlı veri).
      const timeline = globalThis.OtoTimeline?.summarize(vehicle, {
        pace: core.modelPace(vehicle, state.comparables)
      });
      if (globalThis.OtoTimeline?.worth(timeline)) {
        content.append(element('h3', '', 'Fiyat geçmişi'));
        content.append(globalThis.OtoTimeline.block(document, timeline, { market: result?.center }));
      } else if (vehicle.priceHistory?.length > 1) {
        content.append(element('h3', '', 'Fiyat geçmişi'));
        const historyChart = charts.priceHistoryChart(vehicle.priceHistory);
        if (historyChart) content.append(historyChart);
      }
      if (vehicle.priceHistory?.length > 1) {
        const history = element('ul', 'detail-list');
        vehicle.priceHistory.forEach(point =>
          history.append(element('li', '', `${point.date} · ${lira(point.price)}`))
        );
        content.append(history);
      }
      if (vehicle.condition)
        content.append(
          element(
            'p',
            'detail-text',
            `Satıcı beyanı: ${conditionLabels[vehicle.condition]} — “${vehicle.conditionNote}”. Bu ifade ilan metninden okunmuştur, ekspertiz doğrulaması değildir.`
          )
        );
    }
    if (vehicle.note) content.append(element('p', 'detail-text', `Stok notu: ${vehicle.note}`));
    content.append(
      element(
        'p',
        'detail-text',
        'Bu aralık araç kondisyonunu, ekspertizi, piyasa likiditesini ve pazarlık payını doğrulamaz. Karar desteği olarak kullanın.'
      )
    );
    if (!$('detail-dialog').open) $('detail-dialog').showModal();
  }

  function download(name, text, mime) {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Yedek indirme ve geri yükleme pencereleri (backup-ui.js).
  let backupUI = null;
  try {
    backupUI = globalThis.OtoBackupUI?.mount({
      state: () => state,
      save,
      notice,
      download,
      element,
      localDate: () => core.localDate()
    });
  } catch {
    /* yedek penceresi açılamazsa panelin geri kalanı etkilenmez */
  }
  const exportBackup = () => backupUI?.openExport();

  // Cihazdaki depolama göstergesi ve temizlik (storage-ui.js); depo %70'i geçerse açılışta bir kez uyarır.
  try {
    storageUI = globalThis.OtoStorageUI?.mount({ save, notice, element, backupUI, showView });
  } catch {
    /* depolama bölümü açılamazsa panelin geri kalanı etkilenmez */
  }

  document
    .querySelectorAll('.nav-button')
    .forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
  $('stock-search').addEventListener('input', renderStock);
  $('comparable-search').addEventListener('input', renderComparables);
  $('compare-vehicle').addEventListener('change', () => {
    compareChoice = $('compare-vehicle').value;
    renderComparables();
  });
  $('compare-stock').addEventListener('click', () => {
    if (!selectedVehicle || selectedVehicle.type !== 'stock') return;
    fillCompareOptions();
    compareChoice = selectedVehicle.id;
    $('detail-dialog').close();
    renderComparables();
    showView('comparables');
  });
  $('import-open').addEventListener('click', () => $('import-dialog').showModal());
  $('import-comparables').addEventListener('click', () => {
    $('import-type').value = 'comparable';
    $('import-dialog').showModal();
  });
  $('import-submit').addEventListener('click', async () => {
    const file = $('import-file').files[0];
    if (!file) {
      notice('Önce bir CSV dosyası seçin.', true);
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      notice('CSV dosyası 4 MB sınırını aşıyor.', true);
      return;
    }
    const type = $('import-type').value;
    try {
      const { records, errors } = core.importCsv(await file.text(), type);
      if (!records.length) {
        notice(`Hiçbir geçerli satır bulunamadı. ${errors.slice(0, 2).join(' ')}`, true);
        return;
      }
      const field = type === 'stock' ? 'stock' : 'comparables';
      const merged = core.merge(state[field], records);
      if (merged.length > core.MAX_ROWS) throw new Error(`Toplam kayıt sınırı ${core.MAX_ROWS}. Önce yedek indirin.`);
      if (save({ ...state, [field]: merged, sample: false })) {
        $('import-dialog').close();
        $('import-file').value = '';
        notice(
          `${records.length} kayıt işlendi. ${errors.length ? `${errors.length} satır atlandı: ${errors.slice(0, 2).join(' ')}` : 'Hatalı satır yok.'}`
        );
        showView(type === 'stock' ? 'stock' : 'comparables');
      }
    } catch (error) {
      notice(`CSV okunamadı: ${error.message}`, true);
    }
  });
  // Araç formunda yazdıkça öneri ve yazım düzeltme; öneriler kullanıcının kayıtlarından ve gömülü listeden gelir.
  const suggester = globalThis.OtoSuggest?.attach($('add-form'), () => [...state.stock, ...state.comparables]);
  $('add-stock').addEventListener('click', () => {
    editingId = null;
    $('add-title').textContent = 'Stok aracı ekle';
    $('add-form').reset();
    $('add-dialog').showModal();
  });
  $('add-close').addEventListener('click', () => $('add-dialog').close());
  $('add-cancel').addEventListener('click', () => $('add-dialog').close());
  $('add-form').addEventListener('submit', event => {
    event.preventDefault();
    try {
      suggester?.canonicalize();
      const input = Object.fromEntries(new FormData(event.currentTarget));
      input.id = editingId ? editingId.replace(/^stock-/, '') : `manuel-${Date.now()}`;
      const previous = editingId ? state.stock.find(vehicle => vehicle.id === editingId) : null;
      const item = core.normalizeRecord(
        previous ? { body: previous.body, grade: previous.grade, ...input } : input,
        'stock',
        state.stock.length + 2
      );
      if (!editingId && state.stock.length >= core.MAX_ROWS) throw new Error(`Stok sınırı ${core.MAX_ROWS} araç.`);
      const updated = editingId
        ? state.stock.map(vehicle => (vehicle.id === editingId ? item : vehicle))
        : [...state.stock, item];
      if (save({ ...state, stock: updated, sample: false })) {
        $('add-dialog').close();
        event.currentTarget.reset();
        notice(editingId ? 'Stok aracı güncellendi.' : 'Araç stoğa eklendi.');
        editingId = null;
      }
    } catch (error) {
      notice(`Araç kaydedilemedi: ${error.message}`, true);
    }
  });
  // Ekspertiz raporu ilana girmeden de açılır; rapor yalnızca kayıtlı bilgilerden hazırlanır.
  $('expert-report').addEventListener('click', () => {
    if (!selectedVehicle || !globalThis.OtoReport) return;
    const url = `report.html${globalThis.OtoReport.encodeHash(selectedVehicle.id)}`;
    if (globalThis.chrome?.tabs?.create) chrome.tabs.create({ url: chrome.runtime.getURL(url) });
    else window.open(url, '_blank', 'noopener');
  });
  // Tek sayfalık ilan raporu (yazdır / PDF); ekspertiz raporuyla aynı adres biçimini kullanır.
  $('listing-report').addEventListener('click', () => {
    if (!selectedVehicle || !globalThis.OtoReport) return;
    const url = `listing-report.html${globalThis.OtoReport.encodeHash(selectedVehicle.id)}`;
    if (globalThis.chrome?.tabs?.create) chrome.tabs.create({ url: chrome.runtime.getURL(url) });
    else window.open(url, '_blank', 'noopener');
  });
  $('detail-close').addEventListener('click', () => $('detail-dialog').close());
  $('detail-done').addEventListener('click', () => $('detail-dialog').close());
  $('edit-stock').addEventListener('click', () => {
    if (!selectedVehicle) return;
    editingId = selectedVehicle.id;
    $('add-title').textContent = 'Stok aracını düzenle';
    const form = $('add-form');
    form.reset();
    for (const name of [
      'brand',
      'model',
      'body',
      'trim',
      'engine',
      'year',
      'km',
      'price',
      'cost',
      'fuel',
      'transmission',
      'date',
      'note'
    ]) {
      form.elements.namedItem(name).value = selectedVehicle[name] ?? '';
    }
    $('detail-dialog').close();
    $('add-dialog').showModal();
    suggester?.refresh();
  });
  $('remove-stock').addEventListener('click', () => {
    if (!selectedVehicle) return;
    const isListing = selectedVehicle.type === 'comparable';
    const where = isListing ? 'listeden' : 'stoktan';
    if (!confirm(`${labelFor(selectedVehicle)} ${where} çıkarılsın mı? Bu işlem yalnızca bu cihazdaki kaydı siler.`))
      return;
    const id = selectedVehicle.id;
    const next = isListing
      ? core.removeListings(state, [id], { includeWatched: true }).state
      : { ...state, stock: state.stock.filter(vehicle => vehicle.id !== id), sample: false };
    if (save(next)) {
      $('detail-dialog').close();
      selectedVehicle = null;
      notice(
        isListing
          ? 'İlan listeden çıkarıldı. Aynı sayfayı tekrar analiz ederseniz yeniden eklenir.'
          : 'Araç stoktan çıkarıldı.'
      );
    }
  });
  $('open-listing').addEventListener('click', () => {
    const url = selectedVehicle && core.listingUrl(selectedVehicle);
    if (url) openListingTab(url);
  });
  $('go-market').addEventListener('click', () => showView('market'));
  // Tek tuşla: piyasanın altındaki (ağır hasarsız) ilanlar, ucuzdan pahalıya.
  // Kaportası okunmamış fırsatlar: kullanıcı her basışta en ucuz olanı yeni sekmede açar. Sayfa hızı
  // kullanıcıda kalır (eklenti kendisi gezinmez); açılışlar ortak sınırdan geçer (openListingTab).
  const openedForBody = new Set();

  function pendingBodyDeals() {
    return evaluateListings()
      .filter(entry => isDeal(entry) && !core.bodyReport(entry.record).known && core.listingUrl(entry.record))
      .sort((a, b) => a.result.gap - b.result.gap);
  }

  function updateNextDealButton() {
    const pending = pendingBodyDeals();
    const left = pending.filter(entry => !openedForBody.has(entry.record.id)).length;
    const button = $('open-next-deal');
    button.hidden = !pending.length;
    button.disabled = !left;
    button.textContent = left ? `Kaportası okunmamış fırsatı aç (${left})` : 'Açılmamış fırsat kalmadı';
    button.title =
      'Her basışta kaportası henüz okunmamış en ucuz fırsatı yeni sekmede açar. Açılan ilanda eklenti simgesine basıp “Bu sayfayı analiz et” deyin.';
  }

  function openNextDeal() {
    const next = pendingBodyDeals().find(entry => !openedForBody.has(entry.record.id));
    if (!next) return;
    if (!openListingTab(core.listingUrl(next.record))) return;
    openedForBody.add(next.record.id);
    notice(
      `${labelFor(next.record)} (${lira(next.record.price)}) yeni sekmede açıldı. Orada eklenti simgesine basıp “Bu sayfayı analiz et” deyin; kaporta puanı buraya eklenir.`
    );
    updateNextDealButton();
  }

  // Eksik bilgili ilanlar: yakıt, vites, kasa, motor gücü gibi alanlar arama listesinde yoktur, yalnızca ilan sayfası
  // analiz edilince dolar. Fırsatlar önce gelir; kullanıcı her basışta bir ilanı açar, sayfa hızı onda kalır.
  const openedForDetail = new Set();

  function pendingDetailListings() {
    return evaluateListings()
      .filter(entry => !entry.record.detailRead && core.listingUrl(entry.record))
      .sort((a, b) => core.compareDeals(a.deal, b.deal) || a.result.gap - b.result.gap);
  }

  function updateNextMissingButton() {
    const pending = pendingDetailListings();
    const left = pending.filter(entry => !openedForDetail.has(entry.record.id)).length;
    const button = $('open-next-missing');
    button.hidden = !pending.length;
    button.disabled = !left;
    button.textContent = left ? `Eksik bilgili ilanı aç (${left})` : 'Açılmamış eksik bilgili ilan kalmadı';
    button.title =
      'Yakıt, vites, kasa, motor gücü ve çekiş arama listesinde yazmaz. Her basışta bilgisi eksik bir ilanı (fırsatlar önce) yeni sekmede açar; orada eklenti simgesine basıp “Bu sayfayı analiz et” deyin.';
  }

  function openNextMissing() {
    const next = pendingDetailListings().find(entry => !openedForDetail.has(entry.record.id));
    if (!next) return;
    if (!openListingTab(core.listingUrl(next.record))) return;
    openedForDetail.add(next.record.id);
    notice(
      `${labelFor(next.record)} (${lira(next.record.price)}) yeni sekmede açıldı. Orada eklenti simgesine basıp “Bu sayfayı analiz et” deyin; yakıt, vites, kasa ve motor gücü Excel'e dolar.`
    );
    updateNextMissingButton();
  }

  function showDeals() {
    $('market-filter').value = 'deal';
    $('market-sort').value = 'deal';
    $('market-search').value = '';
    renderMarket();
    showView('market');
  }
  $('go-deals').addEventListener('click', showDeals);
  // Numarasını kaydettiğin ilanlar alt alta, her birinde WhatsApp düğmesiyle.
  $('go-phones').addEventListener('click', () => {
    $('market-filter').value = 'phone';
    $('market-sort').value = 'recent';
    $('market-search').value = '';
    renderMarket();
    showView('market');
  });
  $('delete-shown').addEventListener('click', () => {
    if (!shownIds.length) return;
    const everything = shownIds.length === listings().length;
    if (
      !confirm(
        everything
          ? `Tüm piyasa ilanları (${shownIds.length}) silinsin mi? Stok araçların etkilenmez.`
          : `Şu an gösterilen ${shownIds.length} ilan silinsin mi?`
      )
    )
      return;
    const result = core.removeListings(state, shownIds, { includeWatched: askIncludeWatched(shownIds) });
    applyRemoval(result, 'Silme tamamlandı');
  });
  $('deal-shortcut').addEventListener('click', showDeals);
  $('open-next-deal').addEventListener('click', openNextDeal);
  $('open-next-missing').addEventListener('click', openNextMissing);
  $('notice').addEventListener('click', () => {
    clearTimeout(noticeTimer);
    $('notice').hidden = true;
  });
  $('whatsapp-listing').addEventListener('click', () => {
    if (selectedVehicle) openWhatsApp(selectedVehicle);
  });
  $('forget-phone').addEventListener('click', () => {
    if (!selectedVehicle?.sellerPhone) return;
    const id = selectedVehicle.id;
    const next = listingTools.clearPhones(state, id);
    if (save(next)) {
      showDetail(next.comparables.find(item => item.id === id));
      notice('Satıcı numarası silindi.');
    }
  });
  $('clear-phones').addEventListener('click', () => {
    const count = state.comparables.filter(item => item.sellerPhone).length;
    if (!count) {
      notice('Kayıtlı satıcı numarası yok.');
      return;
    }
    if (!confirm(`${count} kayıtlı satıcı numarası silinecek. İlanlar ve takip listesi korunur. Devam edilsin mi?`))
      return;
    if (save(listingTools.clearPhones(state))) notice(`${count} satıcı numarası silindi.`);
  });
  // Takip listesi yalnızca bu cihazda tutulur; ilan tekrar okununca işaret korunur.
  $('watch-listing').addEventListener('click', () => {
    if (!selectedVehicle || selectedVehicle.type !== 'comparable') return;
    const id = selectedVehicle.id;
    const comparables = state.comparables.map(item => {
      if (item.id !== id) return item;
      const { watched, ...rest } = item;
      return watched ? rest : { ...rest, watched: true };
    });
    if (save({ ...state, comparables })) showDetail(comparables.find(item => item.id === id));
  });
  $('market-search').addEventListener('input', renderMarket);
  $('market-filter').addEventListener('change', renderMarket);
  $('market-sort').addEventListener('change', renderMarket);
  $('export-market').addEventListener('click', exportMarket);
  $('export-top').addEventListener('click', exportMarket);
  $('import-close').addEventListener('click', () => $('import-dialog').close());
  $('import-cancel').addEventListener('click', () => $('import-dialog').close());
  // Popup yeni ilan kaydettiğinde açık panel kendini günceller.
  store.subscribe(() => {
    state = store.load();
    render();
  });
  store.onWriteError(error =>
    notice(
      globalThis.OtoStorageHealth?.writeErrorText(error) ||
        'Değişiklik tarayıcı deposuna yazılamadı. Diskte yer açın ve yedek indirin.',
      true
    )
  );
  $('print-report').addEventListener('click', () => {
    if (selectedVehicle) window.print();
  });
  $('backup').addEventListener('click', exportBackup);
  $('export-json-method').addEventListener('click', exportBackup);
  $('download-template').addEventListener('click', () => showView('method'));
  $('stock-template').addEventListener('click', () =>
    download(
      'stok-sablonu.csv',
      'stok_no;marka;model;paket;motor;yıl;km;fiyat;alış_fiyatı;yakıt;vites;stok_giriş_tarihi;not\n',
      'text/csv;charset=utf-8'
    )
  );
  $('comparable-template').addEventListener('click', () =>
    download(
      'fiyat-sablonu.csv',
      'id;marka;model;paket;motor;yıl;km;fiyat;yakıt;vites;gözlem_tarihi\n',
      'text/csv;charset=utf-8'
    )
  );
  $('restore-backup').addEventListener('click', () => backupUI?.openRestore());
  $('clear-data').addEventListener('click', () => {
    if (!confirm('Bu cihazdaki stok ve karşılaştırma kayıtları silinecek. Önce yedek indirdiniz mi?')) return;
    try {
      // Kayıtlı aramalar ve bildirim ayarları kalır; ilanları silinen bildirimler gider.
      const kept = {
        contacts: state.contacts,
        phoneSaves: state.phoneSaves,
        analyses: state.analyses,
        searches: state.searches,
        alertPrefs: state.alertPrefs
      };
      state = { ...store.empty(), ...kept };
      store.save(state);
      render();
      notice('Yerel veriler temizlendi.');
    } catch {
      notice('Yerel veriler temizlenemedi.', true);
    }
  });

  // Açık/koyu tema düğmesi. Seçim bu cihazda hatırlanır (theme-mode.js sayfa açılırken uygular);
  // hiç seçilmemişse bilgisayarın açık/koyu ayarı izlenir.
  const THEME_KEY = 'otoPusula_theme';
  function activeTheme() {
    const chosen = document.documentElement?.dataset?.theme;
    if (chosen === 'light' || chosen === 'dark') return chosen;
    return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function paintThemeButton() {
    const dark = activeTheme() === 'dark';
    const button = $('theme-toggle');
    button.dataset.mode = dark ? 'dark' : 'light';
    const label = dark ? 'Açık temaya geç' : 'Koyu temaya geç';
    button.title = label;
    button.setAttribute('aria-label', label);
  }
  $('theme-toggle').addEventListener('click', () => {
    const next = activeTheme() === 'dark' ? 'light' : 'dark';
    if (document.documentElement?.dataset) document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* seçim bu oturumla sınırlı kalır */
    }
    paintThemeButton();
    // Grafik renkleri temadan okunduğu için yeniden çizilir.
    render();
  });
  // Bilgisayarın ayarı değişirse (seçim yapılmamışsa) düğme güncellenir.
  globalThis.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    paintThemeButton();
    render();
  });
  paintThemeButton();

  // Kenar çubuğundaki sürüm etiketi elle yazılmaz, eklenti dosyasından okunur.
  try {
    const version = globalThis.chrome?.runtime?.getManifest?.().version;
    if (version) document.getElementById('app-version').textContent = `v${version}`;
  } catch {
    /* panel eklenti dışında açıldıysa etiket boş kalır */
  }

  $('brand-undo').addEventListener('click', undoRemoval);

  // Seçilen ilanları yapay zekayla karşılaştırma (compare-ui.js); dosya yoksa panel aynen çalışır.
  try {
    globalThis.OtoCompareUI?.mount({ evaluate: evaluateListings, shown: () => shownIds, labelFor, element });
  } catch {
    /* karşılaştırma açılamazsa panelin geri kalanı etkilenmez */
  }

  try {
    alertsView = globalThis.OtoAlertsUI?.mount({
      state: () => state,
      save,
      evaluate: evaluateListings,
      openUrl: openListingTab,
      element,
      labelFor,
      notice,
      showView
    });
  } catch {
    alertsView = null;
  }

  function begin() {
    state = store.load();
    render();
    if (globalThis.location?.hash === '#firsat') showDeals();
    // Masaüstü bildirimine ya da popup'taki "Tüm bildirimler" bağlantısına tıklanınca.
    if (globalThis.location?.hash === '#bildirimler') showView('alerts');
  }
  // Eklenti deposu eşzamansız okunur; okunamazsa localStorage'daki kayıtla devam edilir.
  if (store.usesExtensionStorage())
    store
      .ready()
      .catch(() => false)
      .then(begin);
  else begin();
})();
