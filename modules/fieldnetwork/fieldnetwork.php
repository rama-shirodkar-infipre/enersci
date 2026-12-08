<?php /* fieldnetwork module content */ ?>
<section class="page active" id="page-fieldnetwork">
  <div class="page-head">
    <div><span class="eyebrow">FIELD NETWORK GOVERNANCE</span>
      <h2>Agent & driver onboarding</h2>
      <p>Identity, documentation and dual-control approval for authorised field and patient-transport personnel.</p>
    </div>
    <div class="head-actions"><button class="secondary-btn demo-action" data-message="Onboarding register exported">Export register</button><button class="primary-small" data-field-register="agent"><span data-icon="plus"></span> Register agent</button></div>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="approval-flow">
    <div class="done"><i>1</i><strong>Application</strong><small>Identity & contact</small></div><b></b>
    <div class="done"><i>2</i><strong>Documents</strong><small>Upload & validate</small></div><b></b>
    <div><i>3</i><strong>Agent review</strong><small>Drivers only</small></div><b></b>
    <div><i>4</i><strong>ENERSCI approval</strong><small>Final activation</small></div>
  </div>
  <div class="field-tabs" id="fieldTabs"><button class="active" data-field-type="all">All applications</button><button data-field-type="Agent">Agents</button><button data-field-type="Driver">Drivers</button><button data-field-type="Attention">Needs attention</button><button data-field-register="driver">+ Register driver</button></div>
  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide"><span data-icon="search"></span><input id="fieldSearch" placeholder="Search applicant, ID, agent, region or document"></div><button class="filter-btn"><span data-icon="filter"></span> Approval stage</button>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Applicant</th>
            <th>Type / region</th>
            <th>Sponsor / agent</th>
            <th>Documents</th>
            <th>Agent approval</th>
            <th>ENERSCI approval</th>
            <th>Updated</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="fieldRows"></tbody>
      </table>
    </div>
  </article>
</section>