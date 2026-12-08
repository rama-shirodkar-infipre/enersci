<?php /* cardiologists module content */ ?>
<section class="page active" id="page-cardiologists">
  <div class="page-head">
    <div><span class="eyebrow">CLINICAL NETWORK</span>
      <h2>Cardiologist management</h2>
      <p>Credential verification, availability, assignments and performance oversight.</p>
    </div><button class="primary-small" data-modal="cardiologistModal"><span data-icon="plus"></span> Add cardiologist</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="summary-strip">
    <div><span class="metric-icon teal" data-icon="stethoscope"></span>
      <div><strong>186</strong><small>Verified</small></div>
    </div>
    <div><span class="metric-icon blue" data-icon="video"></span>
      <div><strong>64</strong><small>Available now</small></div>
    </div>
    <div><span class="metric-icon amber" data-icon="clock"></span>
      <div><strong>18</strong><small>Awaiting verification</small></div>
    </div>
    <div><span class="metric-icon violet" data-icon="chart"></span>
      <div><strong>4.8/5</strong><small>Average rating</small></div>
    </div>
  </div>
  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide"><span data-icon="search"></span><input id="doctorSearch" placeholder="Search doctor, specialty, licence or region"></div><select class="control-select" id="doctorFilter">
        <option value="all">All statuses</option>
        <option value="Pending">Pending verification</option>
        <option value="Verified">Verified</option>
      </select><button class="filter-btn demo-action" data-message="Cardiologist list exported">Export</button>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Cardiologist</th>
            <th>Licence</th>
            <th>Region</th>
            <th>Availability</th>
            <th>Consultations</th>
            <th>Rating</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="doctorRows"></tbody>
      </table>
    </div>
  </article>
</section>