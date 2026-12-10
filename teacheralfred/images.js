export function loadBrandImages(container) {
  for (const image of container.querySelectorAll('img[data-ta-fallback]')) {
    const show = () => {
      if (!image.parentElement) return;
      image.parentElement.dataset.taImage = image.getAttribute('src') === image.dataset.taFallback ? 'fallback' : 'custom';
    };
    const fallback = () => {
      const path = image.dataset.taFallback;
      if (image.getAttribute('src') === path) return;
      image.src = path;
    };
    image.addEventListener('load', show);
    image.addEventListener('error', fallback);
    if (image.complete) {
      if (image.naturalWidth) show();
      else fallback();
    }
  }
}

const publicPage = document.querySelector('.ta-page');
if (publicPage) loadBrandImages(publicPage);
