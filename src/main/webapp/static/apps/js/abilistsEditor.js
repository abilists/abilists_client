/**
 * Toast UI Editor wrapper replacing the previous HTML editor.
 */
(function() {
	var editors = {};

	/**
	 * Collect Toast UI Editor plugins that are loaded on the page.
	 *
	 * @returns plugin list
	 */
	function getPlugins() {
		console.log("abilistsEditor.js::getPlugins::Collect Toast UI Editor plugins.");
		var plugins = [];
		if (window.toastui && toastui.Editor && toastui.Editor.plugin && toastui.Editor.plugin.colorSyntax) {
			plugins.push(toastui.Editor.plugin.colorSyntax);
		}
		return plugins;
	}

	/**
	 * Refresh editor height after a hidden container becomes visible.
	 *
	 * @param editor editor holder
	 */
	function refreshEditor(editor) {
		if (!editor || !editor.instance) {
			return;
		}
		editor.instance.setHeight((editor.height || 250) + "px");
	}

	/**
	 * Initialize Toast UI Editor on a textarea or div.
	 *
	 * @param editorId element id
	 * @param options editor options
	 */
	window.initHtmlEditor = function(editorId, options) {
		console.log("abilistsEditor.js::initHtmlEditor::Init Toast UI Editor. editorId=" + editorId);
		options = options || {};
		var source = byId(editorId);
		if (!source || editors[editorId]) {
			return;
		}
		if (!window.toastui || !toastui.Editor) {
			console.log("abilistsEditor.js::initHtmlEditor::Toast UI Editor is not loaded.");
			return;
		}

		var wrap = document.createElement("div");
		wrap.className = "abilists-editor";
		wrap.id = editorId + "Wrap";
		source.parentNode.insertBefore(wrap, source.nextSibling);

		var initialValue = "";
		if (source.tagName === "TEXTAREA" || source.tagName === "INPUT") {
			initialValue = source.value || "";
			source.style.display = "none";
		} else {
			initialValue = source.innerHTML || "";
			source.style.display = "none";
		}

		var height = options.height || 250;
		var instance = new toastui.Editor({
			el: wrap,
			height: height + "px",
			initialEditType: "wysiwyg",
			previewStyle: "tab",
			initialValue: initialValue,
			usageStatistics: false,
			hideModeSwitch: false,
			plugins: getPlugins()
		});

		editors[editorId] = {
			source: source,
			wrap: wrap,
			instance: instance,
			height: height
		};

		var modal = wrap.closest ? wrap.closest(".modal") : null;
		if (modal) {
			modal.addEventListener("shown.bs.modal", function() {
				refreshEditor(editors[editorId]);
			});
		}
	};

	/**
	 * Get editor HTML.
	 *
	 * @param editorId element id
	 * @returns HTML string
	 */
	window.getHtmlEditorCode = function(editorId) {
		console.log("abilistsEditor.js::getHtmlEditorCode::Get editor HTML. editorId=" + editorId);
		var editor = editors[editorId];
		if (!editor) {
			var source = byId(editorId);
			return source ? (source.value || source.innerHTML || "") : "";
		}
		var html = editor.instance.getHTML();
		if (editor.source.tagName === "TEXTAREA" || editor.source.tagName === "INPUT") {
			editor.source.value = html;
		}
		return html;
	};

	/**
	 * Set editor HTML.
	 *
	 * @param editorId element id
	 * @param html HTML string
	 */
	window.setHtmlEditorCode = function(editorId, html) {
		console.log("abilistsEditor.js::setHtmlEditorCode::Set editor HTML. editorId=" + editorId);
		html = html || "";
		var editor = editors[editorId];
		if (!editor) {
			var source = byId(editorId);
			if (source) {
				if (source.tagName === "TEXTAREA" || source.tagName === "INPUT") {
					source.value = html;
				} else {
					source.innerHTML = html;
				}
			}
			return;
		}
		editor.instance.setHTML(html);
		if (editor.source.tagName === "TEXTAREA" || editor.source.tagName === "INPUT") {
			editor.source.value = html;
		}
		refreshEditor(editor);
	};

	/**
	 * Set editor font family.
	 *
	 * @param editorId element id
	 * @param fontName font family name
	 */
	window.setHtmlEditorFontName = function(editorId, fontName) {
		console.log("abilistsEditor.js::setHtmlEditorFontName::Set editor font. editorId=" + editorId);
		var editor = editors[editorId];
		if (editor && editor.wrap) {
			editor.wrap.style.fontFamily = fontName;
		}
	};
})();
