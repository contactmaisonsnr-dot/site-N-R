  document.querySelectorAll('[data-carousel]').forEach(carousel => {
    const track = carousel.querySelector('.carousel-track');
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dotsWrap = carousel.querySelector('.carousel-dots');
    let index = 0;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Aller à la photo ' + (i + 1));
      dot.addEventListener('click', e => { e.stopPropagation(); goToSlide(i); });
      dotsWrap.appendChild(dot);
    });

    const dots = dotsWrap.querySelectorAll('.carousel-dot');

    const looping = slides.length > 1;
    let position = looping ? 1 : 0;
    let moving = false;
    let finishTimer;
    const transition = getComputedStyle(track).transition;

    function placeTrack(animate) {
      track.style.transition = animate ? transition : 'none';
      track.style.transform = `translateX(-${position * 100}%)`;
    }

    function finishSlide() {
      clearTimeout(finishTimer);
      if (position === 0) position = slides.length;
      if (position === slides.length + 1) position = 1;
      placeTrack(false);
      moving = false;
    }

    if (looping) {
      const firstCopy = slides[0].cloneNode(true);
      const lastCopy = slides[slides.length - 1].cloneNode(true);
      for (const copy of [firstCopy, lastCopy]) {
        copy.setAttribute('aria-hidden', 'true');
        copy.removeAttribute('id');
        copy.removeAttribute('fetchpriority');
        copy.alt = '';
        copy.loading = carousel.closest('.lead-photo') ? 'eager' : 'lazy';
      }
      track.prepend(lastCopy);
      track.append(firstCopy);
      placeTrack(false);
      track.addEventListener('transitionend', event => {
        if (event.target === track && event.propertyName === 'transform') finishSlide();
      });
    }

    function goToSlide(i) {
      if (looping && moving) return;
      index = (i + slides.length) % slides.length;
      if (looping) {
        position = i < 0 ? 0 : i >= slides.length ? slides.length + 1 : index + 1;
        moving = true;
        void track.offsetWidth;
        placeTrack(true);
        finishTimer = setTimeout(finishSlide, 500);
      } else {
        track.style.transform = `translateX(-${index * 100}%)`;
      }
      dots.forEach((d, di) => d.classList.toggle('active', di === index));
    }

    if (carousel.closest('.lead-photo')) {
      let start = null;
      let suppressClickUntil = 0;
      carousel.style.touchAction = 'pan-y pinch-zoom';
      carousel.addEventListener('touchstart', event => {
        start = event.touches.length === 1 ? event.touches[0] : null;
      }, { passive: true });
      carousel.addEventListener('touchend', event => {
        if (!start || !event.changedTouches.length) return;
        const end = event.changedTouches[0];
        const horizontal = end.clientX - start.clientX;
        const vertical = end.clientY - start.clientY;
        start = null;
        if (Math.abs(horizontal) < 40 || Math.abs(horizontal) < Math.abs(vertical) * 1.3) return;
        suppressClickUntil = Date.now() + 500;
        goToSlide(index + (horizontal < 0 ? 1 : -1));
      }, { passive: true });
      carousel.addEventListener('touchcancel', () => { start = null; }, { passive: true });
      carousel.addEventListener('click', event => {
        if (Date.now() < suppressClickUntil) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      }, true);
    }
    carousel.querySelector('.carousel-prev').addEventListener('click', e => {
      e.stopPropagation();
      goToSlide(index - 1);
    });
    carousel.querySelector('.carousel-next').addEventListener('click', e => {
      e.stopPropagation();
      goToSlide(index + 1);
    });
  });

  document.getElementById('contact-form')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    const form = e.target;
    const confirm = document.getElementById('confirm');
    const btn = document.getElementById('submit-btn');
    const prenom = document.getElementById('prenom').value.trim();
    const email = document.getElementById('email').value.trim();
    if (!prenom || !email) {
      confirm.style.display = 'block';
      confirm.style.borderLeftColor = '#9E2D31';
      confirm.style.background = 'rgba(158,45,49,0.06)';
      confirm.textContent = 'Merci de renseigner au minimum votre prénom et votre adresse e-mail.';
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Envoi en cours…';
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        confirm.style.display = 'block';
        confirm.style.borderLeftColor = '#867B18';
        confirm.style.background = 'rgba(134,123,24,0.08)';
        confirm.textContent = 'Votre message a bien été envoyé. Je vous répondrai dans les 48h.';
        form.reset();
        setTimeout(() => { confirm.style.display = 'none'; }, 5000);
      } else {
        throw new Error();
      }
    } catch {
      confirm.style.display = 'block';
      confirm.style.borderLeftColor = '#9E2D31';
      confirm.style.background = 'rgba(158,45,49,0.06)';
      confirm.textContent = 'Une erreur est survenue. Merci de réessayer ou de me contacter directement par e-mail.';
    }
    btn.disabled = false;
    btn.innerHTML = 'Envoyer le message <svg viewBox="0 0 14 14"><path d="M2 7h10M8 3l4 4-4 4"/></svg>';
  });


const profileButtons = document.querySelectorAll('.audience button');
for (const button of profileButtons) {
  button.addEventListener('click', () => {
    for (const choice of profileButtons) {
      const active = choice === button;
      choice.setAttribute('aria-pressed', String(active));
      document.getElementById(choice.getAttribute('aria-controls')).hidden = !active;
    }
    document.querySelector('input[name="profil"]').value = button.textContent;
  });
}

if (document.querySelector('.meuble-toggle')) {


 const illustrationTrigger = document.querySelector('.meuble-toggle');
 const illustration = document.getElementById('meuble-example');
 const illustrationDialog = document.createElement('dialog');
 illustrationDialog.className = 'illustration-dialog';
 illustrationDialog.setAttribute('aria-label', 'Meuble d’entrée sur mesure');
 illustrationDialog.innerHTML = '<button type="button" class="close-illustration">Fermer ×</button>';
 illustration.hidden = false;
 document.getElementById('meuble-elevation').hidden = false;
 illustrationDialog.append(illustration);
 const schema = illustration.querySelector('#meuble-elevation');
 const zoomButton = document.createElement('button');
 zoomButton.type = 'button';
 zoomButton.className = 'schema-zoom';
 zoomButton.textContent = 'Agrandir le schéma +';
 zoomButton.setAttribute('aria-pressed', 'false');
 const panel = document.createElement('div');
 panel.className = 'schema-panel';
 schema.before(panel);
 panel.append(zoomButton, schema);
 function toggleSchemaZoom() {
   const enlarged = schema.classList.toggle('zoomed');
   illustrationDialog.classList.toggle('schema-expanded', enlarged);
   zoomButton.setAttribute('aria-pressed', String(enlarged));
   zoomButton.textContent = enlarged ? 'Réduire le schéma −' : 'Agrandir le schéma +';
 }
 zoomButton.addEventListener('click', toggleSchemaZoom);
 schema.querySelector('img').addEventListener('click', toggleSchemaZoom);
 document.body.append(illustrationDialog);
 illustrationTrigger.addEventListener('click', () => illustrationDialog.showModal());
 illustrationDialog.querySelector('.close-illustration').addEventListener('click', () => illustrationDialog.close());
 illustrationDialog.addEventListener('click', event => { if (event.target === illustrationDialog) illustrationDialog.close(); });

}

// Returning from a project through the existing button restores the gallery.
const backLink = document.querySelector('#projects-back');
backLink?.addEventListener('click', event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (document.referrer && history.length > 1) {
    const referrer = new URL(document.referrer);
    if (referrer.origin === location.origin && referrer.pathname === '/projets/') {
      event.preventDefault();
      history.back();
    }
  }
});
