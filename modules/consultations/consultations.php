<?php /* consultations module content */ ?>
<section class="page active" id="page-consultations">
  <div class="page-head">
    <div><span class="eyebrow">CARE DELIVERY</span>
      <h2>Consultation operations</h2>
      <p>Manage every request from triage and assignment through report delivery.</p>
    </div><button class="primary-small" data-modal="consultationModal"><span data-icon="plus"></span> Create consultation</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="flow-strip">
    <div class="active"><strong>38</strong><span>Waiting</span></div><i></i>
    <div><strong>24</strong><span>Assigned</span></div><i></i>
    <div><strong>16</strong><span>In consultation</span></div><i></i>
    <div><strong>42</strong><span>Awaiting report</span></div><i></i>
    <div><strong>326</strong><span>Completed today</span></div>
  </div>
  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="tabs state-tabs" id="consultTabs"><button class="active" data-status="all">All</button><button data-status="Waiting">Waiting</button><button data-status="Assigned">Assigned</button><button data-status="Live">Live</button><button data-status="Report due">Report due</button></div>
      <div class="search wide"><span data-icon="search"></span><input id="consultSearch" placeholder="Search consultation or patient"></div>
    </div>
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
  </article>
</section>