{
  const hero = document.querySelector('.service-hero');
  const video = hero.querySelector('.service-hero__motion video');
  const desktopMotion = matchMedia('(width > 75rem) and (prefers-reduced-motion: no-preference)');

  function showPoster() {
    hero.classList.remove('has-hero-video');
  }

  function syncVideo() {
    if (desktopMotion.matches) {
      video.src = video.dataset.src;
      video.play().catch(showPoster);
    } else {
      showPoster();
      if (video.hasAttribute('src')) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    }
  }

  video.addEventListener('playing', () => {
    if (!desktopMotion.matches) return;
    hero.classList.add('has-hero-video');
  });
  video.addEventListener('error', showPoster);
  desktopMotion.addEventListener('change', syncVideo);
  syncVideo();
}
