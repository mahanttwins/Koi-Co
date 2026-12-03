const player = document.querySelector('#walk-player');
const playButton = document.querySelector('#walk-play');
const title = document.querySelector('#walk-video-title');
const creator = document.querySelector('#walk-creator');
const youtube = document.querySelector('#walk-youtube');
const clips = [...document.querySelectorAll('.walk-clip')];

function isPlainClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function play(clip, moveFocus) {
  const url = new URL(clip.href);
  const id = url.searchParams.get('v');
  const videoTitle = clip.querySelector('strong').textContent;
  const videoCreator = clip.querySelector('.walk-byline').textContent;

  const frame = document.createElement('iframe');
  frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&playsinline=1&rel=0';
  frame.title = videoTitle + ' by ' + videoCreator;
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';

  for (const item of clips) {
    if (item === clip) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  }
  title.textContent = videoTitle;
  creator.textContent = videoCreator;
  youtube.href = clip.href;
  player.replaceChildren(frame);
  if (moveFocus) frame.focus();
}

playButton.addEventListener('click', event => {
  if (!isPlainClick(event)) return;
  event.preventDefault();
  play(clips[0], true);
});

for (const clip of clips) {
  clip.addEventListener('click', event => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    play(clip, true);
  });
}
