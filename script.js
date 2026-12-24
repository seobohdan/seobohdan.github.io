const formatTime = (sec) => {
  if (!Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

const players = document.querySelectorAll('.player');

players.forEach((player) => {
  const audio = player.querySelector('audio');
  const playBtn = player.querySelector('.play-button');
  const playIcon = player.querySelector('.play-icon');
  const timeEl = player.querySelector('.time');
  const seek = player.querySelector('.seek');
  const volume = player.querySelector('.volume');

  audio.src = player.dataset.src;
  audio.volume = Number(volume.value);

  playBtn.addEventListener('click', async () => {
    if (audio.paused) {
      players.forEach((other) => {
        const otherAudio = other.querySelector('audio');
        const otherIcon = other.querySelector('.play-icon');
        if (otherAudio !== audio) {
          otherAudio.pause();
          if (otherIcon) otherIcon.textContent = '▶';
        }
      });
      try {
        await audio.play();
        playIcon.textContent = '❚❚';
      } catch (err) {
        console.error('Ошибка воспроизведения:', audio.src, err);
      }
    } else {
      audio.pause();
      playIcon.textContent = '▶';
    }
  });

  audio.addEventListener('loadedmetadata', () => {
    timeEl.textContent = `0:00 / ${formatTime(audio.duration)}`;
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    seek.value = (audio.currentTime / audio.duration) * 100;
    timeEl.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
  });

  seek.addEventListener('input', () => {
    if (!audio.duration) return;
    audio.currentTime = (Number(seek.value) / 100) * audio.duration;
  });

  volume.addEventListener('input', () => {
    audio.volume = Number(volume.value);
  });

  audio.addEventListener('ended', () => {
    playIcon.textContent = '▶';
    seek.value = 0;
  });

  audio.addEventListener('error', () => {
    console.error('Не удалось загрузить аудио:', audio.src, audio.error);
  });
});
