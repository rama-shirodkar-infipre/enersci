<body class=" layout-fluid">
    <script src="<?php echo $siteUrl; ?>/assets/dist/js/demo-theme.min.js?1738096685"></script>
    <div class="page">
        <!-- Navbar -->
        <header class="navbar navbar-expand-md d-print-none">
            <div class="container-xl">
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbar-menu"
                    aria-controls="navbar-menu" aria-expanded="false" aria-label="Toggle navigation">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="navbar-brand navbar-brand-autodark d-none-navbar-horizontal pe-0 pe-md-3">
                    <a href="."><img src="" alt="logo" width="80" height="70" id="adecareLogo">
                    </a>
                </div>
                <div class="navbar-nav flex-row order-md-last">

                    <div class="d-none d-md-flex">
                        <?php
                        if ($loginRoleId == 4) {
                        ?>
                            <div class="nav-item dropdown d-none d-md-flex">
                                <a href="#" class="nav-link px-0" data-bs-toggle="dropdown" tabindex="-1" aria-label="Show notifications" data-bs-auto-close="outside" aria-expanded="false">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-1">
                                        <path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6"></path>
                                        <path d="M9 17v1a3 3 0 0 0 6 0v-1"></path>
                                    </svg>
                                    <span class="badge bg-red"></span>
                                </a>
                                <div class="dropdown-menu dropdown-menu-arrow dropdown-menu-end dropdown-menu-card" style="width: 350px;">
                                    <div class="card" style="height: 400px; display: flex; flex-direction: column;">
                                        <div class="card-header d-flex">
                                            <h3 class="card-title">Notifications</h3>
                                            <button type="button" class="btn-close ms-auto" onclick="closeDropdown(this)"></button>

                                        </div>
                                        <div class="list-group list-group-flush list-group-hoverable flex-grow-1 overflow-auto">
                                            <!-- If no notifications, show this -->
                                        </div>
                                        <div class="card-body border-top">
                                            <div class="row">
                                                <div class="col">
                                                    <a href="<?php echo $siteUrl; ?>notifications" class="btn btn-2 w-100">Show all</a>
                                                </div>
                                                <div class="col">
                                                    <a href="javascript:;" class="btn btn-2 w-100">Mark all as read</a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        <?php
                        }
                        ?>
                        <a href="?theme=dark" class="nav-link px-0 hide-theme-dark" title="Enable dark mode"
                            data-bs-toggle="tooltip" data-bs-placement="bottom">
                            <!-- Download SVG icon from http://tabler.io/icons/icon/moon -->
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                                class="icon icon-1">
                                <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z" />
                            </svg>
                        </a>
                        <a href="?theme=light" class="nav-link px-0 hide-theme-light" title="Enable light mode"
                            data-bs-toggle="tooltip" data-bs-placement="bottom">
                            <!-- Download SVG icon from http://tabler.io/icons/icon/sun -->
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                                class="icon icon-1">
                                <path d="M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />
                                <path
                                    d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7" />
                            </svg>
                        </a>
                    </div>
                    <div class="nav-item dropdown">
                        <a href="#" class="nav-link d-flex lh-1 text-reset p-0" data-bs-toggle="dropdown"
                            aria-label="Open user menu">
                            <span class="avatar avatar-sm" style="background-image: url(./assets/images/default_images/noprofile.jpeg)"></span>
                            <div class="d-none d-xl-block ps-2">
                                <div><?php echo $_SESSION['loginUserName']; ?></div>
                                <div class="mt-1 small text-secondary"><?php echo $_SESSION['roleName']; ?></div>
                            </div>
                        </a>
                        <div class="dropdown-menu dropdown-menu-end dropdown-menu-arrow">
                            <?php if ($_SESSION['loginUserRole'] == 4) { ?>
                                <a href="<?php echo $siteUrl; ?>profile" class="dropdown-item">Profile</a>
                            <?php } ?>
                            <a href="<?php echo $siteUrl; ?>login-change-password" class="dropdown-item">Change Password</a>
                            <a href="javascript:;" onclick="logout()" class="dropdown-item">Logout</a>
                        </div>
                    </div>
                </div>
            </div>
        </header>
        <header class="navbar-expand-md">
            <?php include "menu.php"; ?>
        </header>
        <!--div id="loading">
            <div class="spinner"></div>
        </div-->