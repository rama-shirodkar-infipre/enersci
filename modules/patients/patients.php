<?php /* patients module content */ ?>
<section class="page active" id="page-patients">
  <div class="page-head">
    <div><span class="eyebrow">CARE NETWORK</span>
      <h2>Patient management</h2>
      <p>Search, review and support every patient across the network.</p>
    </div><button class="primary-small" id="addPatient"><span data-icon="plus"></span> Register patient</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  
  <div class="summary-strip">
    <div><span class="metric-icon blue" data-icon="users"></span>
      <div><strong>12,846</strong><small>Total patients</small></div>
    </div>
    <div><span class="metric-icon teal" data-icon="check"></span>
      <div><strong>11,902</strong><small>Verified accounts</small></div>
    </div>
    <div><span class="metric-icon violet" data-icon="activity"></span>
      <div><strong>8,417</strong><small>With ECG records</small></div>
    </div>
    <div><span class="metric-icon coral" data-icon="clock"></span>
      <div><strong>48</strong><small>Require attention</small></div>
    </div>
  </div>
  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide"><span data-icon="search"></span><input id="patientSearch" placeholder="Search by patient name, ID, phone or region"></div><button class="filter-btn"><span data-icon="filter"></span> Filters <b>2</b></button><button class="filter-btn"><span data-icon="download"></span> Export</button>
    </div>
    <div class="active-filters"><span>Verified <button>Ã—</button></span><span>Active account <button>Ã—</button></span><button>Clear all</button></div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Patient</th>
            <th>Patient ID</th>
            <th>Region</th>
            <th>Last ECG</th>
            <th>Latest status</th>
            <th>Account</th>
            <th></th>
          </tr>
        </thead>
        <tbody id="patientRows"></tbody>
      </table>
    </div>
    <div class="table-foot"><span>Showing <strong>1â€“8</strong> of 12,846 patients</span>
      <div><button disabled>â€¹</button><button class="active">1</button><button>2</button><button>3</button><span>â€¦</span><button>1606</button><button>â€º</button></div>
    </div>
  </article>
</section>