(() => {
  'use strict';
  const page = document.querySelector('#page-dashboard'); if (!page) return;
  const api = (path, params = {}) => {
    const url = new URL(`${window.apiCallUrl}admin/${path}`);
    Object.entries(params).forEach(([key, value]) => value && url.searchParams.set(key, value));
    return fetch(url, { headers: { Accept: 'application/json', Authorization: `Bearer ${window.apiToken || ''}` } }).then(async response => { const body = await response.json(); if (!response.ok) throw new Error(body.message || 'Could not load dashboard data.'); return body; });
  };
  const number = n => Number(n || 0).toLocaleString();
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const set = (key, value) => { const node = page.querySelector(`[data-bind="${key}"]`); if (node) node.textContent = value; };
  const setEmpty = (node, text) => { if (node) node.innerHTML = `<div class="empty-state">${safe(text)}</div>`; };
  const params = () => ({ period: page.querySelector('[data-period]')?.value || '30d' });
  const renderChart = rows => {
    const container = page.querySelector('[data-activity-chart]');
    if (!rows?.length || rows.every(row => !Number(row.ecg_recordings) && !Number(row.consultations))) return setEmpty(container, 'No ECG or consultation activity in this period.');
    const max = Math.max(1, ...rows.flatMap(row => [Number(row.ecg_recordings), Number(row.consultations)]));
    const labels = rows.length > 12 ? rows.filter((_, i) => i % Math.ceil(rows.length / 7) === 0 || i === rows.length - 1) : rows;
    container.innerHTML = `<div class="dashboard-bars">${labels.map(row => `<div class="dashboard-bar-group" title="${safe(row.date)} · ECG ${number(row.ecg_recordings)} · Consultations ${number(row.consultations)}"><span class="dashboard-bar blue" style="height:${Math.max(2, Number(row.ecg_recordings) / max * 100)}%"></span><span class="dashboard-bar teal" style="height:${Math.max(2, Number(row.consultations) / max * 100)}%"></span><small>${safe(row.date.slice(5))}</small></div>`).join('')}</div>`;
  };
  const renderLatest = record => {
    const host = page.querySelector('[data-latest-ecg]');
    if (!record) { setEmpty(host, 'No ECG recordings were captured today.'); page.querySelector('[data-latest-ecg-status]').textContent = 'No recording today'; return; }
    page.querySelector('[data-latest-ecg-status]').textContent = `${safe(record.state)} · ${new Date(record.recorded_at).toLocaleString()}`;
    host.innerHTML = `<div class="latest-recording-details"><strong>${safe(record.patient_name || 'Patient')}</strong><span>Recording #${number(record.id)}</span><span>Signal: ${safe(record.signal_quality || 'unknown')}</span><span>Heart rate: ${record.heart_rate_bpm == null ? 'Not recorded' : `${number(record.heart_rate_bpm)} BPM`}</span></div>`;
  };
  const renderQueue = body => {
    const host = page.querySelector('[data-consultation-queue]'); const rows = Array.isArray(body?.data) ? body.data : [];
    if (!rows.length) return setEmpty(host, 'No consultation requests are waiting.');
    host.innerHTML = rows.slice(0, 5).map(row => `<div class="queue-item"><span class="queue-time">${row.requested_at ? new Date(row.requested_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '—'}<small>requested</small></span><div class="avatar">${safe((row.patient_name || 'P').split(/\s+/).map(part => part[0]).slice(0,2).join(''))}</div><div><strong>${safe(row.patient_name || `Patient #${row.patient_id}`)}</strong><small>${safe(row.reason || 'Consultation request')} · ${safe(row.service_tier_name || 'Service level unavailable')}</small></div><span class="pill ${row.state === 'requested' ? 'amber-pill' : 'blue-pill'}">${safe(row.state)}</span></div>`).join('');
  };
  const renderRegions = rows => {
    const host = page.querySelector('[data-regional-activity]');
    if (!rows?.length) return setEmpty(host, 'No regional consultation data in this period.');
    const total = rows.reduce((sum, item) => sum + Number(item.consultations), 0);
    host.innerHTML = rows.map((item, i) => `<div class="regional-activity-row"><span>${safe(item.name)}</span><strong>${number(item.consultations)}</strong><small>${total ? Math.round(Number(item.consultations) / total * 100) : 0}%</small></div>`).join('');
  };
  async function load() {
    page.dataset.dashboardState = 'loading';
    try {
      const [result, consultations] = await Promise.all([api('dashboard', params()), api('consultations', { status: 'requested' })]);
      const data = result.data || {}; const summary = data.analytics || {};
      set('patients.total', number(data.patients?.total)); set('patients.verified', `Verified: ${number(data.patients?.verified)}`);
      set('clinicians.verified', number(data.clinicians?.by_verification_status?.verified)); set('clinicians.pending_review', `Awaiting review: ${number(data.clinicians?.pending_review)}`);
      set('today.ecg_recordings', number(data.today?.ecg_recordings)); set('analytics.ecg_activity.acceptable_quality_percent', `Good signal: ${Number(summary.ecg_activity?.acceptable_quality_percent || 0).toFixed(1)}%`);
      set('consultations.live_count', number(data.consultations?.live_count)); set('consultations.waiting_count', `Waiting: ${number(data.consultations?.waiting_count)}`);
      const now = new Date(); page.querySelector('[data-dashboard-date]').textContent = now.toLocaleDateString(undefined, {weekday:'long', year:'numeric', month:'long', day:'numeric'}).toUpperCase();
      page.querySelector('[data-dashboard-status]').textContent = 'Operational activity loaded'; page.querySelector('[data-dashboard-status-detail]').textContent = `${number(data.accounts?.active)} active platform accounts · ${number(data.facilities?.active)} active facilities`;
      page.querySelector('[data-dashboard-updated]').textContent = 'Just updated'; page.querySelector('[data-dashboard-generated]').textContent = `Updated ${new Date(data.generated_at).toLocaleString()}`;
      renderChart(summary.daily_activity); renderLatest(data.today?.latest_recording); renderQueue(consultations); renderRegions(data.regional_activity);

      page.dataset.dashboardState = 'ready';
    } catch (error) {
      page.dataset.dashboardState = 'error'; page.querySelector('[data-dashboard-status]').textContent = 'Dashboard data could not be loaded'; page.querySelector('[data-dashboard-status-detail]').textContent = error.message;
      ['[data-activity-chart]','[data-latest-ecg]','[data-consultation-queue]','[data-regional-activity]'].forEach(selector => setEmpty(page.querySelector(selector), 'Data is unavailable. Refresh to try again.'));
    }
  }
  page.querySelector('[data-period]')?.addEventListener('change', load); page.querySelector('[data-refresh-dashboard]')?.addEventListener('click', load);
  page.querySelector('[data-export-dashboard]')?.addEventListener('click', async () => {
    try { const result = await api('dashboard', params()); const blob = new Blob([JSON.stringify(result.data || {}, null, 2)], {type:'application/json'}); const a = Object.assign(document.createElement('a'), {href:URL.createObjectURL(blob), download:'enersci-dashboard.json'}); a.click(); URL.revokeObjectURL(a.href); }
    catch (error) { window.showToast?.('Dashboard export', error.message); }
  });
  const title = page.querySelector('.page-head h2')?.textContent.trim(); const crumb = document.querySelector('#crumb'); if (title && crumb) crumb.textContent = title;
  load();
})();
