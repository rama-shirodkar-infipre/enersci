(() => {
  'use strict';
  const page = document.querySelector('#page-analytics');
  if (!page) return;
  const api = async period => {
    const url = new URL(`${window.apiCallUrl}admin/dashboard`);
    url.searchParams.set('period', period);
    const response = await fetch(url, { headers: { Accept: 'application/json', Authorization: `Bearer ${window.apiToken || ''}` } });
    const body = await response.json();
    if (!response.ok) throw new Error(body.message || 'Could not load analytics.');
    return body.data || {};
  };
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const num = value => Number(value || 0).toLocaleString();
  const bind = (key, value) => { const node = page.querySelector(`[data-bind="${key}"]`); if (node) node.textContent = value; };
  const empty = (host, message) => { if (host) host.innerHTML = `<div class="empty-state">${safe(message)}</div>`; };

  const renderChart = rows => {
    const host = page.querySelector('#demandChart');
    if (!rows?.length || rows.every(row => !Number(row.consultations))) return empty(host, 'No consultation requests in this period.');
    const max = Math.max(1, ...rows.flatMap(row => [Number(row.consultations), Number(row.completed_consultations)]));
    const selection = rows.length > 12 ? rows.filter((_, i) => i % Math.ceil(rows.length / 12) === 0 || i === rows.length - 1) : rows;
    host.innerHTML = selection.map(row => `<div title="${safe(row.date)}: ${num(row.consultations)} requested, ${num(row.completed_consultations)} completed"><i style="height:${Math.max(3, Number(row.consultations) / max * 100)}%"></i><em style="height:${Math.max(2, Number(row.completed_consultations) / max * 100)}%"></em><span>${safe(row.date.slice(5))}</span></div>`).join('');
  };
  const renderRegions = rows => {
    const host = page.querySelector('#regionRank');
    if (!rows?.length) return empty(host, 'No regional activity recorded in this period.');
    const max = Math.max(1, ...rows.map(row => Number(row.consultations)));
    host.innerHTML = rows.map(row => `<div class="rank-item"><span>${safe(row.name)}</span><i><em style="width:${Number(row.consultations) / max * 100}%"></em></i><strong>${num(row.consultations)}</strong></div>`).join('');
  };
  const renderQuality = analytics => {
    const quality = analytics.ecg_activity || {};
    const assessed = Number(quality.quality_assessed || 0);
    const bookingsTotal = Number(analytics.bookings?.total || 0);
    const reportsTotal = Number(analytics.reports?.total || 0);
    const rates = [
      ['ECG acceptable signal', assessed ? Number(quality.acceptable_quality_percent) : null],
      ['Consultations completed', bookingsTotal ? Number(analytics.bookings?.completed || 0) / bookingsTotal * 100 : null],
      ['Reports released', reportsTotal ? Number(analytics.reports?.released || 0) / reportsTotal * 100 : null]
    ];
    const host = page.querySelector('[data-quality-metrics]');
    if (rates.every(([, rate]) => rate === null)) return empty(host, 'No quality or completion records are available in this period.');
    host.innerHTML = rates.map(([label, rate]) => `<div><span>${safe(label)} <b>${rate === null ? 'No data' : `${rate.toFixed(1)}%`}</b></span><i><em style="width:${rate === null ? 0 : Math.min(100, rate)}%"></em></i></div>`).join('');
  };
  const renderLedger = rows => {
    const host = page.querySelector('[data-analytics-insights]');
    const entries = Array.isArray(rows) ? rows : [];
    const entryCount = entries.reduce((sum, item) => sum + Number(item.entries || 0), 0);
    page.querySelector('[data-ledger-total]').textContent = entries.length ? num(entryCount) : 'No data';
    if (!entries.length) return empty(host, 'No ledger entries were recorded in this period.');
    host.innerHTML = entries.map(item => `<div><span class="metric-icon teal" data-icon="wallet"></span><p><strong>${safe(item.currency)} · ${safe(item.entry_type)}</strong><small>${num(item.entries)} entries · ${num(item.total_amount_minor)} minor units</small></p></div>`).join('');
  };
  let lastData = null;
  async function load() {
    page.dataset.analyticsState = 'loading';
    try {
      const data = await api(page.querySelector('[data-period]')?.value || '30d');
      lastData = data;
      const a = data.analytics || {};
      bind('analytics.bookings.completed', num(a.bookings?.completed));
      bind('analytics.bookings.total', `Of ${num(a.bookings?.total)} consultations in this period`);
      bind('analytics.reports.turnaround_median_minutes', a.reports?.turnaround_median_minutes == null ? 'No data' : `${num(a.reports.turnaround_median_minutes)} min`);
      bind('analytics.reports.released', `${num(a.reports?.released)} reports released in this period`);
      bind('analytics.ecg_activity.acceptable_quality_percent', Number(a.ecg_activity?.quality_assessed) ? `${Number(a.ecg_activity.acceptable_quality_percent).toFixed(1)}%` : 'No data');
      bind('analytics.ecg_activity.quality_assessed', `${num(a.ecg_activity?.quality_assessed)} recordings assessed`);
      renderChart(a.daily_activity);
      renderRegions(data.regional_activity);
      renderQuality(a);
      renderLedger(a.financial_outcomes?.by_currency_and_entry_type);
      page.querySelector('[data-analytics-generated]').textContent = `Updated ${new Date(data.generated_at).toLocaleString()}`;
      page.dataset.analyticsState = 'ready';
    } catch (error) {
      page.dataset.analyticsState = 'error';
      ['#demandChart', '#regionRank', '[data-quality-metrics]', '[data-analytics-insights]'].forEach(selector => empty(page.querySelector(selector), error.message));
    }
  }
  page.querySelector('[data-period]')?.addEventListener('change', load);
  page.querySelector('[data-export-analytics]')?.addEventListener('click', () => {
    if (!lastData) return;
    const blob = new Blob([JSON.stringify(lastData, null, 2)], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'enersci-analytics.json' });
    a.click();
    URL.revokeObjectURL(a.href);
  });
  const title = page.querySelector('.page-head h2')?.textContent.trim();
  const crumb = document.querySelector('#crumb');
  if (title && crumb) crumb.textContent = title;
  load();
})();
