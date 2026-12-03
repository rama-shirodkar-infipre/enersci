<footer class="footer footer-transparent d-print-none">
    <div class="container-xl">
        <div class="row text-center align-items-center flex-row-reverse">
            <div class="col-lg-auto ms-lg-auto">
                <ul class="list-inline list-inline-dots mb-0">
                    <li class="list-inline-item"><a href="<?php echo $siteUrl; ?>support" target="_blank" class="link-secondary" rel="noopener">Support </a></li>
                    <li class="list-inline-item"><a href="<?php echo $siteUrl; ?>privacy-policy" target="_blank" class="link-secondary" rel="noopener">Privacy Policy</a></li>
                    <li class="list-inline-item">
                        <a href="<?php echo $siteUrl; ?>terms-and-conditions" target="_blank" class="link-secondary" rel="noopener">Terms and conditions</a>
                    </li>
                </ul>
            </div>
            <div class="col-12 col-lg-auto mt-3 mt-lg-0">
                <ul class="list-inline list-inline-dots mb-0">
                    <li class="list-inline-item">
                        Copyright &copy; 2025
                        <a href="https://gpitg.co.tz/" target="_blank" class="link-secondary">GPITG</a>.
                        All rights reserved.
                    </li>
                    <li class="list-inline-item">
                        <a href="./changelog.html" class="link-secondary" rel="noopener">
                            v1.0.0
                        </a>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</footer>
<!-- Libs JS -->
<script src="<?php echo $siteUrl; ?>assets/dist/libs/apexcharts/dist/apexcharts.min.js?1738096685" defer></script>
<script src="<?php echo $siteUrl; ?>assets/dist/libs/jsvectormap/dist/jsvectormap.min.js?1738096685" defer></script>
<script src="<?php echo $siteUrl; ?>assets/dist/libs/jsvectormap/dist/maps/world.js?1738096685" defer></script>
<script src="<?php echo $siteUrl; ?>assets/dist/libs/jsvectormap/dist/maps/world-merc.js?1738096685" defer></script>
<!-- Tabler Core -->
<script src="<?php echo $siteUrl; ?>assets/dist/js/tabler.min.js?1738096685" defer></script>
<script src="<?php echo $siteUrl; ?>assets/dist/js/demo.min.js?1738096685" defer></script>
<!-- Add jQuery CDN (add this in the <head> section or just before the closing </body> tag) -->
<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
<script src="https://cdn.datatables.net/1.13.6/js/jquery.dataTables.min.js"></script>
<script src="<?php echo $siteUrl; ?>assets/js/toast/toastr.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/tom-select@latest/dist/js/tom-select.complete.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11.7.3/dist/sweetalert2.min.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.8.1/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.8.1/firebase-messaging-compat.js"></script>

<script
    src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    crossorigin=""></script>


<script>
    var siteUrl = '<?= $siteUrl; ?>';
    var apiCallUrl = '<?= $apiCallUrl; ?>';
    var mediaPath = '<?= $mediaPath; ?>';
    var loginRoleId = '<?= isset($loginRoleId) ? $loginRoleId : ''; ?>';
    var get_user_for_approval = '<?= isset($get_user_for_approval_id) ? $get_user_for_approval_id : ''; ?>';
    var loginUserId = '<?= isset($_SESSION['loginUserId']) ? $_SESSION['loginUserId'] : ''; ?>';
    var authorisedTokens = '<?= isset($token_value) ? $token_value : ''; ?>';
</script>
<script src="<?php echo $siteUrl; ?>assets/js/request.js"></script>
<script src="<?php echo $siteUrl; ?>assets/js/custom.js"></script>

<?php
if (isset($pageJsPath)) { ?>
    <script src="<?php echo  $siteUrl . $pageJsPath; ?>"></script>
<?php
}
?>
</body>

</html>