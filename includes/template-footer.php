<?php if (($templatePage ?? '') === 'sign-in') { ?>
<script>window.siteUrl = <?php echo json_encode($siteUrl); ?>; window.apiCallUrl = <?php echo json_encode($apiCallUrl); ?>;</script>
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
<?php $templateJsFile = !empty($pageJsPath) ? __DIR__ . '/../' . $pageJsPath : null; $templateJsVersion = $templateJsFile && is_file($templateJsFile) ? filemtime($templateJsFile) : time(); ?>
<script src="<?php echo htmlspecialchars($siteUrl . $pageJsPath . '?v=' . $templateJsVersion, ENT_QUOTES, 'UTF-8'); ?>"></script>
<script src="<?php echo htmlspecialchars($siteUrl . 'assets/js/platform-i18n.js?v=' . filemtime(__DIR__ . '/../assets/js/platform-i18n.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
</body>
</html>
<?php } else { ?>
<div class="toast" id="toast"><span data-icon="check"></span><div><strong id="toastTitle">Done</strong><small id="toastMessage">Your action was completed.</small></div></div>
<div class="backdrop" id="backdrop"></div>
<script>
  window.siteUrl = <?php echo json_encode($siteUrl); ?>;
  window.apiCallUrl = <?php echo json_encode($apiCallUrl); ?>;
  window.apiToken = <?php echo json_encode($_SESSION['token'] ?? ''); ?>;
</script>
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/js/select2.min.js"></script>
<script src="<?php echo htmlspecialchars($siteUrl . 'assets/js/ener-shell.js?v=' . filemtime(__DIR__ . '/../assets/js/ener-shell.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
<script src="<?php echo htmlspecialchars($siteUrl . 'assets/js/platform-i18n.js?v=' . filemtime(__DIR__ . '/../assets/js/platform-i18n.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
<script>
document.querySelectorAll('.reveal-on-scroll').forEach((element) => element.classList.add('visible'));
document.querySelectorAll('[data-count]').forEach((element) => {
  element.textContent = Number(element.dataset.count).toLocaleString();
});
</script>
<?php if (!empty($pageJsPath) && is_file(__DIR__ . '/../' . $pageJsPath)) { ?>
<script src="<?php echo htmlspecialchars($siteUrl . $pageJsPath . '?v=' . filemtime(__DIR__ . '/../' . $pageJsPath), ENT_QUOTES, 'UTF-8'); ?>"></script>
<?php } ?>
<script src="<?php echo htmlspecialchars($siteUrl . 'assets/js/module-access.js?v=' . filemtime(__DIR__ . '/../assets/js/module-access.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
</body>
</html>
<?php } ?>
