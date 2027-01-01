/**
 * Vanilla DOM helpers for Abilists pages.
 */

function qs(selector, root) {
	return (root || document).querySelector(selector);
}

function qsa(selector, root) {
	return Array.prototype.slice.call((root || document).querySelectorAll(selector));
}

function byId(id) {
	if (!id) {
		return null;
	}
	if (typeof id !== 'string') {
		return id;
	}
	return document.getElementById(id.replace(/^#/, ''));
}

/**
 * Resolve a Bootstrap 5 modal instance.
 *
 * @param idOrEl modal element id or element
 * @returns modal instance or null
 */
function getModalInstance(idOrEl) {
	var el = byId(idOrEl);
	if (!el || !window.bootstrap || !bootstrap.Modal) {
		return null;
	}
	return bootstrap.Modal.getOrCreateInstance(el);
}

var modalReturnFocusEl = null;

/**
 * Remember the focused element before a modal opens.
 */
function rememberModalReturnFocus() {
	var active = document.activeElement;
	if (active && active !== document.body && active !== document.documentElement) {
		modalReturnFocusEl = active;
	}
}

/**
 * Move focus out of a closing modal before aria-hidden is applied.
 *
 * @param modalEl modal element
 */
function releaseModalFocus(modalEl) {
	console.log("abilistsDom.js::releaseModalFocus::Move focus out of the closing modal.");
	var active = document.activeElement;
	if (modalEl && active && modalEl.contains(active) && typeof active.blur === 'function') {
		active.blur();
	}
	if (modalReturnFocusEl && document.body.contains(modalReturnFocusEl) && typeof modalReturnFocusEl.focus === 'function') {
		try {
			modalReturnFocusEl.focus();
		} catch (e) {
			console.log("abilistsDom.js::releaseModalFocus::Return focus was skipped.");
		}
	}
	modalReturnFocusEl = null;
}

document.addEventListener('hide.bs.modal', function(event) {
	releaseModalFocus(event.target);
});

/**
 * Raise a newly opened modal above any modal that is already open.
 *
 * @param modalEl modal element
 */
function stackOpenModal(modalEl) {
	console.log("abilistsDom.js::stackOpenModal::Raise the newly opened modal.");
	var openCount = document.querySelectorAll('.modal.show').length;
	var zIndex = 1055 + (openCount * 20);
	modalEl.style.zIndex = String(zIndex);
}

/**
 * Place the latest backdrop under the latest modal and above earlier modals.
 *
 * @param modalEl modal element
 */
function stackOpenModalBackdrop(modalEl) {
	console.log("abilistsDom.js::stackOpenModalBackdrop::Place the latest modal backdrop.");
	var backdrops = document.querySelectorAll('.modal-backdrop');
	if (!backdrops.length) {
		return;
	}
	var modalZ = parseInt(modalEl.style.zIndex || '1055', 10);
	backdrops[backdrops.length - 1].style.zIndex = String(modalZ - 5);
}

/**
 * Keep the page in modal mode while another modal is still open.
 *
 * @param modalEl modal element
 */
function restoreOpenModalState(modalEl) {
	console.log("abilistsDom.js::restoreOpenModalState::Keep the remaining modal open.");
	if (modalEl) {
		modalEl.style.zIndex = '';
	}
	if (document.querySelector('.modal.show')) {
		document.body.classList.add('modal-open');
	}
}

document.addEventListener('show.bs.modal', function(event) {
	stackOpenModal(event.target);
});
document.addEventListener('shown.bs.modal', function(event) {
	stackOpenModalBackdrop(event.target);
});
document.addEventListener('hidden.bs.modal', function(event) {
	restoreOpenModalState(event.target);
});

/**
 * Show a Bootstrap modal by id.
 *
 * @param id modal element id
 */
function showModal(id) {
	console.log("abilistsDom.js::showModal::Show modal. id=" + id);
	rememberModalReturnFocus();
	var modal = getModalInstance(id);
	if (modal) {
		modal.show();
		return;
	}
	var el = byId(id);
	if (el) {
		el.style.display = 'block';
		el.classList.add('show');
		document.body.classList.add('modal-open');
	}
}

/**
 * Hide a Bootstrap modal by id.
 *
 * @param id modal element id
 */
function hideModal(id) {
	console.log("abilistsDom.js::hideModal::Hide modal. id=" + id);
	var el = byId(id);
	releaseModalFocus(el);
	var modal = getModalInstance(id);
	if (modal) {
		modal.hide();
		return;
	}
	if (el) {
		el.style.display = 'none';
		el.classList.remove('show');
		document.body.classList.remove('modal-open');
	}
}

/**
 * Load HTML into an element.
 *
 * @param id target element id
 * @param url request url
 * @param callback called after HTML is inserted
 */
function loadHtml(id, url, callback) {
	console.log("abilistsDom.js::loadHtml::Load html. id=" + id);
	var el = byId(id);
	if (!el) {
		return;
	}
	var xhr = new XMLHttpRequest();
	xhr.open('GET', url, true);
	xhr.onreadystatechange = function() {
		if (xhr.readyState === XMLHttpRequest.DONE) {
			if (xhr.status === 200 || xhr.status === 201) {
				el.innerHTML = xhr.responseText;
				if (typeof callback === 'function') {
					callback.call(el);
				}
			} else {
				console.log("abilistsDom.js::loadHtml::error >> " + xhr.responseText);
			}
		}
	};
	xhr.send();
}

function fadeOutEl(el, duration) {
	el = byId(el);
	if (!el) {
		return;
	}
	duration = duration || 400;
	el.style.transition = 'opacity ' + duration + 'ms';
	el.style.opacity = '1';
	setTimeout(function() {
		el.style.opacity = '0';
	}, 10);
	setTimeout(function() {
		el.style.display = 'none';
	}, duration);
}

function fadeInEl(el, duration) {
	el = byId(el);
	if (!el) {
		return;
	}
	duration = duration || 400;
	el.style.display = '';
	el.style.opacity = '0';
	el.style.transition = 'opacity ' + duration + 'ms';
	setTimeout(function() {
		el.style.opacity = '1';
	}, 10);
}

function slideUpEl(el, duration) {
	el = byId(el);
	if (!el) {
		return;
	}
	duration = duration || 400;
	el.style.overflow = 'hidden';
	el.style.transition = 'height ' + duration + 'ms';
	el.style.height = el.offsetHeight + 'px';
	setTimeout(function() {
		el.style.height = '0px';
	}, 10);
	setTimeout(function() {
		el.style.display = 'none';
		el.style.height = '';
	}, duration);
}

function slideDownEl(el, duration) {
	el = byId(el);
	if (!el) {
		return;
	}
	duration = duration || 400;
	el.style.display = '';
	var height = el.scrollHeight;
	el.style.overflow = 'hidden';
	el.style.height = '0px';
	el.style.transition = 'height ' + duration + 'ms';
	setTimeout(function() {
		el.style.height = height + 'px';
	}, 10);
	setTimeout(function() {
		el.style.height = '';
		el.style.overflow = '';
	}, duration);
}

function hideEl(id) {
	var el = byId(id);
	if (el) {
		el.style.display = 'none';
	}
}

function showEl(id) {
	var el = byId(id);
	if (el) {
		el.style.display = '';
	}
}

/**
 * Show a Bootstrap 5 popover.
 *
 * @param target element or id
 */
function showPopoverEl(target) {
	var el = byId(target);
	if (!el || !window.bootstrap || !bootstrap.Popover) {
		return;
	}
	bootstrap.Popover.getOrCreateInstance(el).show();
}

/**
 * Destroy a Bootstrap 5 popover.
 *
 * @param target element or id
 */
function destroyPopoverEl(target) {
	var el = byId(target);
	if (!el || !window.bootstrap || !bootstrap.Popover) {
		return;
	}
	var popover = bootstrap.Popover.getInstance(el);
	if (popover) {
		popover.dispose();
	}
}

function onReady(fn) {
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', fn);
	} else {
		fn();
	}
}

function resolveEl(target) {
	if (!target) {
		return null;
	}
	if (typeof target === 'string') {
		if (target.charAt(0) === '#' || target.charAt(0) === '.') {
			return document.querySelector(target);
		}
		return document.getElementById(target) || document.querySelector(target);
	}
	return target;
}

function addClassEl(target, className) {
	var el = resolveEl(target);
	if (!el || !className) {
		return;
	}
	className.split(/\s+/).forEach(function(name) {
		if (name) {
			el.classList.add(name);
		}
	});
}

function removeClassEl(target, className) {
	var el = resolveEl(target);
	if (!el || !className) {
		return;
	}
	className.split(/\s+/).forEach(function(name) {
		if (name) {
			el.classList.remove(name);
		}
	});
}

function toggleClassEl(target, className) {
	var el = resolveEl(target);
	if (!el || !className) {
		return;
	}
	className.split(/\s+/).forEach(function(name) {
		if (name) {
			el.classList.toggle(name);
		}
	});
}

function slideToggleEl(target, duration) {
	var el = resolveEl(target);
	if (!el) {
		return;
	}
	if (el.style.display === 'none' || window.getComputedStyle(el).display === 'none') {
		slideDownEl(el, duration);
	} else {
		slideUpEl(el, duration);
	}
}

function insertAfterEl(newEl, target) {
	newEl = resolveEl(newEl);
	target = resolveEl(target);
	if (!newEl || !target || !target.parentNode) {
		return;
	}
	target.parentNode.insertBefore(newEl, target.nextSibling);
}

/**
 * jQuery-compatible ajax helper using XMLHttpRequest.
 *
 * @param options ajax options
 */
function postAjax(options) {
	options = options || {};
	var xhr = new XMLHttpRequest();
	var async = options.async !== false;
	xhr.open(options.type || 'POST', options.url, async);
	if (options.contentType !== false) {
		xhr.setRequestHeader('Content-Type', options.contentType || 'application/x-www-form-urlencoded; charset=UTF-8');
	}
	if (options.headers) {
		Object.keys(options.headers).forEach(function(key) {
			xhr.setRequestHeader(key, options.headers[key]);
		});
	}
	if (typeof options.beforeSend === 'function') {
		options.beforeSend(xhr, options);
	}
	xhr.onreadystatechange = function() {
		if (xhr.readyState !== XMLHttpRequest.DONE) {
			return;
		}
		var data = xhr.responseText;
		var contentType = xhr.getResponseHeader('Content-Type') || '';
		if (data && (options.dataType === 'json' || contentType.toLowerCase().indexOf('json') >= 0 || data.charAt(0) === '{' || data.charAt(0) === '[')) {
			try {
				data = JSON.parse(data);
			} catch (e) {
				console.log("abilistsDom.js::postAjax::JSON parse error");
			}
		}
		if (xhr.status === 200 || xhr.status === 201) {
			if (typeof options.success === 'function') {
				options.success(data, 'success', xhr);
			}
		} else if (typeof options.error === 'function') {
			options.error(xhr, 'error');
		}
		if (typeof options.complete === 'function') {
			options.complete(xhr, xhr.status === 200 ? 'success' : 'error');
		}
	};
	var payload = options.data;
	if (payload && typeof payload === 'object' && !(payload instanceof FormData) && typeof payload !== 'string') {
		payload = Object.keys(payload).map(function(key) {
			return encodeURIComponent(key) + '=' + encodeURIComponent(payload[key]);
		}).join('&');
	}
	xhr.send(payload);
	return xhr;
}

/**
 * Enable drag-and-drop sorting for list or table items.
 *
 * @param targetId container id or element
 * @param options sortable callbacks and item selector
 */
function initSortable(targetId, options) {
	console.log("abilistsDom.js::initSortable::Initialize sortable items.");
	var el = resolveEl(targetId);
	if (!el) {
		return;
	}
	options = options || {};
	var itemSelector = options.items || 'li, tr';
	var dragEl = null;
	var placeholder = null;
	var startItems = [];
	var startX = 0;
	var startY = 0;
	var offsetX = 0;
	var offsetY = 0;
	var dragging = false;
	var originStyle = '';
	var suppressClick = false;

	function sortableItems() {
		return qsa(itemSelector, el).filter(function(item) {
			return item !== placeholder;
		});
	}

	function markSortableItems() {
		sortableItems().forEach(function(item) {
			item.setAttribute('draggable', 'false');
			item.style.cursor = options.cursor || 'move';
		});
	}

	function findSortableItem(node) {
		while (node && node !== el) {
			if (node.nodeType === 1 && typeof node.matches === 'function' && node.matches(itemSelector) && el.contains(node)) {
				return node;
			}
			node = node.parentNode;
		}
		return null;
	}

	function shouldIgnoreStart(node) {
		while (node && node !== el) {
			if (node.nodeType === 1) {
				var tag = node.tagName;
				if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
					return true;
				}
				if (node.classList && node.classList.contains('glyphicon')) {
					return true;
				}
			}
			node = node.parentNode;
		}
		return false;
	}

	function nearestSortableItem(clientX, clientY) {
		var items = sortableItems();
		var nearest = null;
		var nearestDistance = Number.MAX_VALUE;
		items.forEach(function(item) {
			if (item === dragEl || item === placeholder) {
				return;
			}
			var rect = item.getBoundingClientRect();
			var distance = Math.abs(clientX - (rect.left + rect.width / 2)) + Math.abs(clientY - (rect.top + rect.height / 2));
			if (distance < nearestDistance) {
				nearestDistance = distance;
				nearest = item;
			}
		});
		return nearest;
	}

	function sortableUi(item) {
		return {
			item: {
				toggleClass: function(className) {
					toggleClassEl(item, className);
				}
			}
		};
	}

	function sameItemOrder(leftItems, rightItems) {
		if (leftItems.length !== rightItems.length) {
			return false;
		}
		for (var i = 0; i < leftItems.length; i++) {
			if (leftItems[i] !== rightItems[i]) {
				return false;
			}
		}
		return true;
	}

	function createPlaceholder(item) {
		var itemPlaceholder = document.createElement(item.nodeName);
		var style = window.getComputedStyle(item);
		itemPlaceholder.className = item.className;
		itemPlaceholder.style.visibility = 'hidden';
		itemPlaceholder.style.float = style.float;
		itemPlaceholder.style.width = item.offsetWidth + 'px';
		itemPlaceholder.style.height = item.offsetHeight + 'px';
		itemPlaceholder.style.margin = style.margin;
		itemPlaceholder.style.boxSizing = style.boxSizing;
		return itemPlaceholder;
	}

	function itemFromPoint(clientX, clientY) {
		var node = document.elementFromPoint(clientX, clientY);
		var item = findSortableItem(node);
		if (item && item !== dragEl && item !== placeholder) {
			return item;
		}
		return nearestSortableItem(clientX, clientY);
	}

	function movePlaceholder(clientX, clientY) {
		var item = itemFromPoint(clientX, clientY);
		if (!item || !placeholder) {
			return;
		}
		var rect = item.getBoundingClientRect();
		var dragIndex = startItems.indexOf(dragEl);
		var itemIndex = startItems.indexOf(item);
		var placeAfter;
		if (dragIndex > -1 && itemIndex > -1 && dragIndex !== itemIndex) {
			placeAfter = dragIndex < itemIndex;
		} else if (rect.width > rect.height) {
			placeAfter = clientX > rect.left + rect.width / 2;
		} else {
			placeAfter = clientY > rect.top + rect.height / 2;
		}
		if (placeAfter) {
			if (placeholder !== item.nextSibling) {
				el.insertBefore(placeholder, item.nextSibling);
			}
		} else if (placeholder.nextSibling !== item) {
			el.insertBefore(placeholder, item);
		}
	}

	function startDrag(e) {
		var rect = dragEl.getBoundingClientRect();
		dragging = true;
		suppressClick = true;
		startItems = sortableItems();
		originStyle = dragEl.getAttribute('style') || '';
		placeholder = createPlaceholder(dragEl);
		el.insertBefore(placeholder, dragEl);
		offsetX = e.clientX - rect.left;
		offsetY = e.clientY - rect.top;
		dragEl.style.position = 'fixed';
		dragEl.style.zIndex = '10000';
		dragEl.style.width = rect.width + 'px';
		dragEl.style.left = rect.left + 'px';
		dragEl.style.top = rect.top + 'px';
		dragEl.style.margin = '0';
		dragEl.style.opacity = '0.9';
		dragEl.style.pointerEvents = 'none';
		document.body.style.userSelect = 'none';
		if (typeof options.start === 'function') {
			options.start(e, sortableUi(dragEl));
		}
	}

	function finishDrag(e) {
		if (!dragEl) {
			return;
		}
		if (dragging) {
			if (placeholder && placeholder.parentNode) {
				placeholder.parentNode.insertBefore(dragEl, placeholder);
				placeholder.parentNode.removeChild(placeholder);
			}
			if (originStyle) {
				dragEl.setAttribute('style', originStyle);
			} else {
				dragEl.removeAttribute('style');
			}
			dragEl.style.cursor = options.cursor || 'move';
			document.body.style.userSelect = '';
			if (!sameItemOrder(startItems, sortableItems())) {
				if (typeof options.change === 'function') {
					options.change(e, sortableUi(dragEl));
				}
				if (typeof options.update === 'function') {
					options.update(e, sortableUi(dragEl));
				}
			}
			if (typeof options.stop === 'function') {
				options.stop(e, sortableUi(dragEl));
			}
		}
		dragEl = null;
		placeholder = null;
		dragging = false;
	}

	markSortableItems();
	if (window.MutationObserver) {
		new MutationObserver(markSortableItems).observe(el, { childList: true, subtree: true });
	}

	el.addEventListener('mousedown', function(e) {
		if (e.button !== 0 || shouldIgnoreStart(e.target)) {
			return;
		}
		var item = findSortableItem(e.target);
		if (!item) {
			return;
		}
		dragEl = item;
		startX = e.clientX;
		startY = e.clientY;
		dragging = false;
	});

	document.addEventListener('mousemove', function(e) {
		if (!dragEl) {
			return;
		}
		if (!dragging) {
			if (Math.abs(e.clientX - startX) < 5 && Math.abs(e.clientY - startY) < 5) {
				return;
			}
			startDrag(e);
		}
		e.preventDefault();
		dragEl.style.left = (e.clientX - offsetX) + 'px';
		dragEl.style.top = (e.clientY - offsetY) + 'px';
		movePlaceholder(e.clientX, e.clientY);
	});

	document.addEventListener('mouseup', function(e) {
		finishDrag(e);
	});

	document.addEventListener('click', function(e) {
		if (!suppressClick) {
			return;
		}
		suppressClick = false;
		e.preventDefault();
		e.stopPropagation();
	}, true);
}

function sortableSerialize(targetId, key) {
	var el = resolveEl(targetId);
	if (!el) {
		return '';
	}
	return qsa('[id]', el).map(function(item) {
		return encodeURIComponent(key || 'id') + '[]=' + encodeURIComponent(item.id);
	}).join('&');
}

function sortableToArray(targetId) {
	var el = resolveEl(targetId);
	if (!el) {
		return [];
	}
	return qsa('[id]', el).map(function(item) {
		return item.id;
	});
}
