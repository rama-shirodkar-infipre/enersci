<?php /* emergency module content */ ?>
<section class="page active" id="page-emergency">
  <div class="page-head">
    <div>
      <span class="eyebrow">RAPID CARDIAC ASSISTANCE</span>
      <h2>Emergency &amp; triage command</h2>
      <p>Clinically governed abnormality alerts, rapid specialist matching and accountable referral coordination.</p>
    </div>
    <div class="head-actions">
      <button type="button" class="secondary-btn" id="emergencyExportBtn" data-module-action="exports:view"><span data-icon="download"></span> Export register</button>
      <button type="button" class="primary-small" id="logEmergencyBtn" data-module-action="emergency:add"><span data-icon="plus"></span> Log emergency</button>
    </div>
  </div>

  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>

  <div class="clinical-boundary">
    <span data-icon="shield"></span>
    <div>
      <strong>Clinical safety boundary</strong>
      <p>Alerts are generated from approved device indicators and configured clinical rules. They support triage and do not replace diagnosis by a qualified professional or local emergency services.</p>
    </div>
  </div>

  <div class="summary-strip emergency-summary">
    <div>
      <span class="metric-icon coral" data-icon="activity"></span>
      <div><strong id="emActiveCount">0</strong><small>Active escalations</small></div>
    </div>
    <div>
      <span class="metric-icon amber" data-icon="clock"></span>
      <div><strong id="emMedianAck">—</strong><small>Median acknowledgement</small></div>
    </div>
    <div>
      <span class="metric-icon teal" data-icon="stethoscope"></span>
      <div><strong id="emSpecialistsAvail">—</strong><small>Specialists available</small></div>
    </div>
    <div>
      <span class="metric-icon blue" data-icon="grid"></span>
      <div><strong id="emFacilitiesCount">—</strong><small>24/7 referral facilities</small></div>
    </div>
  </div>

  <div class="emergency-layout">
    <article class="panel table-panel">
      <div class="table-toolbar">
        <div class="search wide">
          <span data-icon="search"></span>
          <input type="search" id="emergencySearch" placeholder="Search patient, alert, facility or referral">
        </div>
        <div class="tabs compact-tabs" id="emergencyTabs">
          <button type="button" class="active" data-emergency-filter="all">All</button>
          <button type="button" data-emergency-filter="Critical">Critical</button>
          <button type="button" data-emergency-filter="High">High</button>
          <button type="button" data-emergency-filter="Resolved">Resolved</button>
        </div>
      </div>

      <div class="login-error" id="emergencyListError" role="alert"></div>

      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Alert</th>
              <th>Patient / location</th>
              <th>Trigger</th>
              <th>Severity</th>
              <th>Elapsed</th>
              <th>Specialist</th>
              <th>Referral</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="emergencyRows"></tbody>
        </table>
      </div>

      <div class="table-foot">
        <span id="emergencyPageInfo">Showing <strong>0</strong> of 0 cases</span>
        <div>
          <button type="button" id="emergencyPrevBtn" disabled>&lsaquo; Prev</button>
          <span id="emergencyPageIndicator">Page 1 of 1</span>
          <button type="button" id="emergencyNextBtn" disabled>Next &rsaquo;</button>
        </div>
      </div>
    </article>

    <aside class="panel padded triage-queue">
      <div class="panel-title">
        <div>
          <h3>Rapid response capacity</h3>
          <p>Live service coverage</p>
        </div>
      </div>
      <div id="triageCapacity"></div>
    </aside>
  </div>
</section>

<div class="record-modal" id="recordModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="recordTitle">
  <div class="record-shell">
    <header class="record-head">
      <div>
        <span class="eyebrow" id="recordEyebrow">EMERGENCY TRIAGE</span>
        <h2 id="recordTitle">Emergency case</h2>
        <p id="recordSubtitle"></p>
      </div>
      <button type="button" id="closeRecord" aria-label="Close emergency case">&times;</button>
    </header>
    <main class="record-content" id="recordContent"></main>
    <footer class="record-foot">
      <span><i></i> ENERSCI emergency audit</span>
      <div id="recordActions">
        <button type="button" class="secondary-btn" id="recordPatientHistoryBtn">Patient history</button>
        <button type="button" class="primary-small" id="recordReferralBtn" data-module-action="emergency:edit">Coordinate referral</button>
        <button type="button" class="secondary-btn" id="recordCloseButton">Close</button>
      </div>
    </footer>
  </div>
</div>

<div class="modal" id="actionModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
  <div class="modal-card">
    <div class="modal-head">
      <div>
        <span class="eyebrow" id="modalEyebrow">EMERGENCY ACTION</span>
        <h3 id="modalTitle">Action</h3>
      </div>
      <button type="button" id="closeModal" aria-label="Close modal">&times;</button>
    </div>
    <form id="modalForm" novalidate>
      <div class="modal-body" id="modalBody"></div>
      <div class="modal-foot">
        <button type="button" class="secondary-btn" id="cancelModal">Cancel</button>
        <button type="submit" class="primary-small" id="modalSubmit" data-module-action="emergency:add">Submit</button>
      </div>
    </form>
  </div>
</div>

<div class="history-modal" id="historyModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="historyTitle">
  <div class="history-shell">
    <header class="history-head">
      <div>
        <span class="eyebrow" id="historyType">PATIENT</span>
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
