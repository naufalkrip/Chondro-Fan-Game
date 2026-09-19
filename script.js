/**
 * Coming Soon - Creative Brand Teaser Interaction Controller
 * Handles smooth mouse cursor aura tracking and 3D parallax hero card tilt.
 */

(function () {
  'use strict';

  const body = document.body;
  const heroCard = document.getElementById('heroCard');
  const ambientGlow = document.getElementById('ambientGlow');
  const logoWrapper = document.getElementById('logoWrapper');

  // Mouse & Lerp State
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let currentX = mouseX;
  let currentY = mouseY;

  let targetTiltX = 0;
  let targetTiltY = 0;
  let currentTiltX = 0;
  let currentTiltY = 0;

  let isHovering = false;
  let hasMoved = false;

  // Smoothing factor (lerp)
  const LERP_FACTOR = 0.08;
  const TILT_MAX = 8; // degrees of tilt

  // Pointer move handler
  function onPointerMove(e) {
    if (!hasMoved) {
      hasMoved = true;
      body.classList.add('has-moved');
    }

    mouseX = e.clientX;
    mouseY = e.clientY;

    // Calculate normalized coordinates (-1 to 1) from screen center
    const normX = (mouseX / window.innerWidth - 0.5) * 2;
    const normY = (mouseY / window.innerHeight - 0.5) * 2;

    // Invert Y for standard natural 3D tilt perspective
    targetTiltX = -normY * TILT_MAX;
    targetTiltY = normX * TILT_MAX;
  }

  // Animation Frame Loop
  function render() {
    // Smooth lerp for glow cursor
    currentX += (mouseX - currentX) * LERP_FACTOR;
    currentY += (mouseY - currentY) * LERP_FACTOR;

    if (ambientGlow) {
      ambientGlow.style.left = `${currentX}px`;
      ambientGlow.style.top = `${currentY}px`;
    }

    // Smooth lerp for 3D card tilt
    currentTiltX += (targetTiltX - currentTiltX) * 0.06;
    currentTiltY += (targetTiltY - currentTiltY) * 0.06;

    if (heroCard) {
      heroCard.style.transform = `rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg)`;
    }

    requestAnimationFrame(render);
  }

  // Window resize handler
  function onResize() {
    // Reset tilt on major resize or touch switches
    targetTiltX = 0;
    targetTiltY = 0;
  }

  // Gyroscope / Device orientation tilt on mobile (if available & permitted)
  function onDeviceOrientation(e) {
    if (e.beta === null || e.gamma === null) return;
    // beta: front-back tilt [-180, 180], gamma: left-right tilt [-90, 90]
    const clampedBeta = Math.max(-30, Math.min(30, e.beta - 45)); // assume holding at ~45deg
    const clampedGamma = Math.max(-30, Math.min(30, e.gamma));

    targetTiltX = -(clampedBeta / 30) * 6;
    targetTiltY = (clampedGamma / 30) * 6;
  }

  // Bind Events
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  if (window.DeviceOrientationEvent && typeof window.DeviceOrientationEvent.requestPermission !== 'function') {
    window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
  }

  // Start animation loop
  requestAnimationFrame(render);
})();
