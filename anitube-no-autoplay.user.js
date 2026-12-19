// ==UserScript==
// @name         AniTube — без автозапуску опенінґів
// @namespace    anitube.in.ua
// @version      1.0.0
// @description  На сторінках «Опенінґи / Ендінґи» (…/themes.html) музика й відео не стартують самі. Плеєр запускається лише після вашого кліку або натискання клавіші.
// @match        https://anitube.in.ua/*/themes.html
// @match        https://anitube.in.ua/*themes.html*
// @run-at       document-start
// @grant        none
// @inject-into  page
// @sandbox      JavaScript
// ==/UserScript==

(function () {
  'use strict';

  // Чи вже була дія користувача на сторінці (клік, дотик, клавіша)
  let userActed = false;
  const markActed = () => { userActed = true; };
  ['pointerdown', 'mousedown', 'touchstart', 'keydown'].forEach((ev) =>
    window.addEventListener(ev, markActed, { capture: true, passive: true })
  );

  const inOpPlayer = (el) => !!(el && el.closest && el.closest('#op-player, .op-player'));

  // 1) Перехоплюємо play() для плеєра опенінґів, поки користувач нічого не зробив
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (!userActed && inOpPlayer(this)) {
      return Promise.resolve(); // тихо ігноруємо автозапуск
    }
    return origPlay.apply(this, arguments);
  };

  // 2) Страховка: якщо відтворення все ж почалося без дії користувача — одразу пауза
  document.addEventListener('play', (e) => {
    if (!userActed && inOpPlayer(e.target)) {
      e.target.pause();
    }
  }, true);
})();
