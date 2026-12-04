/**
 * FALCON EYE — WEBSITE ENTRANCE VIDEO ANIMATION
 * Plays Falcon_Eye_cleaned.mp4 with audio on page load and smoothly fades out
 * into the existing Falcon Eye website without altering any page behavior.
 */
(function () {
  'use strict';

  function initVideoEntrance() {
    const overlay = document.getElementById('falcon-video-intro');
    const video = document.getElementById('falcon-intro-video');
    const audioPrompt = document.getElementById('falcon-audio-unlock');

    if (!overlay || !video) return;

    let finished = false;
    let fallbackTimer = null;

    function clearFallbackTimer() {
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    }

    function armFallbackTimer() {
      clearFallbackTimer();
      fallbackTimer = setTimeout(() => {
        if (!finished && (video.paused || video.readyState < 2)) {
          finishIntro();
        }
      }, 25000);
    }

    function hideAudioPrompt() {
      overlay.classList.remove('awaiting-audio-unlock');
      if (audioPrompt) {
        audioPrompt.classList.remove('visible');
      }
    }

    function showAudioPrompt() {
      overlay.classList.add('awaiting-audio-unlock');
      if (audioPrompt) {
        audioPrompt.classList.add('visible');
      }
    }

    function finishIntro() {
      if (finished) return;
      finished = true;
      clearFallbackTimer();
      hideAudioPrompt();

      document.removeEventListener('keydown', onKeyDown);
      overlay.removeEventListener('click', unlockAudioAndPlay);
      overlay.classList.add('video-intro-hidden');

      setTimeout(() => {
        try {
          video.pause();
        } catch (e) {}
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
      }, 950);
    }

    function unlockAudioAndPlay() {
      if (finished) return;
      if (!video.muted && !video.paused) return;

      hideAudioPrompt();
      // Restart from beginning if past the first second so all entrance SFX play
      if (video.currentTime > 1.0) {
        try {
          video.currentTime = 0;
        } catch (e) {}
      }
      video.muted = false;
      video.volume = 1.0;

      const p = video.play();
      if (p !== undefined) {
        p.catch(() => {});
      }
      armFallbackTimer();
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        finishIntro();
      } else if ((e.key === ' ' || e.key === 'Enter') && video.muted) {
        e.preventDefault();
        unlockAudioAndPlay();
      }
    }

    if (video.ended) {
      finishIntro();
      return;
    }

    video.addEventListener('ended', finishIntro, { once: true });

    const sources = video.querySelectorAll('source');
    const lastSource = sources.length > 0 ? sources[sources.length - 1] : null;
    if (lastSource) {
      lastSource.addEventListener('error', finishIntro, { once: true });
    }
    video.addEventListener('error', finishIntro, { once: true });

    document.addEventListener('keydown', onKeyDown);
    overlay.addEventListener('click', unlockAudioAndPlay);

    // Attempt unmuted playback first so sound works automatically when permitted
    function attemptPlayback() {
      video.muted = false;
      video.volume = 1.0;

      const unmutedAttempt = video.play();
      if (unmutedAttempt !== undefined) {
        unmutedAttempt
          .then(() => {
            hideAudioPrompt();
          })
          .catch(() => {
            // Browser autoplay policy blocked unmuted autoplay:
            // Play muted immediately and prompt user to click for full sound
            video.muted = true;
            showAudioPrompt();
            const mutedAttempt = video.play();
            if (mutedAttempt !== undefined) {
              mutedAttempt.catch(() => {
                finishIntro();
              });
            }
          });
      }
    }

    attemptPlayback();
    armFallbackTimer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVideoEntrance);
  } else {
    initVideoEntrance();
  }
})();
