/**
 * Vanilla tags input replacing bootstrap-tagsinput.
 */
(function() {
	/**
	 * Initialize tags input on elements with data-role=tagsinput.
	 */
	window.initTagsInput = function() {
		console.log("abilistsTagsinput.js::initTagsInput::Init tags input.");
		qsa('[data-role="tagsinput"]').forEach(function(input) {
			if (input._tagsReady) {
				return;
			}
			input._tagsReady = true;
			var wrap = document.createElement('div');
			wrap.className = 'abilists-tagsinput';
			input.parentNode.insertBefore(wrap, input);
			wrap.appendChild(input);
			input.style.display = 'none';

			var editor = document.createElement('input');
			editor.type = 'text';
			editor.className = 'form-control';
			editor.style.border = '0';
			editor.style.boxShadow = 'none';
			wrap.appendChild(editor);

			function currentTags() {
				return (input.value || '').split(',').map(function(v) { return v.trim(); }).filter(function(v) { return v; });
			}

			function render() {
				qsa('.tag', wrap).forEach(function(tag) {
					wrap.removeChild(tag);
				});
				currentTags().forEach(function(tagValue) {
					var tag = document.createElement('span');
					tag.className = 'tag';
					tag.textContent = tagValue + ' ';
					var remove = document.createElement('a');
					remove.href = '#';
					remove.textContent = 'x';
					remove.style.color = '#fff';
					remove.onclick = function(e) {
						e.preventDefault();
						input.value = currentTags().filter(function(v) { return v !== tagValue; }).join(',');
						render();
					};
					tag.appendChild(remove);
					wrap.insertBefore(tag, editor);
				});
			}

			function addTag(value) {
				value = (value || '').trim();
				if (!value) {
					return;
				}
				var tags = currentTags();
				if (tags.indexOf(value) < 0) {
					tags.push(value);
					input.value = tags.join(',');
					render();
				}
				editor.value = '';
			}

			editor.addEventListener('keydown', function(e) {
				if (e.key === 'Enter' || e.key === ',') {
					e.preventDefault();
					addTag(editor.value);
				}
			});
			editor.addEventListener('blur', function() {
				addTag(editor.value);
			});
			if (input.value) {
				render();
			}
		});
	};

	onReady(function() {
		initTagsInput();
	});
})();
