(function () {
  'use strict';

  const STORAGE_KEY = 'playwin_entries';

  let currentLottery = null;
  let selectedNumbers = [];

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  function getEntries() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveEntries(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  function formatCurrency(n) {
    return '$' + n.toLocaleString('en-US');
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  function showToast(msg) {
    const toast = $('#toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }

  function getResultForLottery(lotteryId) {
    return DEMO_RESULTS.find((r) => r.lotteryId === lotteryId);
  }

  function countMatches(picks, winning) {
    return picks.filter((n) => winning.includes(n)).length;
  }

  // ── Stats ──
  function updateStats() {
    const active = DEMO_LOTTERIES.filter((l) => l.status === 'active');
    const totalPrize = active.reduce((sum, l) => sum + l.prize, 0);
    const entries = getEntries();

    $('#statActive').textContent = active.length;
    $('#statPrize').textContent = formatCurrency(totalPrize);
    $('#statEntries').textContent = entries.length;
  }

  // ── Render Lotteries ──
  function renderLotteries() {
    const grid = $('#lotteryGrid');
    grid.innerHTML = '';

    DEMO_LOTTERIES.forEach((lottery, i) => {
      const card = document.createElement('article');
      card.className = 'lottery-card';
      card.style.setProperty('--card-color', lottery.color);
      card.style.animationDelay = `${i * 0.08}s`;

      const isActive = lottery.status === 'active';

      card.innerHTML = `
        <div class="lottery-card__top">
          <div class="lottery-card__icon">${lottery.icon}</div>
          <span class="lottery-card__status lottery-card__status--${lottery.status}">${lottery.status}</span>
        </div>
        <span class="lottery-card__sport">${lottery.sport}</span>
        <h3 class="lottery-card__name">${lottery.name}</h3>
        <p class="lottery-card__desc">${lottery.description}</p>
        <div class="lottery-card__meta">
          <span>Pick ${lottery.pickCount} numbers</span>
          <span>Draw: ${formatDate(lottery.drawDate)}</span>
        </div>
        <div class="lottery-card__footer">
          <span class="lottery-card__prize">${formatCurrency(lottery.prize)}</span>
          ${isActive
            ? `<button class="btn btn--primary btn--sm" data-enter="${lottery.id}">Enter — ${formatCurrency(lottery.ticketPrice)}</button>`
            : `<button class="btn btn--outline btn--sm" data-view-result="${lottery.id}">View Result</button>`
          }
        </div>
      `;

      grid.appendChild(card);
    });

    grid.querySelectorAll('[data-enter]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn.dataset.enter));
    });

    grid.querySelectorAll('[data-view-result]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchSection('results');
        setTimeout(() => {
          const el = document.querySelector(`[data-result-id="${btn.dataset.viewResult}"]`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      });
    });
  }

  // ── Render Entries ──
  function renderEntries() {
    const list = $('#entriesList');
    const entries = getEntries();

    if (!entries.length) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">🎫</div>
          <p>No entries yet. Browse active lotteries and pick your numbers!</p>
        </div>`;
      return;
    }

    list.innerHTML = entries
      .slice()
      .reverse()
      .map((entry, i) => {
        const lottery = DEMO_LOTTERIES.find((l) => l.id === entry.lotteryId);
        const result = getResultForLottery(entry.lotteryId);
        let matchHtml = '';

        if (result) {
          const matches = countMatches(entry.numbers, result.winningNumbers);
          const balls = entry.numbers
            .map((n) => {
              const isMatch = result.winningNumbers.includes(n);
              return `<span class="ball ${isMatch ? 'ball--match' : ''}" style="animation-delay:${i * 0.05}s">${n}</span>`;
            })
            .join('');

          matchHtml = matches > 0
            ? `<p class="entry-card__match entry-card__match--win">${matches} match${matches > 1 ? 'es' : ''}! 🎉</p>`
            : `<p class="entry-card__match entry-card__match--none">No matches this draw</p>`;

          return `
            <div class="entry-card" style="animation-delay:${i * 0.06}s">
              <div class="entry-card__header">
                <span class="entry-card__title">${lottery?.icon || '🎫'} ${entry.lotteryName}</span>
                <span class="entry-card__date">${formatDate(entry.submittedAt)}</span>
              </div>
              <div class="number-balls">${balls}</div>
              ${matchHtml}
            </div>`;
        }

        const balls = entry.numbers
          .map((n) => `<span class="ball ball--selected">${n}</span>`)
          .join('');

        return `
          <div class="entry-card" style="animation-delay:${i * 0.06}s">
            <div class="entry-card__header">
              <span class="entry-card__title">${lottery?.icon || '🎫'} ${entry.lotteryName}</span>
              <span class="entry-card__date">${formatDate(entry.submittedAt)}</span>
            </div>
            <div class="number-balls">${balls}</div>
            <p class="entry-card__match entry-card__match--none">Awaiting draw — ${lottery ? formatDate(lottery.drawDate) : ''}</p>
          </div>`;
      })
      .join('');
  }

  // ── Render Results ──
  function renderResults() {
    const list = $('#resultsList');

    if (!DEMO_RESULTS.length) {
      list.innerHTML = `<div class="empty-state"><p>No results available yet.</p></div>`;
      return;
    }

    list.innerHTML = DEMO_RESULTS
      .slice()
      .sort((a, b) => new Date(b.drawDate) - new Date(a.drawDate))
      .map((result, i) => {
        const balls = result.winningNumbers
          .map((n, j) => `<span class="ball ball--win" style="animation-delay:${j * 0.08}s">${n}</span>`)
          .join('');

        return `
          <div class="result-card" data-result-id="${result.lotteryId}" style="animation-delay:${i * 0.08}s">
            <div class="result-card__header">
              <span class="result-card__title">${result.icon} ${result.name}</span>
              <span class="result-card__date">${formatDate(result.drawDate)}</span>
            </div>
            <div class="number-balls">${balls}</div>
            <p class="result-card__winners">
              ${result.winners} winner${result.winners > 1 ? 's' : ''} ·
              ${formatCurrency(result.prizePerWinner)} each
            </p>
          </div>`;
      })
      .join('');
  }

  // ── Modal ──
  function openModal(lotteryId) {
    currentLottery = DEMO_LOTTERIES.find((l) => l.id === lotteryId);
    if (!currentLottery) return;

    selectedNumbers = [];

    $('#modalSport').textContent = currentLottery.sport;
    $('#modalTitle').textContent = currentLottery.name;
    $('#modalPrize').textContent = 'Jackpot: ' + formatCurrency(currentLottery.prize);
    $('#modalPickCount').textContent = currentLottery.pickCount;
    $('#submitEntry').textContent = `Submit Entry — ${formatCurrency(currentLottery.ticketPrice)}`;
    $('#submitEntry').disabled = true;

    renderNumberGrid();
    updateSelectedDisplay();

    $('#entryModal').classList.add('open');
    $('#entryModal').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    $('#entryModal').classList.remove('open');
    $('#entryModal').setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    currentLottery = null;
    selectedNumbers = [];
  }

  function renderNumberGrid() {
    const grid = $('#numberGrid');
    grid.innerHTML = '';

    for (let n = 1; n <= currentLottery.maxNumber; n++) {
      const btn = document.createElement('button');
      btn.className = 'num-btn';
      btn.textContent = n;
      btn.type = 'button';
      btn.addEventListener('click', () => toggleNumber(n, btn));
      grid.appendChild(btn);
    }
  }

  function toggleNumber(n, btn) {
    const idx = selectedNumbers.indexOf(n);

    if (idx > -1) {
      selectedNumbers.splice(idx, 1);
      btn.classList.remove('num-btn--selected');
    } else if (selectedNumbers.length < currentLottery.pickCount) {
      selectedNumbers.push(n);
      selectedNumbers.sort((a, b) => a - b);
      btn.classList.add('num-btn--selected');
    }

    syncGridState();
    updateSelectedDisplay();
    $('#submitEntry').disabled = selectedNumbers.length !== currentLottery.pickCount;
  }

  function syncGridState() {
    $$('.num-btn').forEach((btn) => {
      const n = parseInt(btn.textContent, 10);
      const isSelected = selectedNumbers.includes(n);
      btn.classList.toggle('num-btn--selected', isSelected);
      btn.disabled = !isSelected && selectedNumbers.length >= currentLottery.pickCount;
    });
  }

  function updateSelectedDisplay() {
    const display = $('#selectedDisplay');
    if (!selectedNumbers.length) {
      display.innerHTML = '<span style="color:var(--text-muted);font-size:0.85rem">None yet</span>';
      return;
    }
    display.innerHTML = selectedNumbers
      .map((n) => `<span class="ball ball--selected">${n}</span>`)
      .join('');
  }

  function submitEntry() {
    if (!currentLottery || selectedNumbers.length !== currentLottery.pickCount) return;

    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      lotteryId: currentLottery.id,
      lotteryName: currentLottery.name,
      numbers: [...selectedNumbers],
      submittedAt: new Date().toISOString()
    };

    const entries = getEntries();
    entries.push(entry);
    saveEntries(entries);

    closeModal();
    updateStats();
    showToast('Entry submitted! Good luck 🍀');
  }

  // ── Navigation ──
  function switchSection(name) {
    $$('.nav__link').forEach((link) => {
      link.classList.toggle('active', link.dataset.section === name);
    });

    ['lotteries', 'entries', 'results'].forEach((id) => {
      const el = document.getElementById(id);
      if (id === name || (name === 'lotteries' && id === 'lotteries')) {
        el.classList.remove('hidden');
      } else if (id !== 'lotteries') {
        el.classList.toggle('hidden', id !== name);
      }
    });

    if (name === 'lotteries') {
      $('#lotteries').classList.remove('hidden');
      $('#entries').classList.add('hidden');
      $('#results').classList.add('hidden');
    } else {
      $('#lotteries').classList.add('hidden');
    }

    if (name === 'entries') renderEntries();
    if (name === 'results') renderResults();

    $('#mainNav').classList.remove('open');
  }

  // ── Init ──
  function init() {
    renderLotteries();
    renderResults();
    updateStats();

    $$('.nav__link').forEach((link) => {
      link.addEventListener('click', () => switchSection(link.dataset.section));
    });

    $('[data-scroll="lotteries"]')?.addEventListener('click', () => {
      switchSection('lotteries');
      $('#lotteries').scrollIntoView({ behavior: 'smooth' });
    });

    $('#menuToggle').addEventListener('click', () => {
      $('#mainNav').classList.toggle('open');
    });

    $$('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeModal);
    });

    $('#submitEntry').addEventListener('click', submitEntry);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  init();
})();
