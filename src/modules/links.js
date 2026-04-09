export function render(links) {
  const row = document.getElementById('links-row');
  row.innerHTML = '';

  links.forEach(({ name, url }) => {
    const a = document.createElement('a');
    a.href        = url;
    a.textContent = name;
    row.appendChild(a);
  });
}
