class CropAvatarPlugin {
	constructor(element) {
		this.container = typeof element === 'string' ? document.querySelector(element) : element;
		if (!this.container) return;

		this.avatarView = this.container.querySelector('.avatar-view-plugin');
		this.avatar = this.avatarView ? this.avatarView.querySelector('img') : null;
		this.avatarModal = this.container.querySelector('#avatar-modal-plugin');
		this.loading = this.container.querySelector('.loading');

		if (this.avatarModal) {
			this.avatarUpload = this.avatarModal.querySelector('.avatar-upload-plugin');
			this.avatarSrc = this.avatarModal.querySelector('.avatar-src-plugin');
			this.avatarData = this.avatarModal.querySelector('.avatar-data-plugin');
			this.avatarInput = this.avatarModal.querySelector('.avatar-input-plugin');
			this.avatarSave = this.avatarModal.querySelector('.avatar-save-plugin');
			this.avatarBtns = this.avatarModal.querySelector('.avatar-btns-plugin');
			this.avatarWrapper = this.avatarModal.querySelector('.avatar-wrapper-plugin');
		}

		this.support = {
			fileList: 'files' in document.createElement('input'),
			blobURLs: !!window.URL && typeof URL.createObjectURL === 'function',
			formData: !!window.FormData
		};

		this.cropper = null;
		this.active = false;
		this.url = null;

		this.init();
	}

	init() {
		this.support.datauri = this.support.fileList && this.support.blobURLs;
		console.log("initPlugin()");
		this.initTooltip();
		this.initModal();
		this.addListener();
	}

	addListener() {
		if (this.avatarView) {
			this.avatarView.addEventListener('click', this.click.bind(this));
		}
		if (this.avatarInput) {
			this.avatarInput.addEventListener('change', this.change.bind(this));
		}
		if (this.avatarBtns) {
			this.avatarBtns.addEventListener('click', this.rotate.bind(this));
		}
	}

	initTooltip() {
		if (this.avatarView && window.bootstrap && bootstrap.Tooltip) {
			this.tooltip = new bootstrap.Tooltip(this.avatarView, {
				placement: 'bottom'
			});
		}
	}

	initModal() {
		if (this.avatarModal && window.bootstrap && bootstrap.Modal) {
			this.modal = new bootstrap.Modal(this.avatarModal, {
				show: false
			});
		}
	}

	click() {
		if (this.modal) {
			this.modal.show();
		} else if (this.avatarModal) {
			showModal(this.avatarModal);
		}
	}

	syncUpload() {
		console.log("avatarSavePlugin.click()");
		if (this.avatarSave) {
			this.avatarSave.click();
		}
	}

	change() {
		var files;
		var file;

		if (this.support.datauri) {
			files = this.avatarInput.files;

			if (files && files.length > 0) {
				file = files[0];

				if (this.isImageFile(file)) {
					if (this.url) {
						URL.revokeObjectURL(this.url);
					}

					this.url = URL.createObjectURL(file);
					this.startCropper();
				}
			}
		} else {
			file = this.avatarInput.value;

			if (this.isImageFile(file)) {
				this.syncUpload();
			}
		}
	}

	rotate(e) {
		var target = e.target.closest('[data-method]');
		if (!target) return;

		var method = target.getAttribute('data-method');
		var option = target.getAttribute('data-option');

		if (this.active && this.cropper && method) {
			this.cropper[method](option);
		}
	}

	startCropper() {
		var _this = this;

		if (this.active && this.cropper) {
			this.cropper.replace(this.url);
		} else {
			this.img = document.createElement('img');
			this.img.id = 'profileImgPlugin';
			this.img.src = this.url;

			this.avatarWrapper.innerHTML = '';
			this.avatarWrapper.appendChild(this.img);

			this.cropper = new Cropper(this.img, {
				aspectRatio: 1,
				viewMode: 1,
				dragMode: 'move',
				autoCropArea: 0.8,
				restore: false,
				guides: true,
				highlight: false,
				cropBoxMovable: true,
				cropBoxResizable: false,
				crop: function (e) {
					var detail = e.detail;
					var json = JSON.stringify({
						x: Math.round(detail.x),
						y: Math.round(detail.y),
						height: Math.round(detail.height),
						width: Math.round(detail.width),
						rotate: detail.rotate
					});

					if (_this.avatarData) {
						_this.avatarData.value = json;
					}
				}
			});

			this.active = true;
		}

		var onModalHidden = function () {
			_this.stopCropper();
			_this.avatarModal.removeEventListener('hidden.bs.modal', onModalHidden);
		};

		if (this.avatarModal) {
			this.avatarModal.addEventListener('hidden.bs.modal', onModalHidden);
		}
	}

	stopCropper() {
		if (this.active && this.cropper) {
			this.cropper.destroy();
			if (this.img && this.img.parentNode) {
				this.img.parentNode.removeChild(this.img);
			}
			this.cropper = null;
			this.active = false;
		}
	}

	cropDone() {
		if (this.avatar) {
			this.avatar.src = this.url;
		}
		this.stopCropper();

		if (this.modal) {
			this.modal.hide();
		} else if (this.avatarModal) {
			hideModal(this.avatarModal);
		}
	}

	alert(msg) {
		var alertHTML = '<div class="alert alert-danger avatar-alert-plugin alert-dismissable">' +
			'<button type="button" class="close" data-bs-dismiss="alert">&times;</button>' +
			msg +
			'</div>';

		if (this.avatarUpload) {
			this.avatarUpload.insertAdjacentHTML('afterend', alertHTML);
		}
	}

	isImageFile(file) {
		if (file.type) {
			return /^image\/\w+$/.test(file.type);
		} else {
			return /\.(jpg|jpeg|png|gif|JPG|JPEG|PNG|GIF)$/.test(file);
		}
	}
}

document.addEventListener('DOMContentLoaded', function () {
	new CropAvatarPlugin('#crop-avatar-plugin');
});
