<?php /* ecg module content */ ?>
<section class="page active" id="page-ecg">
  <div class="page-head">
    <div>
      <span class="eyebrow">CLINICAL OPERATIONS</span>
      <h2>ECG monitoring</h2>
      <p>Observe device connectivity, recording quality and clinical routing in real time.</p>
    </div>
    <div class="head-actions">
      <span class="system-live" id="ecgGatewayBadge"><i></i> Device gateway online</span>
      <button type="button" class="secondary-btn" id="ecgExportBtn"><span data-icon="download"></span> Export logs</button>
    </div>
  </div>

  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>

  <div class="ecg-layout">
    <div class="ecg-main">
      <article class="panel monitor-card" id="ecgMonitorCard">
        <div class="monitor-head">
          <div class="patient-identity">
            <div class="avatar big" id="ecgMonAvatar">--</div>
            <div>
              <span id="ecgMonEyebrow">SELECTED RECORDING</span>
              <h3 id="ecgMonPatient">Loading recordings...</h3>
              <p id="ecgMonMeta">—</p>
            </div>
          </div>
          <div class="monitor-stats">
            <div><small>HEART RATE</small><strong id="ecgMonBpm">—</strong></div>
            <div><small>SIGNAL</small><strong id="ecgMonSignal">—</strong></div>
            <div><small>ELAPSED</small><strong id="ecgMonDuration">—</strong></div>
          </div>
        </div>

        <div class="large-ecg">
          <div class="lead-label" id="ecgMonLead">LEAD —</div>
          <svg viewBox="0 0 1000 250" preserveAspectRatio="none" id="ecgMonSvg">
            <defs>
              <pattern id="smGrid2" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M10 0H0V10" fill="none" stroke="#d9eee9" stroke-width=".55" />
              </pattern>
              <pattern id="grid2" width="50" height="50" patternUnits="userSpaceOnUse">
                <rect width="50" height="50" fill="url(#smGrid2)" />
                <path d="M50 0H0V50" fill="none" stroke="#b7ddd4" stroke-width="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid2)" />
            <path class="moving-ecg large" id="ecgMonWavePath" d="M0 132 L1000 132" />
          </svg>
          <div class="wave-controls">
            <span>25 mm/s</span>
            <span>10 mm/mV</span>
            <span>Filter: 0.5&ndash;40 Hz</span>
            <div>
              <button type="button" id="ecgPauseBtn" title="Pause / Resume trace"><span data-icon="pause"></span></button>
              <button type="button" id="ecgExpandBtn" title="Inspect recording"><span data-icon="expand"></span></button>
              <button type="button" id="ecgDownloadBtn" title="Download waveform / CSV"><span data-icon="download"></span></button>
            </div>
          </div>
        </div>

        <div class="device-info">
          <div>
            <span data-icon="device"></span>
            <div><small>DEVICE</small><strong id="ecgMonDevice">—</strong></div>
          </div>
          <div><small>CONNECTION</small><strong id="ecgMonState">—</strong></div>
          <div><small>BATTERY</small><strong id="ecgMonBattery">—</strong></div>
          <div><small>QUALITY</small><strong id="ecgMonQuality">—</strong></div>
        </div>
      </article>

      <article class="panel recordings">
        <div class="panel-head">
          <div>
            <h3>Recent recordings</h3>
            <p>Latest incoming ECGs across all devices</p>
          </div>
          <div class="tabs" id="ecgFilterTabs">
            <button type="button" class="active" data-ecg-filter="all">All <b id="ecgTabAllCount" hidden>0</b></button>
            <button type="button" data-ecg-filter="poor">Needs review <b id="ecgTabReviewCount" hidden>0</b></button>
            <button type="button" data-ecg-filter="failed">Failed <b id="ecgTabFailedCount" hidden>0</b></button>
          </div>
        </div>

        <div class="login-error" id="ecgListError" role="alert"></div>
        <div id="recordingList"></div>

        <div class="table-foot">
          <span id="ecgPageInfo">Showing <strong>0</strong> of 0 recordings</span>
          <div>
            <button type="button" id="ecgPrevBtn" disabled>&lsaquo; Prev</button>
            <span id="ecgPageIndicator">Page 1 of 1</span>
            <button type="button" id="ecgNextBtn" disabled>Next &rsaquo;</button>
          </div>
        </div>
      </article>
    </div>

    <aside class="ecg-side">
      <article class="panel compact" id="ecgNetworkCard">
        <div class="panel-head">
          <div>
            <h3>Live network</h3>
            <p>Device gateway status</p>
          </div>
          <span class="pill blue-pill" id="ecgNetworkPill">Checking</span>
        </div>
        <div class="ring-wrap">
          <div class="ring">
            <strong id="ecgUptimeVal">—</strong>
            <small>uptime</small>
          </div>
          <div class="ring-stats">
            <div><span><i class="green-bg"></i>Connected</span><strong id="ecgDevConnected">—</strong></div>
            <div><span><i class="amber-bg"></i>Degraded</span><strong id="ecgDevDegraded">—</strong></div>
            <div><span>Expected peak</span><strong id="ecgPeakForecast">—</strong></div>
            <div><span><i class="gray-bg"></i>Offline</span><strong id="ecgDevOffline">—</strong></div>
          </div>
        </div>
      </article>

      <article class="panel compact" id="ecgExceptionsCard">
        <div class="panel-head">
          <div>
            <h3>Signal exceptions</h3>
            <p>Requires operational review</p>
          </div>
          <span class="pill amber-pill" id="ecgExceptionsTotal">0 open</span>
        </div>
        <div class="exception" data-exception-filter="poor" style="cursor:pointer;">
          <span class="metric-icon coral" data-icon="activity"></span>
          <div><strong>Low signal quality</strong><small id="ecgExPoorCount">—</small></div>
          <button type="button" data-icon="arrow" aria-label="Filter low signal quality"></button>
        </div>
        <div class="exception" data-exception-filter="failed" style="cursor:pointer;">
          <span class="metric-icon amber" data-icon="device"></span>
          <div><strong>Device connection lost</strong><small id="ecgExFailedCount">—</small></div>
          <button type="button" data-icon="arrow" aria-label="Filter failed recordings"></button>
        </div>
        <div class="exception" data-exception-filter="uploading" style="cursor:pointer;">
          <span class="metric-icon violet" data-icon="upload"></span>
          <div><strong>Upload retrying</strong><small id="ecgExUploadingCount">—</small></div>
          <button type="button" data-icon="arrow" aria-label="Filter uploading recordings"></button>
        </div>
      </article>

      <article class="panel compact insight-card">
        <span class="eyebrow light">SMART INSIGHT</span>
        <h3>Peak recording time is approaching</h3>
        <p>ECG traffic typically rises 34% between 18:00 and 20:00.</p>
        <div class="forecast"><span>Expected peak</span><strong id="ecgInsightPeak">—</strong></div>
        <button type="button" id="ecgForecastBtn">View capacity forecast <span data-icon="arrow"></span></button>
      </article>
    </aside>
  </div>
</section>

<div class="record-modal" id="recordModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="recordTitle">
  <div class="record-shell">
    <header class="record-head">
      <div>
        <span class="eyebrow" id="recordEyebrow">ECG RECORDING</span>
        <h2 id="recordTitle">Recording details</h2>
        <p id="recordSubtitle"></p>
      </div>
      <button type="button" id="closeRecord" aria-label="Close recording">&times;</button>
    </header>
    <main class="record-content" id="recordContent"></main>
    <footer class="record-foot">
      <span><i></i> ENERSCI ECG manifest</span>
      <div id="recordActions">
        <button type="button" class="secondary-btn" id="recordHistoryBtn">Full audit history</button>
        <button type="button" class="secondary-btn" id="recordDownloadRawBtn">Download raw</button>
        <button type="button" class="primary-small" id="recordDownloadCsvBtn">Download CSV</button>
        <button type="button" class="secondary-btn" id="recordCloseButton">Close</button>
      </div>
    </footer>
  </div>
</div>

<div class="history-modal" id="historyModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="historyTitle">
  <div class="history-shell">
    <header class="history-head">
      <div>
        <span class="eyebrow" id="historyType">ECG RECORDING</span>
        <h2 id="historyTitle">Record</h2>
        <p id="historySubtitle"></p>
      </div>
      <div class="history-head-actions">
        <span class="integrity-chip"><i></i> Append-only trail</span>
        <button type="button" id="closeHistory" aria-label="Close history">&times;</button>
      </div>
    </header>
    <div class="history-summary" id="historySummary"></div>
    <nav class="history-tabs" id="historyTabs">
      <button type="button" class="active" data-history-tab="overview">Overview</button>
      <button type="button" data-history-tab="timeline">Complete timeline</button>
      <button type="button" data-history-tab="changes">Field changes</button>
      <button type="button" data-history-tab="access">Access &amp; disclosures</button>
      <button type="button" data-history-tab="related">Related records</button>
    </nav>
    <main class="history-content" id="historyContent"></main>
  </div>
</div>
