/**
 * Vanilla autocomplete replacing jQuery UI autocomplete.
 */
(function() {
	function closeMenu(input) {
		if (input && input._autocompleteMenu && input._autocompleteMenu.parentNode) {
			input._autocompleteMenu.parentNode.removeChild(input._autocompleteMenu);
		}
		if (input) {
			input._autocompleteMenu = null;
		}
	}

	/**
	 * Show autocomplete items under an input.
	 *
	 * @param input input element
	 * @param items result items
	 * @param options render and select callbacks
	 */
	window.showAutocomplete = function(input, items, options) {
		console.log("abilistsAutocomplete.js::showAutocomplete::Show autocomplete.");
		options = options || {};
		closeMenu(input);
		if (!input || !items || items.length < 1) {
			return;
		}
		var menu = document.createElement('ul');
		menu.className = 'abilists-autocomplete';
		for (var i = 0; i < items.length; i++) {
			(function(item) {
				var li = document.createElement('li');
				if (typeof options.renderItem === 'function') {
					options.renderItem(li, item);
				} else {
					li.textContent = item.label || item.value || '';
				}
				li.addEventListener('mousedown', function(e) {
					e.preventDefault();
					if (typeof options.select === 'function') {
						options.select(item);
					}
					closeMenu(input);
				});
				menu.appendChild(li);
			})(items[i]);
		}
		document.body.appendChild(menu);
		var rect = input.getBoundingClientRect();
		menu.style.left = (rect.left + window.scrollX) + 'px';
		menu.style.top = (rect.bottom + window.scrollY) + 'px';
		menu.style.minWidth = rect.width + 'px';
		input._autocompleteMenu = menu;
	};

	window.closeAutocomplete = closeMenu;

	window.isAutocompleteVisible = function(input) {
		return !!(input && input._autocompleteMenu);
	};

	document.addEventListener('mousedown', function(e) {
		qsa('.abilists-autocomplete').forEach(function(menu) {
			if (!menu.contains(e.target)) {
				if (menu.parentNode) {
					menu.parentNode.removeChild(menu);
				}
			}
		});
	});
})();
