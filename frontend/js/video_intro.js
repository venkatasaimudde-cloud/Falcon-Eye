/**
 * FALCON EYE — WEBSITE ENTRANCE VIDEO ANIMATION
 * Plays Falcon_Eye_cleaned.mp4 on page load and smoothly fades out
 * into the existing Falcon Eye website without altering any page behavior.
 */
(function () {
  'use strict';

  function initVideoEntrance() {
    const overlay = document.getElementById('falcon-video-intro');
    const video = document.getElementById('falcon-intro-video');

    if (!overlay || !video) return;

    let finished = false;
    let fallbackTimer = null;

    function finishIntro() {
      if (finished) return;
      finished = true;

      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }

      document.removeEventListener('keydown', onKeyDown);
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

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        finishIntro();
      }
    }

    // If the video already finished before script initialization
    if (video.ended) {
      finishIntro();
      return;
    }

    video.addEventListener('ended', finishIntro, { once: true });

    // If all <source> elements fail to load, reveal the website cleanly
    const sources = video.querySelectorAll('source');
    const lastSource = sources.length > 0 ? sources[sources.length - 1] : null;
    if (lastSource) {
      lastSource.addEventListener('error', finishIntro, { once: true });
    }
    video.addEventListener('error', finishIntro, { once: true });

    // Allow Escape key to dismiss without adding any overlay controls
    document.addEventListener('keydown', onKeyDown);

    // Unmute cleanly on user interaction if autoplay started muted
    overlay.addEventListener('click', () => {
      if (video.muted) {
        video.muted = false;
      }
    });

    // Ensure autoplay starts (muted first to comply with browser autoplay policies)
    const startPlayback = () => {
      if (video.paused && !video.ended) {
        video.muted = true;
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // If autoplay is completely blocked by browser settings, don't trap the user
            finishIntro();
          });
        }
      }
    };

    startPlayback();

    // Safety guard in case the video stalls indefinitely without firing ended/error
    fallbackTimer = setTimeout(() => {
      if (!finished && (video.paused || video.readyState < 2)) {
        finishIntro();
      }
    }, 20000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVideoEntrance);
  } else {
    initVideoEntrance();
  }
})();
