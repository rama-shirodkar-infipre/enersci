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
  <div class="approval-flow"><div class="done"><i>1</i><strong>Application</strong><small>Identity & contact</small></div><b></b><div class="done"><i>2</i><strong>Documents</strong><small>Upload & validate</small></div><b></b><div><i>3</i><strong>Agent review</strong><small>Drivers only</small></div><b></b><div><i>4</i><strong>ENERSCI approval</strong><small>Final activation</small></div></div>
  <div class="field-tabs" id="fieldTabs"><button class="active" data-field-type="all">All applications</button><button data-field-type="Agent">Agents</button><button data-field-type="Driver">Drivers</button><button data-field-type="Attention">Needs attention</button><button data-field-register="driver">+ Register driver</button></div>
  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide"><span data-icon="search"></span><input id="fieldSearch" type="search" placeholder="Search applicant, ID, agent, region or document"></div><div class="field-stage-control"><button class="filter-btn" type="button" id="fieldStageToggle" aria-expanded="false"><span data-icon="filter"></span> Approval stage</button><select class="control-select" id="fieldStageFilter" aria-label="Filter application stage" hidden><option value="">All approval stages</option><option value="draft">Draft</option><option value="agent_review">Agent review</option><option value="final_review">ENERSCI review</option><option value="needs_information">Needs information</option><option value="rejected">Rejected</option><option value="approved">Approved</option></select></div>
    </div>
    <div class="login-error" id="fieldListError" role="alert"></div>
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
    <div class="table-toolbar"><small id="fieldPaginationLabel" class="profile-note"></small><div class="row-actions"><button class="secondary-btn" type="button" id="fieldPrevious" disabled>Previous</button><button class="secondary-btn" type="button" id="fieldNext" disabled>Next</button></div></div>
  </article>
</section>

<div class="record-modal field-network-modal" id="fieldNetworkModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="fieldModalTitle">
  <div class="record-shell">
    <header class="record-head"><div><span class="eyebrow" id="fieldModalEyebrow">FIELD APPLICATION</span><h2 id="fieldModalTitle"></h2><p id="fieldModalSubtitle"></p></div><button type="button" id="closeFieldModal" aria-label="Close">&times;</button></header>
    <main class="record-content" id="fieldModalContent"></main>
    <footer class="record-foot" id="fieldModalFooter"></footer>
  </div>
</div>
