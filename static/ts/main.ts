const imageList: HTMLElement | null = document.querySelector('#image-list');


function loadingSpiner(): string{
  return /*html*/`
  <div class="spinner">
    <iconify-icon icon="svg-spinners:ring-resize" width="56" height="56"  style="color: #009688"></iconify-icon>
  </div>
  `
}


async function updateImageList() {
  if (!imageList) return;

  imageList.innerHTML = loadingSpiner()
  try {
    const response = await fetch('/image-list');
    if (!response.ok) throw new Error('Failed to fetch image list');
    
    imageList.innerHTML = await response.text()

  } catch (err) {
    console.error('Error fetching images:', err);
  }
}

function setupUploadListener() {
  const uploadForm: HTMLFormElement | null = document.querySelector('#upload_form');

  if (!uploadForm) return;

  const fileInput = uploadForm.querySelector<HTMLInputElement>('#file');
  if (!fileInput) return;
   

  fileInput.addEventListener('change', async () => {
    if (!fileInput.files || fileInput.files.length === 0) return;
    
    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('file', file!);

    try {
      const response = await fetch('/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        await updateImageList();
      } else {
        console.error('Upload failed', response.statusText);
      }
    } catch (error) {
      console.error('Error uploading:', error);
    }
  });
}

async function main() {
  setupUploadListener();
  await updateImageList(); // fetch initial images
}

main();