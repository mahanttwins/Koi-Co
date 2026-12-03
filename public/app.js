const dishList = document.querySelector('#dish-list');
const filters = [...document.querySelectorAll('[data-filter]')];

async function loadMenu() {
  try {
    const response = await fetch('/api/menu');
    if (!response.ok) throw new Error('Menu request failed');
    const { dishes } = await response.json();
    const render = filter => {
      dishList.replaceChildren(...dishes.filter(dish => filter === 'all' || dish.group === filter).map(dish => {
        const row = document.createElement('li');
        const name = document.createElement('span');
        const category = document.createElement('span');
        name.textContent = dish.name;
        category.textContent = dish.category;
        category.className = 'menu-tag';
        row.append(name, category);
        return row;
      }));
    };
    filters.forEach(button => button.addEventListener('click', () => {
      filters.forEach(filter => filter.setAttribute('aria-pressed', filter === button));
      render(button.dataset.filter);
    }));
    render('all');
  } catch {
    dishList.textContent = 'Menu highlights are temporarily unavailable. Use the full dine-in menu link.';
    filters.forEach(button => { button.disabled = true; });
  }
}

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

loadMenu();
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
