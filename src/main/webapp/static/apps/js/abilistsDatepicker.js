/**
 * Vanilla datepicker replacing jQuery UI datepicker.
 */
(function() {
	var activePicker = null;

	function pad(num) {
		return num < 10 ? '0' + num : '' + num;
	}

	function formatDate(date) {
		return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
	}

	function parseDate(value) {
		if (!value) {
			return null;
		}
		var parts = value.split('-');
		if (parts.length !== 3) {
			return null;
		}
		var date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
		if (isNaN(date.getTime())) {
			return null;
		}
		return date;
	}

	function closePicker() {
		if (activePicker && activePicker.parentNode) {
			activePicker.parentNode.removeChild(activePicker);
		}
		activePicker = null;
	}

	function sameDay(a, b) {
		return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
	}

	function renderPicker(input, options, viewDate) {
		closePicker();
		options = options || {};
		var picker = document.createElement('div');
		picker.className = 'abilists-datepicker';
		var year = viewDate.getFullYear();
		var month = viewDate.getMonth();
		var first = new Date(year, month, 1);
		var startDay = first.getDay();
		var daysInMonth = new Date(year, month + 1, 0).getDate();
		var dayNamesMin = options.dayNamesMin || ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
		var selected = parseDate(input.value);
		var minDate = options.minDate ? parseDate(options.minDate) || options.minDate : null;
		var maxDate = options.maxDate ? parseDate(options.maxDate) || options.maxDate : null;

		var header = document.createElement('div');
		header.style.textAlign = 'center';
		var prev = document.createElement('button');
		prev.type = 'button';
		prev.textContent = options.prevText || '<';
		prev.onclick = function(e) {
			e.preventDefault();
			renderPicker(input, options, new Date(year, month - 1, 1));
		};
		var next = document.createElement('button');
		next.type = 'button';
		next.textContent = options.nextText || '>';
		next.onclick = function(e) {
			e.preventDefault();
			renderPicker(input, options, new Date(year, month + 1, 1));
		};
		var title = document.createElement('span');
		title.style.margin = '0 8px';
		title.textContent = year + '-' + pad(month + 1);
		header.appendChild(prev);
		header.appendChild(title);
		header.appendChild(next);
		picker.appendChild(header);

		var table = document.createElement('table');
		var headRow = document.createElement('tr');
		for (var d = 0; d < 7; d++) {
			var th = document.createElement('th');
			th.textContent = dayNamesMin[d];
			headRow.appendChild(th);
		}
		table.appendChild(headRow);

		var day = 1;
		for (var row = 0; row < 6; row++) {
			var tr = document.createElement('tr');
			for (var col = 0; col < 7; col++) {
				var td = document.createElement('td');
				if ((row === 0 && col < startDay) || day > daysInMonth) {
					td.textContent = '';
				} else {
					(function(currentDay) {
						var current = new Date(year, month, currentDay);
						td.textContent = currentDay;
						if (sameDay(current, selected)) {
							td.style.fontWeight = 'bold';
						}
						var disabled = (minDate && current < minDate && !sameDay(current, minDate)) || (maxDate && current > maxDate && !sameDay(current, maxDate));
						if (disabled) {
							td.className = 'disabled';
						} else {
							td.onclick = function() {
								input.value = formatDate(current);
								input.dispatchEvent(new Event('change'));
								closePicker();
							};
						}
					})(day);
					day++;
				}
				tr.appendChild(td);
			}
			table.appendChild(tr);
			if (day > daysInMonth) {
				break;
			}
		}
		picker.appendChild(table);

		if (options.showButtonPanel) {
			var panel = document.createElement('div');
			panel.style.marginTop = '6px';
			panel.style.textAlign = 'right';
			var todayBtn = document.createElement('button');
			todayBtn.type = 'button';
			todayBtn.textContent = options.currentText || 'Today';
			todayBtn.onclick = function(e) {
				e.preventDefault();
				input.value = formatDate(new Date());
				input.dispatchEvent(new Event('change'));
				closePicker();
			};
			var closeBtn = document.createElement('button');
			closeBtn.type = 'button';
			closeBtn.textContent = options.closeText || 'Close';
			closeBtn.onclick = function(e) {
				e.preventDefault();
				closePicker();
			};
			panel.appendChild(todayBtn);
			panel.appendChild(closeBtn);
			picker.appendChild(panel);
		}

		document.body.appendChild(picker);
		var rect = input.getBoundingClientRect();
		picker.style.left = (rect.left + window.scrollX) + 'px';
		picker.style.top = (rect.bottom + window.scrollY) + 'px';
		activePicker = picker;
	}

	/**
	 * Initialize a datepicker on an input.
	 *
	 * @param inputId input element id
	 * @param options datepicker options
	 * @returns input element
	 */
	window.initDatepicker = function(inputId, options) {
		console.log("abilistsDatepicker.js::initDatepicker::Init datepicker. inputId=" + inputId);
		var input = byId(inputId);
		if (!input) {
			return null;
		}
		input._datepickerOptions = options || {};
		input.addEventListener('focus', function() {
			var current = parseDate(input.value) || new Date();
			renderPicker(input, input._datepickerOptions, current);
		});
		input.addEventListener('click', function() {
			var current = parseDate(input.value) || new Date();
			renderPicker(input, input._datepickerOptions, current);
		});
		return input;
	};

	window.setDatepickerOption = function(inputId, name, value) {
		var input = byId(inputId);
		if (!input) {
			return;
		}
		input._datepickerOptions = input._datepickerOptions || {};
		input._datepickerOptions[name] = value instanceof Date ? formatDate(value) : value;
	};

	window.parseDatepickerDate = parseDate;

	document.addEventListener('mousedown', function(e) {
		if (!activePicker) {
			return;
		}
		if (activePicker.contains(e.target)) {
			return;
		}
		if (e.target && e.target._datepickerOptions) {
			return;
		}
		closePicker();
	});
})();
