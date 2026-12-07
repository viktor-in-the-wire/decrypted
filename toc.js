// Table-of-contents links use "#sec-N", but the site routes on the URL hash,
// so the browser's default jump would send the router back to the home page.
// Intercept the click and scroll to the heading instead, leaving the route alone.
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href^="#sec-"]');
  if (!a) return;
  var el = document.getElementById(a.getAttribute('href').slice(1));
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
