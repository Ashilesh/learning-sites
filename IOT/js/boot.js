/* start everything once all chapter files have registered */
(function () {
  function go() {
    if (!window.THREE) {
      document.querySelectorAll('[data-stage]').forEach(() => {});
    }
    IOT.boot();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
