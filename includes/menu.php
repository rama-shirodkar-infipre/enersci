
<div class="collapse navbar-collapse" id="navbar-menu">
    <div class="navbar">
        <div class="container-xl">
            <div class="row flex-fill align-items-center">
                <div class="col">
                    <ul class="navbar-nav">
                        <?php
                        foreach ($menuData as $key => $value) {
                            if (empty($value['children'])) {
                        ?>
                                <li class="nav-item <?php echo $value['module_url']==$pageType?'active':''; ?>">
                                    <a class="nav-link" href="<?php echo $siteUrl . "" . $value['module_url']; ?>">
                                        <span class="nav-link-icon d-md-none d-lg-inline-block">
                                            <?php echo $value['svg_icon']; ?>
                                        </span>
                                        <span class="nav-link-title">
                                            <?php echo $value['module_name']; ?>
                                        </span>
                                    </a>
                                </li>
                            <?php
                            } else {
                            ?>
                                <li class="nav-item dropdown <?php 
                                if ($pageType != '') {
                                    echo $value['module_url']==$pageType || in_array($pageType, array_column($value['children'], 'module_url')) ? 'active' : '';
                                }
                                 ?>">
                                    <a class="nav-link dropdown-toggle" href="#navbar-extra" data-bs-toggle="dropdown"
                                        data-bs-auto-close="outside" role="button" aria-expanded="false">
                                        <span class="nav-link-icon d-md-none d-lg-inline-block">
                                            <?php echo $value['svg_icon']; ?>
                                        </span>
                                        <span class="nav-link-title">
                                            <?php echo $value['module_name']; ?>
                                        </span>
                                    </a>
                                    <div class="dropdown-menu">
                                        <div class="dropdown-menu-columns">
                                            <div class="dropdown-menu-column">
                                                <?php
                                                foreach ($value['children'] as $key => $valueChildren) {
                                                ?>
                                                    <a class="dropdown-item <?php echo $valueChildren['module_url']==$pageType?'active':''; ?>" href="<?php echo $siteUrl . "" . $valueChildren['module_url']; ?>">
                                                        <?php echo $valueChildren['module_name']; ?>
                                                    </a>
                                                <?php
                                                }
                                                ?>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            <?php
                            }
                            ?>
                        <?php
                        }
                        ?>
                    </ul>
                </div>
            </div>
        </div>
    </div>
</div>