const menu = document.querySelector('#menu');
const toggle = document.querySelector('.toggle');
toggle.addEventListener('click', () => {
  menu.showModal();
  toggle.setAttribute('aria-expanded','true');
  menu.querySelector('button').focus();
});
menu.querySelector('button').addEventListener('click', () => menu.close());
menu.addEventListener('click', event => {
  if (event.target === menu && event.clientY < menu.getBoundingClientRect().top) menu.close();
});
menu.addEventListener('close', () => {
  toggle.setAttribute('aria-expanded','false');
  toggle.focus();
});
menu.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const controls = menu.querySelectorAll('button,a');
  const start = controls[0], end = controls[controls.length-1];
  if (event.shiftKey && document.activeElement === start || !event.shiftKey && document.activeElement === end) {
    event.preventDefault();
    (event.shiftKey ? end : start).focus();
  }
});
const floating = document.querySelector('.float');
const hero = document.querySelector('.hero'), action = document.querySelector('.closing .primary');
const header = document.querySelector('header');
function updateChat() {
  header.classList.toggle('scrolled', hero.getBoundingClientRect().bottom <= 80);
  const rect = action.getBoundingClientRect();
  floating.hidden = hero.getBoundingClientRect().bottom > 0 || rect.top < innerHeight * .75 && rect.bottom > innerHeight * .25;
  floating.inert = floating.hidden;
}
const observer = new IntersectionObserver(updateChat);
observer.observe(hero);
observer.observe(action);
addEventListener("scroll", updateChat, {passive:true});
updateChat();
const wideSource = document.querySelector('.home source');
if (wideSource) {
  const portrait = wideSource.parentElement.querySelector('img');
  const portraitAlt = portrait.alt;
  const wide = matchMedia(wideSource.media);
  const describeCover = () => { portrait.alt = wide.matches ? wideSource.dataset.description : portraitAlt; };
  wide.addEventListener('change', describeCover);
  describeCover();
}
