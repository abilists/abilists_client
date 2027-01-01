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

function initSortable(targetId, options) {
	var el = resolveEl(targetId);
	if (!el) {
		return;
	}
	options = options || {};
	var dragEl = null;
	qsa(options.items || 'li, tr', el).forEach(function(item) {
		item.setAttribute('draggable', 'true');
		item.addEventListener('dragstart', function() {
			dragEl = item;
		});
		item.addEventListener('dragover', function(e) {
			e.preventDefault();
		});
		item.addEventListener('drop', function(e) {
			e.preventDefault();
			if (dragEl && dragEl !== item) {
				el.insertBefore(dragEl, item);
				if (typeof options.change === 'function') {
					options.change();
				}
				if (typeof options.update === 'function') {
					options.update();
				}
			}
		});
	});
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
