const search = document.querySelector('#menu-search');
const category = document.querySelector('#menu-category');
const groups = [...document.querySelectorAll('[data-menu-section]')];
const result = document.querySelector('#menu-result');
const controls = document.querySelector('#menu-controls');

for (const group of groups) {
  category.add(new Option(group.querySelector('h2').textContent, group.dataset.menuSection));
}
function filter() {
  const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const group of groups) {
    let visible = 0;
    for (const row of group.querySelectorAll('li')) {
      const name = row.firstElementChild.textContent.toLowerCase();
      row.hidden = Boolean(category.value && category.value !== group.dataset.menuSection) || !terms.every(term => name.includes(term));
      if (!row.hidden) visible++;
    }
    group.hidden = visible === 0;
    count += visible;
  }
  result.textContent = count ? count + (count === 1 ? ' dish' : ' dishes') : 'No matching dishes. Try another name or category.';
}
controls.hidden = false;
search.addEventListener('input', filter);
category.addEventListener('change', filter);
filter();
