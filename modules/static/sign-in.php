<body class=" d-flex flex-column bg-white">
	<!-- <script src="./dist/js/demo-theme.min.js?1738096682"></script> -->
	<div class="row g-0 flex-fill">
		<div class="col-12 col-lg-6 col-xl-4 border-top-wide border-primary d-flex flex-column justify-content-center">
			<div class="container container-tight my-5 px-lg-5">
				<div class="text-center mb-4">
					<a href="." class="navbar-brand navbar-brand-autodark">
						<img src="" id="adecareLogo" alt="logo" width="200" height="200">
					</a>
				</div>
				<h2 class="h3 text-center mb-3">
					Login to your account
				</h2>
				<div class="mb-3">
					<label class="form-label">Email Address</label>
					<input type="email" class="form-control" id="email" placeholder="Enter Email Address" autocomplete="off">
				</div>
				<div class="mb-2">
					<label class="form-label">
						Password
						<span class="form-label-description">
							<a href="./forgot-password">I forgot password</a>
						</span>
					</label>
					<div class="input-group input-group-flat">
						<input type="password" class="form-control" id="password" placeholder="Your password" autocomplete="off">
						<span class="input-group-text">
							<a href="#" class="link-secondary" title="Show password" data-bs-toggle="tooltip">
								<!-- Download SVG icon from http://tabler.io/icons/icon/eye -->
								<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-1">
									<path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
									<path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" />
								</svg>
							</a>
						</span>
					</div>
				</div>
				<div class="form-footer">
					<button onclick="signIn();" class="btn btn-primary w-100">Sign in</button>
				</div>
			</div>
		</div>
		<div class="col-12 col-lg-6 col-xl-8 d-none d-lg-block">
			<!-- Photo -->
			<div class="bg-cover h-100 min-vh-100 random-bg-image" ></div>
		</div>
	</div>

	<form action="<?php echo $siteUrl; ?>config/session.php" method="post" id="hiddenForm">
		<input type="hidden" id="token" name="token">
		<input type="hidden" id="loginUserId" name="loginUserId">
		<input type="hidden" id="loginUserRole" name="loginUserRole">
		<input type="hidden" id="loginUserName" name="loginUserName">
		<input type="hidden" id="roleName" name="roleName">
		<input type="hidden" id="hospitalId" name="hospitalId">
	</form>
</body>