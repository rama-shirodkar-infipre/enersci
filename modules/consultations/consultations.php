<?php /* consultations module content */ ?>
<section class="page active" id="page-consultations">
  <div class="page-head">
    <div><span class="eyebrow">CARE DELIVERY</span>
      <h2>Consultation operations</h2>
      <p>Manage every request from triage and assignment through report delivery.</p>
    </div><button class="primary-small" id="createConsultBtn" type="button"><span data-icon="plus"></span> Create consultation</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>

  <div class="flow-strip" id="consultFlowStrip">
    <div class="active" data-flow-status=""><strong id="flowWaiting">0</strong><span>Waiting</span></div><i></i>
    <div data-flow-status="assigned"><strong id="flowAssigned">0</strong><span>Assigned</span></div><i></i>
    <div data-flow-status="in_progress"><strong id="flowLive">0</strong><span>In consultation</span></div><i></i>
    <div data-flow-status="report_due"><strong id="flowReportDue">0</strong><span>Awaiting report</span></div><i></i>
    <div data-flow-status="completed"><strong id="flowCompleted">0</strong><span>Completed</span></div>
  </div>

  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="tabs state-tabs" id="consultTabs">
        <button type="button" class="active" data-status="">All</button>
        <button type="button" data-status="requested">Waiting</button>
        <button type="button" data-status="assigned">Assigned</button>
        <button type="button" data-status="in_progress">Live</button>
        <button type="button" data-status="report_due">Report due</button>
      </div>
      <div class="search wide"><span data-icon="search"></span><input id="consultSearch" placeholder="Search consultation or patient"></div>
    </div>

    <div class="login-error" id="consultListError" role="alert"></div>

    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Consultation</th>
            <th>Patient</th>
            <th>Reason / priority</th>
            <th>Requested</th>
            <th>Cardiologist</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="consultRows"></tbody>
      </table>
    </div>
    <div class="table-foot">
      <span id="consultPageInfo">Showing <strong>0</strong> of 0 consultations</span>
      <div>
        <button type="button" id="consultPrevBtn" disabled>&lsaquo; Prev</button>
        <span id="consultPageIndicator">Page 1 of 1</span>
        <button type="button" id="consultNextBtn" disabled>Next &rsaquo;</button>
      </div>
    </div>
  </article>
</section>

<div class="modal" id="actionModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
  <div class="modal-card">
    <div class="modal-head">
      <div><span class="eyebrow" id="modalEyebrow">CONSULTATION WORKSPACE</span>
        <h3 id="modalTitle">Consultation</h3>
      </div>
      <button type="button" id="closeModal" aria-label="Close modal">&times;</button>
    </div>
    <form id="modalForm" novalidate>
      <div class="modal-body" id="modalBody"></div>
      <div class="modal-foot" id="modalFoot">
        <button type="button" class="secondary-btn" id="cancelModal">Cancel</button>
        <button type="submit" class="primary-small" id="modalSubmit">Save</button>
      </div>
    </form>
  </div>
</div>

<div class="profile-modal" id="profileModal" aria-hidden="true" role="dialog" aria-modal="true">
  <div class="profile-shell">
    <header class="profile-head">
      <div class="profile-identity" id="profileIdentity"></div>
      <div class="profile-head-actions">
        <span class="integrity-chip" id="profileBadge"><i></i> Verified record</span>
        <button type="button" id="closeProfile" aria-label="Close profile">&times;</button>
      </div>
    </header>
    <nav class="profile-tabs" id="profileTabs">
      <button type="button" class="active" data-profile-tab="overview">Overview</button>
      <button type="button" data-profile-tab="care">Care &amp; credentials</button>
      <button type="button" data-profile-tab="activity">Activity</button>
      <button type="button" data-profile-tab="documents">Documents</button>
    </nav>
    <main class="profile-content" id="profileContent"></main>
    <footer class="profile-foot">
      <div id="profileVerifyActions"></div>
      <div>
        <button type="button" class="secondary-btn" id="profileCloseButton">Close</button>
      </div>
    </footer>
  </div>
</div>

<div class="record-modal" id="recordModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="recordTitle">
  <div class="record-shell">
    <header class="record-head">
      <div><span class="eyebrow" id="recordEyebrow">LIVE CONSULTATION WORKSPACE</span>
        <h2 id="recordTitle">Consultation</h2>
        <p id="recordSubtitle"></p>
      </div>
      <button type="button" id="closeRecord" aria-label="Close workspace">&times;</button>
    </header>
    <main class="record-content" id="recordContent"></main>
    <footer class="record-foot">
      <span><i></i> ENERSCI clinical operations</span>
      <div id="recordActions">
        <button type="button" class="secondary-btn" id="recordHistoryBtn">Full audit history</button>
        <button type="button" class="secondary-btn" id="recordCloseButton">Close</button>
        <button type="button" class="primary-small" id="recordJoinSessionBtn">Open secure session</button>
      </div>
    </footer>
  </div>
</div>

<div class="history-modal" id="historyModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="historyTitle">
  <div class="history-shell">
    <header class="history-head">
      <div><span class="eyebrow" id="historyType">CONSULTATION</span>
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
