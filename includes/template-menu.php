<?php
$sidebarGroups = [];
foreach ($sidebarVisibleModules ?? [] as $sidebarModule) {
    $groupName = trim((string) ($sidebarModule['nav_group'] ?? '')) ?: 'MODULES';
    $sidebarGroups[$groupName][] = $sidebarModule;
}
$sidebarPermissionData = $sidebarPermissionData ?? null;
$sidebarPermissionJson = json_encode($sidebarPermissionData, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES);
$sidebarPermissionJson = $sidebarPermissionJson === false ? 'null' : $sidebarPermissionJson;
$sidebarDisplayName = (string) ($_SESSION['loginUserName'] ?? 'User');
$sidebarInitials = strtoupper(substr(preg_replace('/[^\pL\pN]/u', '', $sidebarDisplayName) ?: 'U', 0, 2));
?>
<aside class="sidebar" id="sidebar">
  <div class="side-brand"><span class="side-brand-logo"><img src="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>assets/images/enersci-logo.jpeg" alt="ENERSCI"></span><div><strong>ENERSCI</strong><small>Cardiac Care</small></div><button class="close-side" id="closeSide" type="button" aria-label="Close navigation menu">×</button></div>
  <div class="live-chip"><i></i> Platform operational</div>
  <nav id="nav" data-active-page="<?php echo htmlspecialchars($templateActivePage ?? 'dashboard', ENT_QUOTES, 'UTF-8'); ?>" aria-busy="false">
    <?php if (!empty($sidebarPermissionLoadFailed)): ?>
      <span class="nav-label">Could not load modules</span>
    <?php elseif (empty($sidebarGroups)): ?>
      <span class="nav-label">No modules assigned</span>
    <?php else: ?>
      <?php foreach ($sidebarGroups as $sidebarGroupName => $sidebarModules): ?>
        <span class="nav-label"><?php echo htmlspecialchars($sidebarGroupName, ENT_QUOTES, 'UTF-8'); ?></span>
        <?php foreach ($sidebarModules as $sidebarModule): ?>
          <?php $sidebarPageKey = (string) $sidebarModule['page_key']; ?>
          <a class="nav-item<?php echo $sidebarPageKey === ($templateActivePage ?? '') ? ' active' : ''; ?>" data-page="<?php echo htmlspecialchars($sidebarPageKey, ENT_QUOTES, 'UTF-8'); ?>" href="<?php echo htmlspecialchars($siteUrl . rawurlencode($sidebarPageKey), ENT_QUOTES, 'UTF-8'); ?>" aria-current="<?php echo $sidebarPageKey === ($templateActivePage ?? '') ? 'page' : 'false'; ?>"><span data-icon="<?php echo htmlspecialchars((string) ($sidebarModule['icon_name'] ?? 'grid'), ENT_QUOTES, 'UTF-8'); ?>"></span><?php echo htmlspecialchars((string) $sidebarModule['display_name'], ENT_QUOTES, 'UTF-8'); ?></a>
        <?php endforeach; ?>
      <?php endforeach; ?>
    <?php endif; ?>
  </nav>
  <div class="side-profile"><div class="avatar"><?php echo htmlspecialchars($sidebarInitials, ENT_QUOTES, 'UTF-8'); ?></div><div><strong><?php echo htmlspecialchars($sidebarDisplayName, ENT_QUOTES, 'UTF-8'); ?></strong><small><?php echo htmlspecialchars($_SESSION['roleName'] ?? 'Platform user', ENT_QUOTES, 'UTF-8'); ?></small></div><button id="signOutBtn" class="side-sign-out" type="button" aria-label="Sign out"><span data-icon="arrow"></span><b>Sign out</b></button></div>
</aside>
<script>window.modulePermissionData = <?php echo $sidebarPermissionJson; ?>;</script>
