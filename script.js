const audio = document.getElementById('audio');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const seek = document.getElementById('seek');
const time = document.getElementById('time');
const durationLabel = document.getElementById('duration');
const volume = document.getElementById('volume');

const fmt = (seconds) => {
  if (!Number.isFinite(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};
playBtn.addEventListener('click', async () => {
  if (audio.paused) {
    try { await audio.play(); } catch (e) { alert('Добавьте файл assets/track.mp3, чтобы включить воспроизведение.'); }
  } else audio.pause();
});
audio.addEventListener('play', () => { playIcon.textContent = 'Ⅱ'; });
audio.addEventListener('pause', () => { playIcon.textContent = '▶'; });
audio.addEventListener('loadedmetadata', () => { durationLabel.textContent = fmt(audio.duration); updateTime(); });
audio.addEventListener('timeupdate', () => {
  if (audio.duration) seek.value = (audio.currentTime / audio.duration) * 100;
  updateTime();
});
function updateTime() { time.textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`; }
seek.addEventListener('input', () => { if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration; });
volume.addEventListener('input', () => { audio.volume = Number(volume.value); });
audio.volume = Number(volume.value);

document.getElementById('copyLyrics').addEventListener('click', async () => {
  const button = document.getElementById('copyLyrics');
  const text = document.getElementById('lyricsText').innerText;
  try {
    await navigator.clipboard.writeText(text);
    button.innerHTML = 'Скопировано ✓';
    setTimeout(() => button.innerHTML = 'Копировать текст <span>↗</span>', 1800);
  } catch { button.textContent = 'Не удалось скопировать'; }
});

// Subtle reveal on scroll
const revealTargets = document.querySelectorAll('.lyrics-panel,.about-card,.credits-card,.bottom-banner');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealTargets.forEach(el => { el.classList.add('reveal'); observer.observe(el); });
