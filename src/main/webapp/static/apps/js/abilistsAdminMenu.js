/**
 * Vanilla admin sidebar menu replacing metisMenu and sb-admin-2.js.
 */
(function() {
	/**
	 * Toggle a second-level admin menu.
	 *
	 * @param parentLi parent list item
	 * @param open whether the submenu should be visible
	 */
	function setSubMenuOpen(parentLi, open) {
		var subMenu = parentLi ? parentLi.querySelector(':scope > ul') : null;
		if (!parentLi || !subMenu) {
			return;
		}
		if (open) {
			parentLi.classList.add('active');
			subMenu.classList.add('in');
			subMenu.style.display = 'block';
		} else {
			parentLi.classList.remove('active');
			subMenu.classList.remove('in');
			subMenu.style.display = 'none';
		}
	}

	/**
	 * Initialize the admin side menu.
	 */
	function initAdminSideMenu() {
		console.log("abilistsAdminMenu.js::initAdminSideMenu::Init admin side menu.");
		var sideMenu = document.getElementById('side-menu');
		if (!sideMenu) {
			return;
		}
		qsa(':scope > li', sideMenu).forEach(function(parentLi) {
			var trigger = parentLi.querySelector(':scope > a');
			var subMenu = parentLi.querySelector(':scope > ul');
			if (!trigger || !subMenu) {
				return;
			}
			var hasActiveChild = !!subMenu.querySelector('a.active');
			setSubMenuOpen(parentLi, hasActiveChild || parentLi.classList.contains('active'));
			trigger.addEventListener('click', function(e) {
				if (trigger.getAttribute('href') === '#') {
					e.preventDefault();
				}
				var willOpen = subMenu.style.display === 'none' || subMenu.style.display === '';
				qsa(':scope > li', sideMenu).forEach(function(otherLi) {
					if (otherLi !== parentLi) {
						setSubMenuOpen(otherLi, false);
					}
				});
				setSubMenuOpen(parentLi, willOpen);
			});
		});
	}

	/**
	 * Keep the admin page wrapper height and mobile collapse in sync.
	 */
	function resizeAdminLayout() {
		var topOffset = 50;
		var width = window.innerWidth > 0 ? window.innerWidth : screen.width;
		var collapse = document.querySelector('div.navbar-collapse');
		if (width < 768) {
			if (collapse) {
				collapse.classList.add('collapse');
			}
			topOffset = 100;
		} else if (collapse) {
			collapse.classList.remove('collapse');
		}
		var height = (window.innerHeight > 0 ? window.innerHeight : screen.height) - 1;
		height = height - topOffset;
		if (height < 1) {
			height = 1;
		}
		var pageWrapper = document.getElementById('page-wrapper');
		if (pageWrapper && height > topOffset) {
			pageWrapper.style.minHeight = height + 'px';
		}
	}

	onReady(function() {
		initAdminSideMenu();
		resizeAdminLayout();
		window.addEventListener('resize', resizeAdminLayout);
		window.addEventListener('load', resizeAdminLayout);
	});
})();
