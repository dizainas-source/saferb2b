{
  const hero = document.querySelector('.service-hero');
  const video = hero.querySelector('.service-hero__motion video');
  const heroMotion = matchMedia('(prefers-reduced-motion: no-preference)');
  const holdTime = Number(video.dataset.holdTime);
  const startTime = Number(video.dataset.startTime) || 0;
  let holdReached = false;
  if (video.dataset.playbackRate) video.defaultPlaybackRate = Number(video.dataset.playbackRate);

  function showPoster() {
    hero.classList.remove('has-hero-video');
  }

  function syncVideo() {
    if (heroMotion.matches) {
      video.preload = holdReached ? 'auto' : 'none';
      video.src = video.dataset.src;
      if (!holdReached) video.play().catch(showPoster);
    } else {
      showPoster();
      if (video.hasAttribute('src')) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    }
  }

  function showVideo() {
    if (!heroMotion.matches) return;
    hero.classList.add('has-hero-video');
  }

  video.addEventListener('loadedmetadata', () => {
    if (!heroMotion.matches) return;
    if (holdReached) video.currentTime = holdTime;
    else if (startTime > 0) video.currentTime = startTime;
  });

  if (holdTime > 0) {
    video.addEventListener('timeupdate', () => {
      if (holdReached || video.currentTime < holdTime) return;
      holdReached = true;
      video.pause();
      video.currentTime = holdTime;
    });
    video.addEventListener('seeked', () => {
      if (holdReached) showVideo();
    });
  }

  video.addEventListener('playing', showVideo);
  video.addEventListener('error', showPoster);
  heroMotion.addEventListener('change', syncVideo);
  syncVideo();
}
