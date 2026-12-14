<?php /* reports module content */ ?>
<section class="page active" id="page-reports">
  <div class="page-head">
    <div><span class="eyebrow">CLINICAL GOVERNANCE</span>
      <h2>Clinical reports</h2>
      <p>Review authorship, turnaround, patient delivery and follow-up actions.</p>
    </div><button class="secondary-btn demo-action" data-message="Clinical report register exported">Export register</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="summary-strip">
    <div><span class="metric-icon amber" data-icon="clock"></span>
      <div><strong></strong><small>Awaiting report</small></div>
    </div>
    <div><span class="metric-icon coral" data-icon="file"></span>
      <div><strong></strong><small>Overdue</small></div>
    </div>
    <div><span class="metric-icon teal" data-icon="check"></span>
      <div><strong></strong><small>Delivered today</small></div>
    </div>
    <div><span class="metric-icon blue" data-icon="activity"></span>
      <div><strong></strong><small>Median turnaround</small></div>
    </div>
  </div>
  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide"><span data-icon="search"></span><input id="reportSearch" type="search" placeholder="Search patient, report or cardiologist"></div><select class="control-select" id="reportStatusFilter" aria-label="Filter report status">
        <option value="">All report states</option>
        <option value="draft">Draft</option>
        <option value="signed">Signed</option>
        <option value="released">Released</option>
      </select>
    </div>
    <div class="login-error" id="reportListError" role="alert"></div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Report</th>
            <th>Patient</th>
            <th>ECG</th>
            <th>Cardiologist</th>
            <th>Finding</th>
            <th>Attachments</th>
            <th>Turnaround</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="reportRows"></tbody>
      </table>
    </div>
    <div class="table-toolbar"><small id="reportPaginationLabel" class="profile-note">Loading reports…</small><div class="row-actions"><button class="secondary-btn" type="button" id="reportPrevious" disabled>Previous</button><button class="secondary-btn" type="button" id="reportNext" disabled>Next</button></div></div>
  </article>
</section>

<div class="history-modal" id="reportHistoryModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="reportHistoryTitle">
  <div class="history-shell">
    <header class="history-head"><div><span class="eyebrow" id="reportHistoryType">CLINICAL REPORT</span><h2 id="reportHistoryTitle">Report history</h2><p id="reportHistorySubtitle"></p></div><div class="history-head-actions"><span class="integrity-chip"><i></i> API audit events</span><button type="button" id="closeReportHistory" aria-label="Close history">&times;</button></div></header>
    <div class="history-summary" id="reportHistorySummary"></div>
    <nav class="history-tabs" id="reportHistoryTabs" aria-label="Report history views"><button type="button" class="active" data-history-tab="overview">Overview</button><button type="button" data-history-tab="timeline">Complete timeline</button><button type="button" data-history-tab="changes">Field changes</button><button type="button" data-history-tab="access">Access &amp; disclosures</button><button type="button" data-history-tab="related">Related records</button></nav>
    <main class="history-content" id="reportHistoryContent"></main>
  </div>
</div>

<div class="record-modal report-detail-modal" id="reportDetailModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="reportDetailTitle">
  <div class="record-shell">
    <header class="record-head"><div><span class="eyebrow">CLINICAL REPORT</span><h2 id="reportDetailTitle">Report</h2><p id="reportDetailSubtitle"></p></div><button type="button" id="closeReportDetail" aria-label="Close report">&times;</button></header>
    <main class="record-content" id="reportDetailContent"></main>
    <footer class="record-foot"><span><i></i>Report information from the clinical reports API</span><div><button type="button" class="secondary-btn" id="reportDetailHistory">Complete history</button><a class="primary-small" id="reportDetailDownload" hidden target="_blank" rel="noopener"><span data-icon="download"></span> Download PDF</a></div></footer>
  </div>
</div>
