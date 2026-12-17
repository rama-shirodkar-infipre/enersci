<?php /* coremaster module content */ ?>
<section class="page active" id="page-coremaster">
  <div class="page-head">
    <div><span class="eyebrow">REFERENCE DATA</span>
      <h2>Core master</h2>
      <p>Manage platform lookup tables, regional hierarchies and clinical configuration lists.</p>
    </div>
    <div class="head-actions">
      <button class="primary-small" id="addMasterBtn" type="button"><span data-icon="plus"></span> <span id="addMasterLabel">Add Locale</span></button>
    </div>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>

  <div class="summary-strip">
    <div><span class="metric-icon blue" data-icon="file"></span>
      <div><strong id="totalCount">0</strong><small>Total records</small></div>
    </div>
    <div><span class="metric-icon teal" data-icon="check"></span>
      <div><strong id="activeCount">0</strong><small>Active</small></div>
    </div>
    <div><span class="metric-icon coral" data-icon="pause"></span>
      <div><strong id="inactiveCount">0</strong><small>Inactive</small></div>
    </div>
  </div>

  <article class="panel table-panel">
    <div class="table-toolbar">
      <select class="control-select" id="masterSelect" aria-label="Select master"></select>
      <div class="search wide"><span data-icon="search"></span><input id="masterSearch" placeholder="Search by code or name"></div>
      <select class="control-select" id="statusFilter" aria-label="Filter by status">
        <option value="all">All statuses</option>
        <option value="1">Active</option>
        <option value="0">Inactive</option>
      </select>
    </div>

    <div class="login-error" id="listError" role="alert"></div>

    <div class="table-scroll">
      <table>
        <thead id="masterHead"></thead>
        <tbody id="masterRows"></tbody>
      </table>
    </div>

    <div class="table-foot">
      <span id="pageInfo">Showing <strong>0</strong> of 0</span>
      <div>
        <button type="button" id="prevPageBtn" disabled>&lsaquo; Prev</button>
        <span id="pageIndicator">Page 1 of 1</span>
        <button type="button" id="nextPageBtn" disabled>Next &rsaquo;</button>
      </div>
    </div>
  </article>
</section>

<div class="modal" id="masterModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
  <div class="modal-card">
    <div class="modal-head">
      <h3 id="modalTitle">Add record</h3>
      <button type="button" id="closeModalBtn" aria-label="Close modal">&times;</button>
    </div>
    <form id="masterForm" novalidate>
      <div class="modal-body">
        <div class="login-error" id="modalError" role="alert"></div>
        <div class="form-grid" id="modalFields"></div>
        <section class="profile-card" id="recordTranslationPanel" hidden style="margin-top:18px">
          <h3>English and Swedish content</h3>
          <p class="profile-note">Add Swedish text for this record. English continues to use the main record value unless an English override is entered.</p>
          <div class="form-grid" id="recordTranslationFields"></div>
        </section>
      </div>
      <div class="modal-foot">
        <button type="button" class="secondary-btn" id="cancelModalBtn">Cancel</button>
        <button type="submit" class="primary-small" id="saveMasterBtn">Save</button>
      </div>
    </form>
  </div>
</div>

