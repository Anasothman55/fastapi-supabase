var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
const imageList = document.querySelector('#image-list');
function loadingSpiner() {
    return /*html*/ `
  <div class="spinner">
    <iconify-icon icon="svg-spinners:ring-resize" width="56" height="56"  style="color: #009688"></iconify-icon>
  </div>
  `;
}
function updateImageList() {
    return __awaiter(this, void 0, void 0, function* () {
        if (!imageList)
            return;
        imageList.innerHTML = loadingSpiner();
        try {
            const response = yield fetch('/image-list');
            if (!response.ok)
                throw new Error('Failed to fetch image list');
            imageList.innerHTML = yield response.text();
        }
        catch (err) {
            console.error('Error fetching images:', err);
        }
    });
}
function setupUploadListener() {
    const uploadForm = document.querySelector('#upload_form');
    if (!uploadForm)
        return;
    const fileInput = uploadForm.querySelector('#file');
    if (!fileInput)
        return;
    fileInput.addEventListener('change', () => __awaiter(this, void 0, void 0, function* () {
        if (!fileInput.files || fileInput.files.length === 0)
            return;
        const file = fileInput.files[0];
        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = yield fetch('/upload', {
                method: 'POST',
                body: formData,
            });
            if (response.ok) {
                yield updateImageList();
            }
            else {
                console.error('Upload failed', response.statusText);
            }
        }
        catch (error) {
            console.error('Error uploading:', error);
        }
    }));
}
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        setupUploadListener();
        yield updateImageList(); // fetch initial images
    });
}
main();
export {};
//# sourceMappingURL=main.js.map