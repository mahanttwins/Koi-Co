const gallery = document.querySelector('#gallery-dialog');
const photo = gallery.querySelector('img');
document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
  photo.src = button.dataset.photo;
  photo.alt = button.querySelector('img').alt;
  gallery.querySelector('figcaption').textContent = button.dataset.caption;
  gallery.showModal();
}));
document.querySelector('#close-photo').addEventListener('click', () => gallery.close());
gallery.addEventListener('click', event => { if (event.target === gallery) gallery.close(); });

const stage = document.querySelector('#pond-stage');
const observer = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  observer.disconnect();
  import('./pond.js').then(scene => scene.startPond(stage)).catch(() => {
    document.querySelector('#pond-help').textContent = 'The 3D pond is unavailable in this browser. See photos of the pond in the gallery.';
    stage.removeAttribute('tabindex');
    stage.setAttribute('aria-label', 'Photo of the koi pond');
  });
}, { rootMargin: '220px' });
observer.observe(stage);
