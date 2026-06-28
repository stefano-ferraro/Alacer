/* =============================================
   ALACER — script.js
   Funzionalità: navbar scroll, hamburger menu,
   animazioni reveal, validazione form
   ============================================= */


/* ===== ESECUZIONE DOPO IL CARICAMENTO DEL DOM ===== */
document.addEventListener('DOMContentLoaded', function () {

  /* -----------------------------------------------
     1. NAVBAR — effetto allo scroll
     Aggiunge la classe "scrolled" quando si scende
     oltre 60px dalla cima della pagina
     ----------------------------------------------- */
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });


  /* -----------------------------------------------
     2. HAMBURGER MENU — apertura/chiusura su mobile
     ----------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');

  hamburger.addEventListener('click', function () {
    // Toggle della classe "active" sul bottone
    hamburger.classList.toggle('active');
    // Toggle della classe "open" sul menu
    navLinks.classList.toggle('open');
    // Blocca lo scroll della pagina quando il menu è aperto
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Chiude il menu quando si clicca su un link
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });


  /* -----------------------------------------------
     3. SMOOTH SCROLL — scorrimento fluido
     Gestisce il clic sui link interni (#sezione)
     ----------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');

      // Ignora se è solo "#"
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        // Offset di 70px per compensare la navbar fissa
        const offsetTop = targetEl.getBoundingClientRect().top + window.pageYOffset - 70;
        window.scrollTo({ top: offsetTop, behavior: 'smooth' });
      }
    });
  });


  /* -----------------------------------------------
     4. REVEAL ANIMATION — animazione allo scroll
     Usa l'Intersection Observer per rilevare quando
     un elemento entra nel viewport e aggiunge
     la classe "visible" per animarlo
     ----------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  // Opzioni: attiva quando almeno il 15% dell'elemento è visibile
  const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -30px 0px'
  };

  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Smette di osservare dopo l'animazione (ottimizzazione)
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Osserva ogni elemento con classe "reveal"
  revealElements.forEach(function (el) {
    revealObserver.observe(el);
  });


  /* -----------------------------------------------
     5. ACTIVE NAV LINK — evidenzia la sezione attiva
     Cambia il colore del link nella navbar in base
     a quale sezione è visibile
     ----------------------------------------------- */
  const sections   = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  const sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        // Rimuove "active" da tutti i link
        navAnchors.forEach(function (a) { a.classList.remove('active-link'); });

        // Trova il link corrispondente alla sezione e lo attiva
        const id = entry.target.getAttribute('id');
        const matchingLink = document.querySelector('.nav-links a[href="#' + id + '"]');
        if (matchingLink) {
          matchingLink.classList.add('active-link');
        }
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });


  /* -----------------------------------------------
     6. FORM DI CONTATTO — validazione e feedback
     Mostra un messaggio di successo al submit
     (il form non ha backend, è solo frontend)
     ----------------------------------------------- */
  const form        = document.getElementById('contact-form');
  const successMsg  = document.getElementById('form-success');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault(); // Impedisce il reload della pagina

      // Prende i valori dei campi
      const nome     = form.querySelector('#nome').value.trim();
      const email    = form.querySelector('#email').value.trim();
      const oggetto  = form.querySelector('#oggetto').value.trim();
      const messaggio = form.querySelector('#messaggio').value.trim();

      // Validazione base: tutti i campi devono essere compilati
      if (!nome || !email || !oggetto || !messaggio) {
        showFormError('Compila tutti i campi obbligatori.');
        return;
      }

      // Validazione email con una semplice regex
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showFormError('Inserisci un indirizzo email valido.');
        return;
      }

      // Disabilita il pulsante durante l'invio
      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Invio in corso... <i class="fas fa-spinner fa-spin"></i>';

      // Invio reale a Formspree
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      })
      .then(function (response) {
        if (response.ok) {
          form.reset();
          successMsg.classList.add('active');
          setTimeout(function () { successMsg.classList.remove('active'); }, 5000);
        } else {
          return response.json().then(function (data) {
            var msg = (data.errors && data.errors.map(function (err) { return err.message; }).join(', ')) || "Errore durante l'invio. Riprova.";
            showFormError(msg);
          });
        }
      })
      .catch(function () {
        showFormError('Errore di rete. Controlla la connessione e riprova.');
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Invia messaggio <i class="fas fa-paper-plane"></i>';
      });
    });
  }

  /* Funzione helper per mostrare errori nel form */
  function showFormError(message) {
    // Rimuove eventuale errore precedente
    const existing = form.querySelector('.form-error-msg');
    if (existing) existing.remove();

    const errorDiv = document.createElement('div');
    errorDiv.className = 'form-error-msg';
    errorDiv.style.cssText = [
      'display:flex', 'align-items:center', 'gap:0.5rem',
      'margin-top:0.75rem', 'padding:0.75rem 1rem',
      'background:rgba(198,40,40,0.12)',
      'border:1px solid rgba(198,40,40,0.4)',
      'border-radius:7px', 'color:#ef9a9a', 'font-size:0.88rem'
    ].join(';');
    errorDiv.innerHTML = '<i class="fas fa-circle-exclamation"></i> ' + message;
    form.appendChild(errorDiv);

    // Rimuove automaticamente dopo 4 secondi
    setTimeout(function () { errorDiv.remove(); }, 4000);
  }


  /* -----------------------------------------------
     7. FAQ — accordion toggle
     ----------------------------------------------- */
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var isOpen = item.classList.contains('open');

      // Chiude tutti gli altri item aperti
      document.querySelectorAll('.faq-item.open').forEach(function (openItem) {
        openItem.classList.remove('open');
        openItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      // Apre/chiude quello cliccato
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });


  /* -----------------------------------------------
     8. ANNO CORRENTE NEL FOOTER
     Aggiorna automaticamente l'anno nel copyright
     ----------------------------------------------- */
  const footerYear = document.querySelector('.footer-bottom p');
  if (footerYear) {
    const year = new Date().getFullYear();
    footerYear.textContent = footerYear.textContent.replace('2024', year);
  }

}); // fine DOMContentLoaded


/* ===== STILE LINK ATTIVO (aggiunto dinamicamente via JS) ===== */
(function () {
  const style = document.createElement('style');
  style.textContent = '.active-link { color: var(--gold) !important; }';
  document.head.appendChild(style);
})();
