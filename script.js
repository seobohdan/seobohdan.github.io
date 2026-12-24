document.addEventListener('DOMContentLoaded', () => {
  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return '--:--';
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = String(total % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const players = Array.from(document.querySelectorAll('.player'));
  const hint = document.querySelector('.audio-hint');

  const setHint = (text, isError = false) => {
    if (!hint) return;
    hint.textContent = text;
    hint.classList.toggle('is-error', isError);
  };

  const setPlayerUI = (player, isPlaying) => {
    player.classList.toggle('is-playing', isPlaying);
    const btn = player.querySelector('.play-button');
    if (btn) {
      btn.setAttribute('aria-pressed', String(isPlaying));
      const title = player.querySelector('.player-title')?.textContent?.trim() || 'трек';
      btn.setAttribute('aria-label', `${isPlaying ? 'Пауза' : 'Воспроизвести'} ${title}`);
    }
  };

  const pauseOtherPlayers = (currentAudio) => {
    players.forEach((other) => {
      const otherAudio = other.querySelector('audio');
      if (otherAudio && otherAudio !== currentAudio) {
        otherAudio.pause();
        setPlayerUI(other, false);
      }
    });
  };

  players.forEach((player) => {
    const audio = player.querySelector('audio');
    const playBtn = player.querySelector('.play-button');
    const currentEl = player.querySelector('.current-time');
    const durationEl = player.querySelector('.duration');
    const seek = player.querySelector('.seek');
    const volume = player.querySelector('.volume');
    const title = player.querySelector('.player-title')?.textContent?.replace(/\s+/g, ' ').trim() || 'Трек';
    const src = player.dataset.src;

    if (!audio || !playBtn || !src) return;

    let isSeeking = false;

    audio.preload = 'metadata';
    audio.src = src;
    if (volume) audio.volume = Number(volume.value) || 0.85;

    const updateDurationUI = () => {
      if (!durationEl) return;
      durationEl.textContent = formatTime(audio.duration);
    };

    const updateProgressUI = () => {
      const hasDuration = Number.isFinite(audio.duration) && audio.duration > 0;
      if (currentEl) {
        currentEl.textContent = hasDuration ? formatTime(audio.currentTime) : '0:00';
      }
      if (seek && !isSeeking) {
        if (!hasDuration) {
          seek.value = '0';
          return;
        }
        const ratio = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
        seek.value = String(Math.round(ratio * 1000));
      }
    };

    playBtn.addEventListener('click', async () => {
      if (audio.paused) {
        pauseOtherPlayers(audio);
        try {
          await audio.play();
          setPlayerUI(player, true);
          setHint(`Играет: ${title}`);
        } catch (err) {
          setPlayerUI(player, false);
          setHint(`Не удалось запустить ${title}. Проверьте ${src}.`, true);
          console.error('PLAY ERROR:', src, err);
        }
      } else {
        audio.pause();
      }
    });

    audio.addEventListener('play', () => {
      pauseOtherPlayers(audio);
      setPlayerUI(player, true);
    });

    audio.addEventListener('pause', () => {
      setPlayerUI(player, false);
    });

    audio.addEventListener('loadedmetadata', updateDurationUI);
    audio.addEventListener('durationchange', updateDurationUI);
    audio.addEventListener('timeupdate', updateProgressUI);

    const startSeek = () => {
      isSeeking = true;
    };

    const commitSeek = () => {
      if (!seek) return;
      const hasDuration = Number.isFinite(audio.duration) && audio.duration > 0;
      if (hasDuration) {
        const ratio = Number(seek.value) / 1000;
        const targetTime = Math.min(audio.duration, Math.max(0, ratio * audio.duration));
        audio.currentTime = targetTime;
        if (currentEl) currentEl.textContent = formatTime(targetTime);
      }
      isSeeking = false;
    };

    seek?.addEventListener('pointerdown', startSeek);
    seek?.addEventListener('mousedown', startSeek);
    seek?.addEventListener('touchstart', startSeek, { passive: true });

    seek?.addEventListener('input', () => {
      if (!seek) return;
      const hasDuration = Number.isFinite(audio.duration) && audio.duration > 0;
      if (!hasDuration) return;
      const previewTime = (Number(seek.value) / 1000) * audio.duration;
      if (currentEl) currentEl.textContent = formatTime(previewTime);
      if (!isSeeking) {
        audio.currentTime = previewTime;
      }
    });

    seek?.addEventListener('change', commitSeek);
    seek?.addEventListener('pointerup', commitSeek);
    seek?.addEventListener('mouseup', commitSeek);
    seek?.addEventListener('touchend', commitSeek);

    volume?.addEventListener('input', () => {
      audio.volume = Math.min(1, Math.max(0, Number(volume.value)));
    });

    audio.addEventListener('ended', () => {
      isSeeking = false;
      setPlayerUI(player, false);
      if (seek) seek.value = '0';
      if (currentEl) currentEl.textContent = '0:00';
      setHint('Воспроизведение завершено.');
    });

    audio.addEventListener('error', () => {
      isSeeking = false;
      setPlayerUI(player, false);
      if (durationEl) durationEl.textContent = '--:--';
      setHint(`Ошибка загрузки ${src} (код ${audio.error?.code ?? 'н/д'}).`, true);
    });
  });
});
