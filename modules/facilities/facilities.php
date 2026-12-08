<?php /* facilities module content */ ?>
<section class="page active" id="page-facilities">
  <div class="page-head">
    <div><span class="eyebrow">CONNECTED CARE LOCATIONS</span>
      <h2>Hospital, medical centre & dispensary network</h2>
      <p>Location-aware referral capability, institutional ECG services and remote specialist support.</p>
    </div>
    <div class="head-actions"><button class="secondary-btn demo-action" data-message="Facility directory exported">Export directory</button><button class="primary-small" data-facility-onboard><span data-icon="plus"></span> Onboard facility</button></div>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="summary-strip">
    <div><span class="metric-icon blue" data-icon="grid"></span>
      <div><strong>48</strong><small>Connected facilities</small></div>
    </div>
    <div><span class="metric-icon coral" data-icon="activity"></span>
      <div><strong>12</strong><small>Emergency capable</small></div>
    </div>
    <div><span class="metric-icon teal" data-icon="device"></span>
      <div><strong>167</strong><small>Institutional devices</small></div>
    </div>
    <div><span class="metric-icon violet" data-icon="video"></span>
      <div><strong>31</strong><small>Remote support enabled</small></div>
    </div>
  </div>
  <div class="facility-map-panel panel">
    <div class="facility-map-copy"><span class="eyebrow">LOCATION-BASED DIRECTORY</span>
      <h3>Care coverage across Tanzania</h3>
      <p>Select a facility to review cardiac capability, distance, contact information, institutional devices and current referral load.</p>
      <div class="facility-map-legend"><span><i class="hospital"></i>Hospital</span><span><i class="centre"></i>Medical centre</span><span><i class="dispensary"></i>Dispensary</span></div>
    </div>
    <div class="tz-network-map"><span style="--x:71%;--y:76%">Dar</span><span style="--x:43%;--y:19%">Arusha</span><span style="--x:50%;--y:51%">Dodoma</span><span style="--x:23%;--y:35%">Mwanza</span><span style="--x:63%;--y:62%">Morogoro</span></div>
  </div>
  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide"><span data-icon="search"></span><input id="facilitySearch" placeholder="Search facility, region or service"></div><select class="control-select" id="facilityType">
        <option value="all">All facility types</option>
        <option>Hospital</option>
        <option>Medical centre</option>
        <option>Dispensary</option>
      </select><select class="control-select">
        <option>Nearest first</option>
        <option>Emergency capable</option>
        <option>Most devices</option>
      </select>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Facility</th>
            <th>Type / region</th>
            <th>Capabilities</th>
            <th>Devices</th>
            <th>Specialist support</th>
            <th>Referral status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="facilityNetworkRows"></tbody>
      </table>
    </div>
  </article>
</section>