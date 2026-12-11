<?php /* specialists module content */ ?>
<section class="page active" id="page-specialists">
  <div class="page-head">
    <div>
      <span class="eyebrow">MULTI-LEVEL CLINICAL NETWORK</span>
      <h2>Specialist services</h2>
      <p>Route care by clinical need, verified expertise, availability, language and transparent consultation fee.</p>
    </div>
    <button type="button" class="primary-small" id="routingRulesBtn"><span data-icon="settings"></span> Routing rules</button>
  </div>

  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>

  <div class="specialist-tiers" id="specialistTiers"></div>

  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide">
        <span data-icon="search"></span>
        <input type="search" id="specialistSearch" placeholder="Search specialist, expertise, language or region">
      </div>
      <select class="control-select" id="specialistLevel">
        <option value="all">All service levels</option>
      </select>
      <button type="button" class="filter-btn" id="specialistExportBtn"><span data-icon="download"></span> Export</button>
    </div>

    <div class="login-error" id="specialistListError" role="alert"></div>

    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Specialist</th>
            <th>Service level</th>
            <th>Expertise</th>
            <th>Region / language</th>
            <th>Availability</th>
            <th>Response</th>
            <th>Fee</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="specialistRows"></tbody>
      </table>
    </div>

    <div class="table-foot">
      <span id="specialistPageInfo">Showing <strong>0</strong> of 0 specialists</span>
      <div>
        <button type="button" id="specialistPrevBtn" disabled>&lsaquo; Prev</button>
        <span id="specialistPageIndicator">Page 1 of 1</span>
        <button type="button" id="specialistNextBtn" disabled>Next &rsaquo;</button>
      </div>
    </div>
  </article>
</section>

<div class="record-modal" id="recordModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="recordTitle">
  <div class="record-shell">
    <header class="record-head">
      <div>
        <span class="eyebrow" id="recordEyebrow">SPECIALIST SERVICE</span>
        <h2 id="recordTitle">Specialist</h2>
        <p id="recordSubtitle"></p>
      </div>
      <button type="button" id="closeRecord" aria-label="Close specialist">&times;</button>
    </header>
    <main class="record-content" id="recordContent"></main>
    <footer class="record-foot">
      <span><i></i> ENERSCI specialist network</span>
      <div id="recordActions">
        <button type="button" class="secondary-btn" id="recordScheduleBtn">View schedule</button>
        <button type="button" class="primary-small" id="recordAssignBtn">Assign specialist</button>
        <button type="button" class="secondary-btn" id="recordCloseButton">Close</button>
      </div>
    </footer>
  </div>
</div>

<div class="modal" id="actionModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
  <div class="modal-card">
    <div class="modal-head">
      <div>
        <span class="eyebrow" id="modalEyebrow">SPECIALIST NETWORK</span>
        <h3 id="modalTitle">Action</h3>
      </div>
      <button type="button" id="closeModal" aria-label="Close modal">&times;</button>
    </div>
    <form id="modalForm" novalidate>
      <div class="modal-body" id="modalBody"></div>
      <div class="modal-foot">
        <button type="button" class="secondary-btn" id="cancelModal">Cancel</button>
        <button type="submit" class="primary-small" id="modalSubmit">Save</button>
      </div>
    </form>
  </div>
</div>
