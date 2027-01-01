
<script type="text/javascript">
/**
 * Company Logo Cropper Module
 * Handles image upload, cropping, and preview functionality for company logo
 */
(function() {
  'use strict';

  // ============================================================================
  // Configuration Constants
  // ============================================================================
  const CONFIG = {
    CROPPER: {
      ASPECT_RATIO: 1,               // 1:1 ratio (square)
      VIEW_MODE: 1,                  // Restrict crop box within canvas
      DRAG_MODE: 'move',             // Move image instead of crop box
      AUTO_CROP_AREA: 0.8,           // 80% of image area
      OUTPUT_WIDTH: 200,             // Cropped image width in pixels
      OUTPUT_HEIGHT: 200,            // Cropped image height in pixels
      OUTPUT_FORMAT: 'image/png',    // Output image format
      IMAGE_SMOOTHING_QUALITY: 'high' // Image smoothing quality
    },
    VALIDATION: {
      MAX_SIZE: 2 * 1024 * 1024,    // 2MB
      MAX_SIZE_MB: 2,
      ALLOWED_EXTENSIONS: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
    },
    URLS: {
      UPLOAD: '/admin/client/company/uldCiImageAjax'
    }
  };

  // ============================================================================
  // DOM Element References
  // ============================================================================
  const elements = {
    imageInput: document.getElementById("imageInput"),
    uploadButton: document.getElementById("imageUploadBtn"),
    previewContainer: document.getElementById("imagePreview"),
    previewImage: document.getElementById("imagePreviewImg"),
    cropperModalElement: document.getElementById("cropperModal"),
    cropperImage: document.getElementById("cropperImage"),
    cropButton: document.getElementById("cropBtn"),
    imgDataId: document.getElementById("imgDataId")
  };

  // Bootstrap Modal instance
  const cropperModal = new bootstrap.Modal(elements.cropperModalElement);

  // Cropper.js instance (will be initialized when modal opens)
  let cropperInstance = null;

  /**
   * Uploads the cropped image to the server
   * @param {HTMLCanvasElement} canvas - Canvas element of cropped image
   */
  function uldCroppedImage(canvas) {
	  const imgDataId = canvas.toDataURL(CONFIG.CROPPER.OUTPUT_FORMAT);
      const companyNoId = document.getElementById('companyNoId')?.value;
      const tokenId = document.getElementById('tokenId')?.value;

      fetch(CONFIG.URLS.UPLOAD, {
        method: 'POST',
        // body: formData
        body: new URLSearchParams({
        	imgData: imgDataId,
        	companyNo: companyNoId,
        	token: tokenId
        }),
      }).then(response => {
        if (!response.ok) {
          throw new Error('Upload failed');
        }
        return response.json();
      }).then(data => {
        // Save to hidden input field
        elements.imgDataId.value = imgDataId; 

        // Display preview
        elements.previewImage.src = imgDataId;
        elements.previewContainer.style.display = 'block';

        // Close modal
        cropperModal.hide();

        alert('이미지가 성공적으로 업로드되었습니다.');
      }).catch(error => {
        console.error('Error uploading image:', error);
        alert('이미지 업로드 중 오류가 발생했습니다.');
      });
  }

  // ============================================================================
  // Utility Functions
  // ============================================================================

  /**
   * Validates if a file is an image based on type and extension
   * @param {File} file - File object to validate
   * @returns {boolean} - True if file is an image
   */
  function isValidImageFile(file) {
    if (!file) return false;

    const mimeType = file.type.startsWith('image/');

    // Check MIME type
    if (!mimeType) return false;
    
    // Check extension
    const fileName = file.name.toLowerCase();
    const extension = fileName.substring(fileName.lastIndexOf('.') + 1);
    return CONFIG.VALIDATION.ALLOWED_EXTENSIONS.includes(extension);
  }

  /**
   * Validates if file size is within limits
   * @param {File} file - File object to validate
   * @returns {boolean} - True if file size is valid
   */
  function isValidFileSize(file) {
    return file && file.size <= CONFIG.VALIDATION.MAX_SIZE;
  }

  /**
   * Reads file as data URL
   * @param {File} file - File to read
   * @returns {Promise<string>} - Promise that resolves with data URL
   */
  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      if (!isValidImageFile(file)) {
        reject(new Error('Invalid image file'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target.result);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Destroys the current cropper instance if it exists
   */
  function destroyCropper() {
    if (cropperInstance) {
      cropperInstance.destroy();
      cropperInstance = null;
    }
  }

  /**
   * Initializes Cropper.js with configured options
   */
  function initializeCropper() {
    // Clean up any existing instance
    destroyCropper();

    // Create new cropper instance
    cropperInstance = new Cropper(elements.cropperImage, {
      aspectRatio: CONFIG.CROPPER.ASPECT_RATIO,
      viewMode: CONFIG.CROPPER.VIEW_MODE,
      dragMode: CONFIG.CROPPER.DRAG_MODE,
      autoCropArea: CONFIG.CROPPER.AUTO_CROP_AREA,
      restore: false,
      guides: true,
      center: true,
      highlight: false,
      cropBoxMovable: true,
      cropBoxResizable: true,
      toggleDragModeOnDblclick: false
    });
  }

  /**
   * Gets the cropped canvas from cropper instance
   * @returns {HTMLCanvasElement|null} - Cropped canvas or null if cropper not initialized
   */
  function getCroppedCanvas() {
    if (!cropperInstance) {
      console.warn('Cropper instance not initialized');
      return null;
    }

    return cropperInstance.getCroppedCanvas({
      width: CONFIG.CROPPER.OUTPUT_WIDTH,
      height: CONFIG.CROPPER.OUTPUT_HEIGHT,
      imageSmoothingEnabled: true,
      imageSmoothingQuality: CONFIG.CROPPER.IMAGE_SMOOTHING_QUALITY
    });
  }

  /**
   * Saves cropped image to hidden input and displays preview
   * @param {string} dataURL - Base64 data URL of cropped image
   */
  function saveCroppedImage(dataURL) {
    // Save to hidden input field
    elements.companyLogoInput.value = dataURL;

    // Display preview
    elements.previewImage.src = dataURL;
    elements.previewContainer.style.display = 'block';
  }

  // ============================================================================
  // Event Handlers
  // ============================================================================

  /**
   * Handles upload button click - triggers file input
   */
  function handleUploadButtonClick() {
    elements.imageInput.click();
  }

  /**
   * Handles file selection - opens cropper modal with selected image
   * @param {Event} event - File input change event
   */
  async function handleFileSelection(event) {
    const file = event.target.files?.[0];
    
    if (!file) {
      return;
    }

    // Validate file type
    if (!isValidImageFile(file)) {
      alert('이미지 파일만 업로드 가능합니다.');
      return;
    }

    // Validate file size
    if (!isValidFileSize(file)) {
      alert('파일 크기는 ' + CONFIG.VALIDATION.MAX_SIZE_MB + 'MB를 초과할 수 없습니다.');
      return;
    }

    try {
      // Read file as data URL
      const dataURL = await readFileAsDataURL(file);
      
      // Set image source and show modal
      elements.cropperImage.src = dataURL;
      cropperModal.show();
    } catch (error) {
      console.error('Error reading image file:', error);
      alert('이미지 파일을 읽을 수 없습니다. 다시 시도해주세요.');
    }
  }

  /**
   * Handles cropper modal shown event - initializes cropper
   */
  function handleCropperModalShown() {
    initializeCropper();
  }

  /**
   * Handles cropper modal hidden event - cleans up cropper instance
   */
  function handleCropperModalHidden() {
    destroyCropper();
  }

  /**
   * Handles crop button click - processes and saves cropped image
   */
  function handleCropButtonClick() {
    const canvas = getCroppedCanvas();
    
    if (!canvas) {
      console.warn('Cannot get cropped canvas');
      return;
    }

    // Upload image
    uldCroppedImage(canvas);
  }

  // ============================================================================
  // Event Listeners Setup
  // ============================================================================

  /**
   * Initializes all event listeners
   */
  function initializeEventListeners() {
    // Upload button click
    if (elements.uploadButton) {
      elements.uploadButton.addEventListener('click', handleUploadButtonClick);
    }

    // File input change
    if (elements.imageInput) {
      elements.imageInput.addEventListener('change', handleFileSelection);
    }

    // Cropper modal events
    if (elements.cropperModalElement) {
      elements.cropperModalElement.addEventListener('shown.bs.modal', handleCropperModalShown);
      elements.cropperModalElement.addEventListener('hidden.bs.modal', handleCropperModalHidden);
    }

    // Crop button click
    if (elements.cropButton) {
      elements.cropButton.addEventListener('click', handleCropButtonClick);
    }
  }

  // ============================================================================
  // Initialization
  // ============================================================================

  /**
   * Initializes the cropper module when DOM is ready
   */
  function init() {
    // Wait for DOM to be fully loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initializeEventListeners);
    } else {
      initializeEventListeners();
    }
  }

  // Start initialization
  init();

})();


</script>