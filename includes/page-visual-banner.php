<?php
$bannerPages = [
  'dashboard' => ['Operational overview', 'A single workspace for cardiac care activity, network health and work that needs attention.', ['Review network health', 'Check care activity', 'Open priority work']],
  'analytics' => ['Network intelligence', 'Explore service demand, clinical activity and performance trends across the care network.', ['Choose a reporting period', 'Review key trends', 'Export findings']],
  'patients' => ['Patient record workspace', 'Search a patient, open the complete profile, then use history for every accountable change.', ['Search patient', 'Open profile', 'Review history']],
  'cardiologists' => ['Cardiologist workspace', 'Review credentials, availability and clinical activity before assigning care.', ['Find a specialist', 'Review credentials', 'Manage availability']],
  'ecg' => ['ECG monitoring workspace', 'Follow live recordings, device connectivity and signal quality across the network.', ['Review live signals', 'Check device status', 'Open a recording']],
  'consultations' => ['Consultation operations', 'Track requests from triage and assignment through the clinical report.', ['Review incoming requests', 'Assign a cardiologist', 'Track completion']],
  'emergency' => ['Emergency response workspace', 'Coordinate alerts, specialist response and facility referrals with a clear case history.', ['Review active alerts', 'Coordinate response', 'Record handover']],
  'specialists' => ['Specialist network', 'Find specialist expertise and review service coverage across regions.', ['Search expertise', 'Review coverage', 'Connect a specialist']],
  'payments' => ['Payment operations', 'Review transactions, payment status and settlement activity for care services.', ['Review transactions', 'Resolve exceptions', 'Export activity']],
  'reports' => ['Clinical report governance', 'Clinical reports have a dedicated medical-document view with ECG, findings and signature evidence.', ['Open report', 'Review finding', 'Verify delivery']],
  'notifications' => ['Communications workspace', 'Review platform messages and delivery activity across care teams.', ['Review messages', 'Check delivery', 'Manage preferences']],
  'support' => ['Support operations', 'Organize requests and follow each issue through to resolution.', ['Review open requests', 'Assign an owner', 'Track resolution']],
  'facilities' => ['Facility network workspace', 'Review facility capabilities, device coverage and referral readiness.', ['Find a facility', 'Review capabilities', 'Coordinate referrals']],
  'fieldnetwork' => ['Field network workspace', 'Coordinate agents and drivers supporting care delivery across regions.', ['Review assignments', 'Check coverage', 'Track activity']],
  'users' => ['Identity and access', 'Manage users against the role-permission matrix and verify least-privilege access.', ['Review user', 'Check role', 'Confirm scope']],
  'infrastructure' => ['Infrastructure workspace', 'Monitor connected devices, facility systems and service availability.', ['Review device status', 'Check connectivity', 'Resolve exceptions']],
  'settings' => ['Platform governance workspace', 'Manage platform configuration, security controls and audit activity.', ['Review configuration', 'Manage controls', 'Inspect audit history']]
];
$pageKey = $templateActivePage ?? 'dashboard';
$banner = $bannerPages[$pageKey] ?? $bannerPages['dashboard'];
$bannerIcons = ['dashboard' => 'grid', 'analytics' => 'chart', 'patients' => 'users', 'cardiologists' => 'stethoscope', 'ecg' => 'activity', 'consultations' => 'video', 'emergency' => 'activity', 'specialists' => 'stethoscope', 'payments' => 'wallet', 'reports' => 'file', 'notifications' => 'bell', 'support' => 'support', 'facilities' => 'grid', 'fieldnetwork' => 'users', 'users' => 'users', 'infrastructure' => 'device', 'settings' => 'settings'];
?>
<section class="page-visual-banner" aria-label="<?php echo htmlspecialchars($banner[0], ENT_QUOTES, 'UTF-8'); ?>">
  <div class="page-banner-copy">
    <span class="page-banner-icon" data-icon="<?php echo htmlspecialchars($bannerIcons[$pageKey] ?? 'grid', ENT_QUOTES, 'UTF-8'); ?>"></span>
    <div>
      <strong><?php echo htmlspecialchars($banner[0], ENT_QUOTES, 'UTF-8'); ?></strong>
      <p><?php echo htmlspecialchars($banner[1], ENT_QUOTES, 'UTF-8'); ?></p>
      <div class="page-banner-steps">
        <?php foreach ($banner[2] as $index => $step) { ?><span><?php echo ($index + 1) . '. ' . htmlspecialchars($step, ENT_QUOTES, 'UTF-8'); ?></span><?php } ?>
      </div>
    </div>
  </div>
  <div class="page-help-card">
    <span data-icon="support"></span>
    <div><strong>Quick operating flow</strong>
      <p><?php foreach ($banner[2] as $index => $step) { echo ($index + 1) . '. ' . htmlspecialchars($step, ENT_QUOTES, 'UTF-8') . '<br>'; } ?><button type="button" data-message="Workspace guidance opened">Detailed guidance &rarr;</button></p>
    </div>
  </div>
</section>
