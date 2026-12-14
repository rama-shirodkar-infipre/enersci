<?php /* support module content */ ?>
<section class="page active" id="page-support">
  <div class="page-head">
    <div>
      <span class="eyebrow">SERVICE OPERATIONS</span>
      <h2>Support &amp; issue management</h2>
      <p>Patient, cardiologist and device cases with accountable service levels.</p>
    </div>
    <button type="button" class="primary-small" id="createTicketBtn" data-module-action="support:add"><span data-icon="plus"></span> Create ticket</button>
  </div>

  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>

  <div class="summary-strip">
    <div>
      <span class="metric-icon coral" data-icon="support"></span>
      <div><strong id="supCriticalCount">0</strong><small>Critical open</small></div>
    </div>
    <div>
      <span class="metric-icon amber" data-icon="clock"></span>
      <div><strong id="supDueTodayCount">—</strong><small>Due today</small></div>
    </div>
    <div>
      <span class="metric-icon blue" data-icon="device"></span>
      <div><strong id="supDeviceCasesCount">0</strong><small>Device cases</small></div>
    </div>
    <div>
      <span class="metric-icon teal" data-icon="check"></span>
      <div><strong id="supWithinSla">—</strong><small>Within SLA</small></div>
    </div>
  </div>

  <article class="panel table-panel" style="margin-bottom:16px;">
    <div class="table-toolbar">
      <div class="search wide">
        <span data-icon="search"></span>
        <input type="search" id="supportSearch" placeholder="Search ticket ID, subject, requester or assignee">
      </div>
      <select class="control-select" id="supportCategoryFilter">
        <option value="all">All categories</option>
      </select>
    </div>
    <div class="login-error" id="supportListError" role="alert"></div>
  </article>

  <div class="kanban" id="ticketBoard"></div>
</section>

<div class="record-modal" id="recordModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="recordTitle">
  <div class="record-shell">
    <header class="record-head">
      <div>
        <span class="eyebrow" id="recordEyebrow">SUPPORT TICKET</span>
        <h2 id="recordTitle">Ticket</h2>
        <p id="recordSubtitle"></p>
      </div>
      <button type="button" id="closeRecord" aria-label="Close ticket">&times;</button>
    </header>
    <main class="record-content" id="recordContent"></main>
    <footer class="record-foot">
      <span><i></i> ENERSCI support log</span>
      <div id="recordActions">
        <button type="button" class="secondary-btn" id="recordCloseButton">Close</button>
      </div>
    </footer>
  </div>
</div>

<div class="modal" id="actionModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
  <div class="modal-card">
    <div class="modal-head">
      <div>
        <span class="eyebrow" id="modalEyebrow">SUPPORT</span>
        <h3 id="modalTitle">Create support ticket</h3>
      </div>
      <button type="button" id="closeModal" aria-label="Close modal">&times;</button>
    </div>
    <form id="modalForm" novalidate>
      <div class="modal-body" id="modalBody"></div>
      <div class="modal-foot">
        <button type="button" class="secondary-btn" id="cancelModal">Cancel</button>
        <button type="submit" class="primary-small" id="modalSubmit" data-module-action="support:add">Create ticket</button>
      </div>
    </form>
  </div>
</div>
