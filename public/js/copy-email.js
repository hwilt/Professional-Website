/* Copy-to-clipboard for the contact email.

   The button is progressive enhancement: it ships hidden and is revealed below
   only once the Clipboard API is known to be usable, so it never renders
   without a working handler behind it. Everywhere else — no JS, or a
   non-secure origin, which the API requires — the mailto: link beside it is
   the fallback. */
(function () {
  var buttons = document.querySelectorAll('.copy-email');
  if (!buttons.length) return;
  if (!navigator.clipboard || !window.isSecureContext) return;

  /* Matches the slow (fade-out) duration in home.css. */
  var FADE_MS = 450;
  var SHOW_COPIED = 1800;

  Array.prototype.forEach.call(buttons, function (button) {
    var status = button.parentNode.querySelector('.copy-status');
    var timer;
    var clearTimer;

    function announce(text) {
      if (!status) return;
      clearTimeout(clearTimer);
      /* Empty first so a repeat copy is a real text change, which is what a
         screen reader announces on — setting 'copied' over 'copied' is not. */
      status.textContent = '';
      status.textContent = text;
      status.classList.add('is-shown');
    }

    button.hidden = false;

    button.addEventListener('click', function () {
      navigator.clipboard.writeText(button.dataset.copy).then(function () {
        button.classList.add('is-copied');
        announce('copied');

        clearTimeout(timer);
        timer = setTimeout(function () {
          button.classList.remove('is-copied');
          if (!status) return;

          status.classList.remove('is-shown');
          /* The text has to outlast the fade, or it disappears before it has
             finished fading. Cleared once the transition is done. */
          clearTimer = setTimeout(function () {
            status.textContent = '';
          }, FADE_MS);
        }, SHOW_COPIED);
      }, function () {
        /* Only reachable when the API itself refuses — a browser or extension
           blocking clipboard writes. Left on screen, since unlike the
           confirmation it's an instruction the reader still needs, and any
           pending reset is dropped so it can't wipe the message. */
        clearTimeout(timer);
        button.classList.remove('is-copied');
        announce('press ctrl+c to copy');
      });
    });
  });
})();
