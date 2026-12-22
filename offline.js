(() => {
  const notice = document.getElementById('offlineStatus');
  const setNotice = (text) => { notice.textContent = text; };
  if (window.top !== window.self || !window.isSecureContext || !('serviceWorker' in navigator)) {
    setNotice('Para preparar el uso sin conexión, abre la app en su propio enlace HTTPS.');
    return;
  }
  const update = () => {
    if (navigator.serviceWorker.controller) setNotice('Lista para usar sin conexión en este dispositivo.');
  };
  if (navigator.serviceWorker.controller) update();
  else setNotice('Preparando el uso sin conexión…');
  navigator.serviceWorker.addEventListener('controllerchange', update);
  navigator.serviceWorker.register('./sw.js').then((registration) => {
    const watch = (worker) => {
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !navigator.serviceWorker.controller) {
          setNotice('No se pudo guardar la app. Vuelve a abrirla con conexión.');
        }
      });
    };
    watch(registration.installing);
    registration.addEventListener('updatefound', () => watch(registration.installing));
    update();
  }).catch(() => {
    if (!navigator.serviceWorker.controller) setNotice('No se pudo guardar la app. Vuelve a abrirla con conexión.');
  });
})();
