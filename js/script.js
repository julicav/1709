document.addEventListener('DOMContentLoaded', function(){
  const form = document.getElementById('message-form');
  const list = document.getElementById('messages-list');
  const input = document.getElementById('msg-input');
  const lightbox = document.getElementById('lightbox');
  const lbImage = lightbox.querySelector('.lb-image');
  const lbCaption = lightbox.querySelector('.lb-caption');
  const lbClose = lightbox.querySelector('.lb-close');
  const lbDownload = document.getElementById('lb-download');
  const music = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');
  const counterDays = document.getElementById('counter-days');
  const confettiRoot = document.getElementById('confetti');
  const darkToggle = document.getElementById('dark-toggle');

  // Gallery lightbox
  document.querySelectorAll('.gallery-grid a.photo').forEach(a => {
    a.addEventListener('click', function(e){
      e.preventDefault();
      const src = a.getAttribute('href');
      const caption = a.dataset.caption || '';
      lbImage.src = src;
      lbImage.alt = caption;
      lbCaption.textContent = caption;
      lightbox.setAttribute('aria-hidden','false');
      lbDownload.href = src;
      lbDownload.setAttribute('download', src.split('/').pop());
    });
  });
  lbClose.addEventListener('click', () => lightbox.setAttribute('aria-hidden','true'));
  lightbox.addEventListener('click', (e) => { if(e.target === lightbox) lightbox.setAttribute('aria-hidden','true') });

  // Lightbox keyboard navigation
  document.addEventListener('keydown', (e) => {
    if(lightbox.getAttribute('aria-hidden') === 'false'){
      if(e.key === 'Escape') lightbox.setAttribute('aria-hidden','true');
      if(e.key === 'ArrowRight') navigateLightbox(1);
      if(e.key === 'ArrowLeft') navigateLightbox(-1);
    }
  });

  const gallery = Array.from(document.querySelectorAll('.gallery-grid a.photo'));
  function navigateLightbox(dir){
    const idx = gallery.findIndex(a => a.getAttribute('href') === lbImage.getAttribute('src'));
    let next = idx + dir;
    if(next < 0) next = gallery.length -1;
    if(next >= gallery.length) next = 0;
    const a = gallery[next];
    lbImage.src = a.getAttribute('href');
    lbCaption.textContent = a.dataset.caption || '';
    lbDownload.href = a.getAttribute('href');
    lbDownload.setAttribute('download', a.getAttribute('href').split('/').pop());
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    const text = input.value.trim();
    if(!text) return;
    const article = document.createElement('article');
    const id = 'msg-' + Date.now();
    article.className = 'message';
    article.dataset.id = id;
    const p = document.createElement('p');
    p.textContent = text;
    const footer = document.createElement('footer');
    footer.textContent = '— Tú';
    article.appendChild(p);
    article.appendChild(footer);
    // add reactions container
    const reacts = document.createElement('div'); reacts.className = 'message-reactions';
    reacts.innerHTML = `<button class="reaction-btn" data-reaction="heart">❤ <span class="reaction-count">0</span></button> <button class="reaction-btn" data-reaction="star">★ <span class="reaction-count">0</span></button>`;
    article.appendChild(reacts);
    list.prepend(article);
    saveMessage(text);
    input.value = '';
    attachReactionHandlers(article);
  });

  function escapeHtml(s){
    return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  }

  // Simple reveal-on-scroll
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(ent => { if(ent.isIntersecting) ent.target.classList.add('visible'); });
  }, {threshold:0.12});
  reveals.forEach(r => io.observe(r));

  // Typing effect for subtitle (play once)
  (function typingSubtitle(){
    const el = document.querySelector('.hero-card .subtitle');
    if(!el) return;
    const text = el.textContent.trim();
    el.textContent = '';
    let i = 0;
    const speed = 36;
    function step(){
      if(i <= text.length){ el.textContent = text.slice(0,i); i++; setTimeout(step, speed); }
      else { el.style.borderRight = 'none'; }
    }
    // start slightly delayed
    setTimeout(step, 600);
  })();

  // Improved tilt/parallax on cards and photos with pointer and touch support and rAF smoothing
  (function tiltCards(){
    const targets = document.querySelectorAll('.tcard, .altar-item, .gallery-grid .photo');
    targets.forEach(el => {
      el.classList.add('tilt');
      let rect = null;
      let raf = null;
      let state = {mx: 0, my: 0, rx: 0, ry: 0};

      function updateTransform(){
        el.style.transform = `perspective(700px) rotateX(${state.rx}deg) rotateY(${state.ry}deg) translateZ(0)`;
        raf = null;
      }

      function schedule(){ if(!raf) raf = requestAnimationFrame(updateTransform); }

      function onPointerMove(clientX, clientY){
        rect = rect || el.getBoundingClientRect();
        const cx = rect.left + rect.width/2;

      const cy = rect.top + rect.height/2;
      const dx = (clientX - cx) / rect.width;
      const dy = (clientY - cy) / rect.height;
      const maxTilt = 8; // degrees
      // smooth interpolation
      state.rx = (-dy * maxTilt).toFixed(2);
      state.ry = (dx * maxTilt).toFixed(2);
      schedule();
      }

      function reset(){
        state.rx = 0; state.ry = 0; rect = null; schedule();
      }

      // Pointer events handle mouse and touch cohesively
      el.addEventListener('pointerenter', (e) => { el.setPointerCapture && el.setPointerCapture(e.pointerId); rect = el.getBoundingClientRect(); });
      el.addEventListener('pointermove', (e) => { onPointerMove(e.clientX, e.clientY); });
      el.addEventListener('pointerleave', (e) => { try{ el.releasePointerCapture && el.releasePointerCapture(e.pointerId);}catch(_){} reset(); });

      // fallback for older browsers
      el.addEventListener('mousemove', (e) => { onPointerMove(e.clientX, e.clientY); });
      el.addEventListener('touchmove', (e) => { if(e.touches && e.touches[0]) onPointerMove(e.touches[0].clientX, e.touches[0].clientY); }, {passive:true});
      el.addEventListener('mouseleave', reset);
    });
  })();

  // Polaroid randomization: run once on load to assign subtle base rotations
  (function polaroidizeInit(){
    const photos = document.querySelectorAll('.gallery-grid .photo');
    photos.forEach((el, i) => {
      const r = (Math.random()*10 - 5).toFixed(2); // -5deg..+5deg
      el.style.setProperty('--base-rot', r + 'deg');
      el.setAttribute('data-base-rotate', 'true');
      const tx = (Math.random()*6 - 3).toFixed(1);
      const ty = (Math.random()*6 - 3).toFixed(1);
      // append translate offset while preserving existing transform if any
      el.style.transform = `rotate(${r}deg) translate(${tx}px, ${ty}px)`;
    });
  })();

  // Hero parallax layers (mouse + scroll)
  (function heroParallax(){
    const root = document.querySelector('.hero-bg');
    if(!root) return;
    const layers = Array.from(root.querySelectorAll('.hero-layer'));
    if(!layers.length) return;
    let mouseX = 0, mouseY = 0, scrollY = window.scrollY || 0;
    let vw = window.innerWidth, vh = window.innerHeight;
    let ticking = false;

    function onResize(){ vw = window.innerWidth; vh = window.innerHeight; }
    function onMouse(e){ mouseX = (e.clientX / vw - 0.5); mouseY = (e.clientY / vh - 0.5); requestTick(); }
    function onScroll(){ scrollY = window.scrollY || 0; requestTick(); }

    function requestTick(){ if(!ticking){ requestAnimationFrame(update); ticking = true; } }

    function update(){
      layers.forEach(layer => {
        const depth = parseFloat(layer.dataset.depth || '0.08');
        const x = mouseX * depth * 60; // move more horizontally
        const y = (mouseY * depth * 40) + (scrollY * depth * 0.03);
        layer.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.02)`;
      });
      ticking = false;
    }

    window.addEventListener('mousemove', onMouse, {passive:true});
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('resize', onResize);
    // gentle initial motion
    setTimeout(()=>{ mouseX = 0.02; mouseY = -0.01; requestTick(); }, 400);
  })();

  // Music toggle
  const volInput = document.getElementById('music-volume');
  const muteBtn = document.getElementById('music-mute');
  // Restore volume/mute from localStorage
  try{
    const vol = parseFloat(localStorage.getItem('anniv_music_volume_v1'));
    if(!isNaN(vol) && volInput) { volInput.value = vol; music.volume = vol; }
    const muted = localStorage.getItem('anniv_music_muted_v1') === '1';
    if(muted){ music.muted = true; if(muteBtn) muteBtn.setAttribute('aria-pressed','true'); }
  }catch(e){ /* ignore */ }

  function updateMusicButton(){
    if(music.paused){ musicToggle.textContent = '▶ Reproducir música'; musicToggle.setAttribute('aria-pressed','false'); }
    else { musicToggle.textContent = '⏸ Pausar música'; musicToggle.setAttribute('aria-pressed','true'); }
  }

  musicToggle.addEventListener('click', async () => {
    if(music.paused){
      try{ await music.play(); updateMusicButton(); }
      catch(e){ alert('No se pudo reproducir la música. Asegúrate de tener interacción y un archivo válido en `assets/mi-cancion.mp3`.'); }
    } else { music.pause(); updateMusicButton(); }
  });

  if(volInput){
    volInput.addEventListener('input', ()=>{
      const v = parseFloat(volInput.value);
      music.volume = v; localStorage.setItem('anniv_music_volume_v1', String(v));
      if(music.muted && v > 0) { music.muted = false; localStorage.setItem('anniv_music_muted_v1','0'); if(muteBtn) muteBtn.setAttribute('aria-pressed','false'); }
    });
  }
  if(muteBtn){
    muteBtn.addEventListener('click', ()=>{
      music.muted = !music.muted; localStorage.setItem('anniv_music_muted_v1', music.muted ? '1' : '0'); muteBtn.setAttribute('aria-pressed', music.muted ? 'true' : 'false');
    });
  }

  // Counter: mostrar años/meses/días desde la fecha de inicio del noviazgo
  function updateCounter(){
    const start = new Date('2024-09-17T00:00:00');
    const now = new Date();
    if(now < start){ counterDays.textContent = '0'; return; }
    // calcular diferencia en años, meses, días
    let y = now.getFullYear() - start.getFullYear();
    let m = now.getMonth() - start.getMonth();
    let d = now.getDate() - start.getDate();
    if(d < 0){ m -= 1; const prev = new Date(now.getFullYear(), now.getMonth(), 0); d += prev.getDate(); }
    if(m < 0){ y -= 1; m += 12; }
    counterDays.textContent = `${y} años · ${m} meses · ${d} días`;
  }
  updateCounter();
  setInterval(updateCounter, 1000*60*60);

  // Confetti simple (añade piezas y las deja caer)
  function launchConfetti(count = 40){
    if(!confettiRoot) return;
    const colors = ['#ff2d95','#00e5b4','#ffd400','#7c5cff','#ff7fbf','#00ffd5'];
    for(let i=0;i<count;i++){
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.background = colors[Math.floor(Math.random()*colors.length)];
      el.style.left = Math.random()*100 + '%';
      el.style.width = (8 + Math.random()*10) + 'px';
      el.style.height = (10 + Math.random()*14) + 'px';
      el.style.animationDuration = (3 + Math.random()*2) + 's';
      el.style.transform = `translateY(-20vh) rotate(${Math.random()*360}deg)`;
      confettiRoot.appendChild(el);
      // eliminar después de animar
      setTimeout(()=> el.remove(), 5000);
    }
  }
  // Lanzar confetti al cargar la página (pero solo una vez)
  setTimeout(()=> launchConfetti(36), 800);

  // localStorage messages persistence
  function saveMessage(text){
    try{
      const key = 'anniv_messages_v1';
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      stored.unshift({text:text, time:Date.now()});
      localStorage.setItem(key, JSON.stringify(stored.slice(0,200)));
    }catch(e){ console.warn('No se pudo guardar mensaje', e); }
  }
  function loadMessages(){
    try{
      const key = 'anniv_messages_v1';
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      stored.forEach(m => {
        const article = document.createElement('article');
        article.className = 'message';
        const p = document.createElement('p'); p.textContent = m.text;
        const footer = document.createElement('footer'); footer.textContent = '— Tú';
        article.appendChild(p); article.appendChild(footer);
        // reactions
        const reacts = document.createElement('div'); reacts.className = 'message-reactions';
        const heartCount = (m.reactions && m.reactions.heart) || 0;
        const starCount = (m.reactions && m.reactions.star) || 0;
        reacts.innerHTML = `<button class="reaction-btn" data-reaction="heart">❤ <span class="reaction-count">${heartCount}</span></button> <button class="reaction-btn" data-reaction="star">★ <span class="reaction-count">${starCount}</span></button>`;
        article.appendChild(reacts);
        list.appendChild(article);
        attachReactionHandlers(article);
      });
    }catch(e){ console.warn('No se pudieron cargar mensajes', e); }
  }
  loadMessages();

  // Exportar y limpiar mensajes
  const exportBtn = document.getElementById('export-messages');
  const clearBtn = document.getElementById('clear-messages');
  if(exportBtn) exportBtn.addEventListener('click', exportMessages);
  if(clearBtn) clearBtn.addEventListener('click', clearMessages);

  function exportMessages(){
    try{
      const key = 'anniv_messages_v1';
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      const blob = new Blob([JSON.stringify(stored, null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mensajes_anniv_' + (new Date()).toISOString().slice(0,10) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Mensajes exportados correctamente');
      updateMessageButtons();
    }catch(e){ console.warn('No se pudieron exportar mensajes', e); alert('Error al exportar mensajes'); }
  }

  function clearMessages(){
    if(!confirm('¿Seguro que quieres borrar todos los mensajes guardados? Esta acción no se puede deshacer.')) return;
    try{
      const key = 'anniv_messages_v1';
      localStorage.removeItem(key);
      // limpiar DOM
      while(list.firstChild) list.removeChild(list.firstChild);
      // opcional: mostrar mensaje de estado
      const info = document.createElement('article');
      info.className = 'message';
      const p = document.createElement('p'); p.textContent = 'No hay mensajes todavía. Sé el primero en dejar uno.';
      info.appendChild(p);
      list.appendChild(info);
      showToast('Mensajes borrados');
      updateMessageButtons();
    }catch(e){ console.warn('No se pudieron borrar mensajes', e); alert('Error al borrar mensajes'); }
  }

  // Toast notifications
  function showToast(text, ms = 2200){
    const div = document.createElement('div');
    div.className = 'toast';
    div.textContent = text;
    document.body.appendChild(div);
    // force reflow
    void div.offsetWidth;
    div.classList.add('show');
    setTimeout(()=>{ div.classList.remove('show'); setTimeout(()=> div.remove(), 300); }, ms);
  }

  // Habilitar/Deshabilitar botones según existencia de mensajes
  function updateMessageButtons(){
    try{
      const key = 'anniv_messages_v1';
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      const has = Array.isArray(stored) && stored.length > 0;
      if(exportBtn) exportBtn.disabled = !has;
      if(clearBtn) clearBtn.disabled = !has;
    }catch(e){ if(exportBtn) exportBtn.disabled = true; if(clearBtn) clearBtn.disabled = true; }
  }

  // Inicializar estado de botones
  updateMessageButtons();

  // Manejo de imágenes rotas en la sección `#gustos`
  (function setupGustosImageFallback(){
    const gustosSection = document.getElementById('gustos');
    if(!gustosSection) return;
    const imgs = gustosSection.querySelectorAll('img');
    const missing = [];
    const placeholder = 'data:image/svg+xml;utf8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">'
      + '<rect width="100%" height="100%" fill="#f3f4f6"/>'
      + '<text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" fill="#cbd5e1" font-size="20">Imagen no encontrada</text>'
      + '<text x="50%" y="60%" dominant-baseline="middle" text-anchor="middle" fill="#e2e8f0" font-size="14">(sube attachment-N.jpg o renombra archivo)</text>'
      + '</svg>'
    );

    imgs.forEach(img => {
      if(!img.complete) {
        // si la imagen aún no cargó, attach error handler
        img.addEventListener('error', onError);
        // también validar si src apunta a archivo inexistente (fetch metadata)
      } else if(img.naturalWidth === 0){
        onError({target: img});
      }
    });

    function onError(e){
      const img = e.target || e;
      const src = img.getAttribute('src') || '';
      if(!src) return;
      missing.push(src);
      console.warn('GUSTOS image missing:', src);
      img.src = placeholder;
      img.alt = 'Imagen no encontrada';
    }

    if(missing.length) console.info('GUSTOS missing images:', missing);
  })();

  // Reactions handling
  function attachReactionHandlers(rootEl){
    const buttons = rootEl.querySelectorAll('.reaction-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const reaction = btn.dataset.reaction;
        const countSpan = btn.querySelector('.reaction-count');
        let count = parseInt(countSpan.textContent || '0', 10) || 0;
        // toggle active and increment
        const active = btn.classList.contains('active');
        if(active){ count = Math.max(0, count-1); btn.classList.remove('active'); }
        else { count = count + 1; btn.classList.add('active'); btn.classList.add('pop'); setTimeout(()=> btn.classList.remove('pop'), 420); }
        countSpan.textContent = count;
        // persist to localStorage by matching message id if exists
        const article = btn.closest('.message');
        if(article && article.dataset && article.dataset.id){
          persistReaction(article.dataset.id, reaction, count);
        }
      });
    });
  }

  function persistReaction(msgId, reaction, count){
    try{
      const key = 'anniv_messages_v1';
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      // find by time-based id suffix or attach reactions to last matching message text if not found
      let found = null;
      for(const item of stored){ if(item._id === msgId || item.id === msgId || item._id === msgId) { found = item; break; } }
      if(!found){
        // attempt to find by approximate timestamp encoded in id (msg-<ts>)
        const ts = parseInt((msgId||'').split('-')[1]||'0',10);
        found = stored.find(s => Math.abs((s.time||0) - ts) < 3000);
      }
      if(found){ found.reactions = found.reactions || {}; found.reactions[reaction] = count; localStorage.setItem(key, JSON.stringify(stored)); }
    }catch(e){ console.warn('No se pudo persistir reacción', e); }
  }

  // attach to existing messages list
  document.querySelectorAll('#messages-list .message').forEach(m => attachReactionHandlers(m));

  // Dark mode toggle
  (function darkMode(){
    const KEY = 'anniv_dark_v1';
    function apply(isDark){ document.documentElement.classList.toggle('dark', !!isDark); if(darkToggle) darkToggle.setAttribute('aria-pressed', !!isDark ? 'true' : 'false'); }
    // restore
    try{ const val = localStorage.getItem(KEY); apply(val === '1'); }catch(e){}
    if(darkToggle) darkToggle.addEventListener('click', ()=>{ try{ const cur = document.documentElement.classList.toggle('dark'); localStorage.setItem(KEY, cur ? '1' : '0'); darkToggle.setAttribute('aria-pressed', cur ? 'true' : 'false'); }catch(e){}});
  })();

  // Timeline dynamic management
  (function timelineModule(){
    const TKEY = 'anniv_timeline_v1';
    const form = document.getElementById('timeline-form');
    const listEl = document.getElementById('timeline-list');
    const exportTlBtn = document.getElementById('timeline-export');

    function loadTimeline(){
      try{
        return JSON.parse(localStorage.getItem(TKEY) || '[]');
      }catch(e){ console.warn('Error reading timeline', e); return [] }
    }
    function saveTimeline(arr){
      try{ localStorage.setItem(TKEY, JSON.stringify(arr)); }
      catch(e){ console.warn('Error saving timeline', e); }
    }

    function renderTimeline(){
      const data = loadTimeline().slice().sort((a,b) => new Date(b.date) - new Date(a.date));
      listEl.innerHTML = '';
      if(!data.length){
        const empty = document.createElement('div'); empty.className = 'timeline-node'; empty.textContent = 'Aún no hay eventos en la cronología.'; listEl.appendChild(empty); return;
      }
      data.forEach((ev, idx) => {
        const node = document.createElement('div'); node.className = 'timeline-node reveal';
        const dot = document.createElement('div'); dot.className = 'dot'; dot.textContent = '♥';
        const content = document.createElement('div'); content.className = 'content pop-in';
        const title = document.createElement('strong'); title.textContent = ev.title || '(Sin título)';
        const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = (new Date(ev.date)).toLocaleDateString() + (ev.location ? (' · ' + ev.location) : '');
        const desc = document.createElement('div'); desc.textContent = ev.desc || '';
        const controls = document.createElement('div'); controls.className = 'controls';
        const edit = document.createElement('button'); edit.className = 'btn ghost'; edit.textContent = 'Editar';
        const del = document.createElement('button'); del.className = 'btn'; del.textContent = 'Borrar';
        edit.addEventListener('click', () => openEdit(ev));
        del.addEventListener('click', () => removeEvent(ev));
        controls.appendChild(edit); controls.appendChild(del);
        content.appendChild(title); content.appendChild(meta); content.appendChild(desc); content.appendChild(controls);
        node.appendChild(dot); node.appendChild(content);
        listEl.appendChild(node);
        // allow reveal observer to pick it up
        setTimeout(()=> node.classList.add('visible'), 80 * (idx+1));
      });
    }

    function addEvent(obj){
      const arr = loadTimeline();
      arr.push(Object.assign({id: Date.now()}, obj));
      saveTimeline(arr);
      renderTimeline();
      showToast('Evento añadido');
    }

    function parseQuickEntry(raw){
      if(!raw || !raw.trim()) return null;
      // formatos: YYYY-MM-DD: text   or DD/MM/YYYY: text  or DD-MM-YYYY: text
      const parts = raw.split(':');
      if(parts.length < 2) return null;
      const datePart = parts.shift().trim();
      const rest = parts.join(':').trim();
      let d = null;
      // try YYYY-MM-DD
      if(/^\d{4}-\d{2}-\d{2}$/.test(datePart)) d = new Date(datePart);
      // try DD/MM/YYYY
      else if(/^\d{2}\/\d{2}\/\d{4}$/.test(datePart)){
        const [dd,mm,yy] = datePart.split('/'); d = new Date(`${yy}-${mm}-${dd}`);
      }
      // try DD-MM-YYYY
      else if(/^\d{2}-\d{2}-\d{4}$/.test(datePart)){
        const [dd,mm,yy] = datePart.split('-'); d = new Date(`${yy}-${mm}-${dd}`);
      }
      if(!d || isNaN(d.getTime())) return null;
      return { date: d.toISOString().slice(0,10), title: rest.slice(0,60), desc: rest };
    }

    function openEdit(ev){
      // rellenar el formulario para editar (simple replace on submit)
      document.getElementById('ev-date').value = ev.date.slice(0,10);
      document.getElementById('ev-title').value = ev.title || '';
      document.getElementById('ev-location').value = ev.location || '';
      document.getElementById('ev-desc').value = ev.desc || '';
      document.getElementById('ev-raw').value = `${ev.date.slice(0,10)}: ${ev.title}${ev.desc ? ' - ' + ev.desc : ''}`;
      // change submit handler temporarily
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.textContent = 'Guardar cambios';
      const handler = function(e){
        e.preventDefault();
        const updated = {
          id: ev.id,
          date: document.getElementById('ev-date').value,
          title: document.getElementById('ev-title').value,
          location: document.getElementById('ev-location').value,
          desc: document.getElementById('ev-desc').value
        };
        const arr = loadTimeline().map(x => x.id === ev.id ? updated : x);
        saveTimeline(arr);
        renderTimeline();
        showToast('Evento actualizado');
        submitBtn.textContent = 'Agregar evento';
        form.removeEventListener('submit', handler);
        form.reset();
      };
      form.addEventListener('submit', handler);
    }

    function removeEvent(ev){
      if(!confirm('¿Borrar este evento?')) return;
      const arr = loadTimeline().filter(x => x.id !== ev.id);
      saveTimeline(arr);
      renderTimeline();
      showToast('Evento borrado');
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = document.getElementById('ev-raw').value.trim();
      let obj = null;
      if(raw){
        const p = parseQuickEntry(raw);
        if(p){ obj = { date: p.date, title: p.title, location: '', desc: p.desc }; }
        else {
          // if raw not parseable, fallback to using as description
          obj = { date: document.getElementById('ev-date').value, title: document.getElementById('ev-title').value || 'Evento', location: document.getElementById('ev-location').value, desc: raw };
        }
      } else {
        obj = {
          date: document.getElementById('ev-date').value,
          title: document.getElementById('ev-title').value,
          location: document.getElementById('ev-location').value,
          desc: document.getElementById('ev-desc').value
        };
      }
      if(!obj.date || !obj.title) { alert('Fecha y título son obligatorios'); return; }
      addEvent(obj);
      form.reset();
    });

    if(exportTlBtn) exportTlBtn.addEventListener('click', ()=>{
      try{
        const arr = loadTimeline();
        const blob = new Blob([JSON.stringify(arr, null, 2)], {type:'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'cronologia_' + (new Date()).toISOString().slice(0,10) + '.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
        showToast('Cronología exportada');
      }catch(e){ console.warn('Error export timeline', e); alert('Error al exportar cronología'); }
    });

    // Importar cronología
    const importFileInput = document.getElementById('timeline-import-file');
    const importBtn = document.getElementById('timeline-import-btn');
    if(importBtn) importBtn.addEventListener('click', () => {
      if(!importFileInput || !importFileInput.files || !importFileInput.files[0]){ alert('Selecciona un archivo JSON primero'); return; }
      const f = importFileInput.files[0];
      const reader = new FileReader();
      reader.onload = function(ev){
        try{
          const parsed = JSON.parse(ev.target.result);
          if(!Array.isArray(parsed)){ alert('Formato inválido: se esperaba un arreglo de eventos.'); return; }
          // basic validation
          const ok = parsed.every(x => x && x.date && x.title);
          if(!ok){ if(!confirm('Algunos objetos no parecen tener date/title. Deseas intentar importar igual (filtrando objetos inválidos)?')) return; }
          const valid = parsed.filter(x => x && x.date && x.title).map(x => ({ id: x.id || Date.now() + Math.random(), date: x.date, title: x.title, location: x.location || '', desc: x.desc || '' }));
          if(!confirm('¿Deseas reemplazar la cronología actual? (Cancelar = fusionar)')){
            const existing = loadTimeline();
            const merged = existing.concat(valid);
            saveTimeline(merged);
            showToast('Cronología fusionada');
          } else {
            saveTimeline(valid);
            showToast('Cronología reemplazada');
          }
          renderTimeline();
        }catch(e){ console.warn('Error parsing import file', e); alert('Error leyendo el archivo JSON'); }
      };
      reader.readAsText(f);
    });

    // initial render
    renderTimeline();
  })();

  // Memory Movie MVP (improved: TTS synchronization, abort/cancel, subtitle wrapping)
  (function memoryMovie(){
    const playBtn = document.getElementById('play-movie');
    const modal = document.getElementById('movie-modal');
    const canvas = document.getElementById('movie-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const subtitles = document.getElementById('movie-subtitles');
    const closeBtn = document.getElementById('movie-close');
    if(!playBtn || !modal || !canvas || !ctx) return;

    let abortCtrl = null;

    function gatherSequence(){
      const seq = (JSON.parse(localStorage.getItem('anniv_timeline_v1')||'[]') || []).slice().sort((a,b) => new Date(a.date) - new Date(b.date));
      const photos = Array.from(document.querySelectorAll('.gallery-grid a.photo'));
      return seq.map((ev, i) => ({
        title: ev.title || '(Sin título)',
        desc: ev.desc || '',
        date: ev.date || '',
        img: photos.length ? photos[i % photos.length].getAttribute('href') : null
      }));
    }

    function loadImage(src){
      return new Promise((res, rej) => {
        if(!src) return res(null);
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => res(im);
        im.onerror = () => res(null);
        im.src = src;
      });
    }

    function wrapTextLines(text, maxChars = 48){
      if(!text) return [''];
      const words = text.split(/\s+/g);
      const lines = [];
      let cur = '';
      words.forEach(w => {
        if((cur + ' ' + w).trim().length <= maxChars) cur = (cur + ' ' + w).trim();
        else { lines.push(cur); cur = w; }
      });
      if(cur) lines.push(cur);
      return lines;
    }

    function speak(text, signal){
      if(!text || !window.speechSynthesis) return Promise.resolve();
      return new Promise((res, rej) => {
        if(signal && signal.aborted) return res();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'es-ES'; u.rate = 1; u.pitch = 1;
        u.onend = () => res();
        u.onerror = (e) => { console.warn('TTS error', e); res(); };
        // cancel prior utterances to avoid overlap
        try{ window.speechSynthesis.cancel(); }catch(e){}
        // listen for abort to cancel the utterance
        if(signal){
          const onAbort = () => { try{ window.speechSynthesis.cancel(); }catch(e){} signal.removeEventListener('abort', onAbort); res(); };
          signal.addEventListener('abort', onAbort);
        }
        try{ window.speechSynthesis.speak(u); }
        catch(e){ console.warn('speak failed', e); res(); }
      });
    }

    function showSubtitles(item){
      if(!subtitles) return;
      const text = (item.title || '') + (item.desc ? (' — ' + item.desc) : '');
      const lines = wrapTextLines(text, 46);
      subtitles.innerHTML = lines.map(l => `<div class="line">${escapeHtml(l)}</div>`).join('');
      subtitles.style.opacity = '1';
    }

    function clearSubtitles(){ if(subtitles){ subtitles.style.opacity = '0'; setTimeout(()=> { if(subtitles) subtitles.innerHTML = ''; }, 420); } }

    const speedSelect = document.getElementById('movie-speed');
    const progressBar = document.getElementById('movie-progress-bar');

    function kenBurnsRender(img, item, duration, signal, onProgress){
      return new Promise((resolve) => {
        const w = canvas.width = canvas.clientWidth * devicePixelRatio;
        const h = canvas.height = canvas.clientHeight * devicePixelRatio;
        ctx.save(); ctx.scale(devicePixelRatio, devicePixelRatio);
        const start = performance.now();
        const sx = 1, ex = 1.12;
        let rafId = null;
        let stopped = false;

        function drawFrame(now){
          if(signal && signal.aborted){ stopped = true; cancel(); return; }
          const t = Math.min(1, (now - start)/duration);
          if(onProgress && typeof onProgress === 'function') try{ onProgress(t); }catch(e){}
          const ease = t<0.5 ? 2*t*t : -1 + (4-2*t)*t;
          ctx.clearRect(0,0,w, h);
          // background
          ctx.fillStyle = '#071024'; ctx.fillRect(0,0,w, h);
          if(img){
            const scale = sx + (ex - sx) * ease;
            const iw = img.width * scale; const ih = img.height * scale;
            const ix = (w/ devicePixelRatio - iw)/2; const iy = (h/ devicePixelRatio - ih)/2;
            ctx.drawImage(img, ix, iy, iw, ih);
          } else {
            ctx.fillStyle = '#182033'; ctx.fillRect(0,0,w, h);
          }
          // overlay title near bottom
          ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.textAlign = 'center';
          ctx.font = '24px Playfair Display, serif';
          const text = item.title || '';
          ctx.fillText(text, (w/devicePixelRatio)/2, (h/devicePixelRatio) - 80);
          if(t < 1 && !stopped) rafId = requestAnimationFrame(drawFrame);
          else { finish(); }
        }

        function finish(){ cancel(); resolve(); }
        function cancel(){ if(rafId) cancelAnimationFrame(rafId); try{ ctx.restore(); }catch(e){} }

        // start drawing
        rafId = requestAnimationFrame(drawFrame);
      });
    }

    async function playSequence(){
      const seq = gatherSequence();
      if(!seq.length){ alert('No hay eventos en la cronología para reproducir.'); return; }
      // abort any previous run
      if(abortCtrl){ try{ abortCtrl.abort(); }catch(e){} }
      abortCtrl = new AbortController();
      const signal = abortCtrl.signal;

      modal.setAttribute('aria-hidden','false'); modal.style.display = 'flex';
      for(let i=0;i<seq.length;i++){
        const item = seq[i];
        if(signal.aborted) break;
        let img = null;
        try{ img = await loadImage(item.img); }catch(e){ img = null; }
        // show subtitles immediately
        showSubtitles(item);
        // determine speed factor
        const speedFactor = parseFloat((speedSelect && speedSelect.value) || '1');
        const baseDuration = 4200; // ms
        const duration = Math.max(800, Math.round(baseDuration / speedFactor));
        // start both the ken burns animation and the TTS, but wait for both to finish.
        const animPromise = kenBurnsRender(img, item, duration, signal, (p)=>{ if(progressBar) progressBar.style.width = Math.round(p*100) + '%'; }).catch(()=>{});
        const text = `${item.title}. ${item.desc}`.trim();
        // if speed != 1, adjust speech rate slightly to match (best-effort)
        const ttsSignal = signal;
        const ttsPromise = speak(text, ttsSignal).catch(()=>{});
        // Wait for the longer of the animation or the TTS so narration completes before advancing
        await Promise.all([animPromise, ttsPromise]);
        clearSubtitles();
        // small pause between slides
        await new Promise(r => setTimeout(r, 240));
        if(signal.aborted) break;
        // reset progress bar between slides
        if(progressBar) progressBar.style.width = '0%';
      }
      // finished or aborted
      try{ window.speechSynthesis.cancel(); }catch(e){}
      modal.setAttribute('aria-hidden','true'); modal.style.display = 'none';
      abortCtrl = null;
    }

    playBtn.addEventListener('click', ()=>{ playSequence().catch(e=>{ console.warn(e); alert('Error al reproducir la película'); }); });
    closeBtn.addEventListener('click', ()=>{
      if(modal){
        modal.setAttribute('aria-hidden','true'); modal.style.display='none';
        try{ if(abortCtrl) abortCtrl.abort(); }catch(e){}
        try{ window.speechSynthesis.cancel(); }catch(e){}
      }
    });

    // --- WebM recording/export support ---
    const recordStartBtn = document.getElementById('record-start');
    const recordStopBtn = document.getElementById('record-stop');
    const recordDownload = document.getElementById('record-download');
    const recordStatus = document.getElementById('record-status');
    let mediaRecorder = null;
    let recordedChunks = [];
    let audioCtx = null;
    let dest = null;
    let srcNode = null;

    function setRecordState(state){
      recordStartBtn.disabled = state === 'recording';
      recordStopBtn.disabled = state !== 'recording';
      if(recordStatus) recordStatus.textContent = state === 'recording' ? 'Grabando...' : '';
    }

    async function startRecording(){
      if(!canvas) return alert('Canvas no disponible');
      try{
        // prepare audio context and connect bg-music
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        dest = audioCtx.createMediaStreamDestination();
        const musicEl = document.getElementById('bg-music');
        if(musicEl){
          try{
            srcNode = audioCtx.createMediaElementSource(musicEl);
            srcNode.connect(dest);
            // keep original destination so music still plays to the user
            srcNode.connect(audioCtx.destination);
          }catch(e){ console.warn('No se pudo crear MediaElementSource (tal vez ya ligada):', e); }
        }

        // get canvas stream
        const canvasStream = canvas.captureStream(30); // 30fps
        // merge audio + canvas streams
        const combined = new MediaStream();
        // add video tracks
        canvasStream.getVideoTracks().forEach(t => combined.addTrack(t));
        // add audio tracks from destination
        dest.stream.getAudioTracks().forEach(t => combined.addTrack(t));

        // setup MediaRecorder
        const opts = {mimeType: 'video/webm;codecs=vp8,opus'};
        recordedChunks = [];
        mediaRecorder = new MediaRecorder(combined, opts);
        mediaRecorder.ondataavailable = (e) => { if(e.data && e.data.size) recordedChunks.push(e.data); };
        mediaRecorder.onstop = () => {
          const blob = new Blob(recordedChunks, {type:'video/webm'});
          const url = URL.createObjectURL(blob);
          recordDownload.href = url; recordDownload.style.display = 'inline-block'; recordDownload.download = `memoria_${(new Date()).toISOString().slice(0,19).replace(/[:T]/g,'-')}.webm`;
          setRecordState('stopped');
        };
        mediaRecorder.start();
        setRecordState('recording');
        showToast('Grabación iniciada');
      }catch(e){ console.error('Error starting recording', e); alert('No se pudo iniciar la grabación: ' + (e && e.message)); }
    }

    function stopRecording(){
      try{
        if(mediaRecorder && mediaRecorder.state === 'recording') mediaRecorder.stop();
        if(srcNode){ try{ srcNode.disconnect(); }catch(e){} srcNode = null; }
        if(dest){ try{ dest.disconnect(); }catch(e){} dest = null; }
        if(audioCtx){ try{ audioCtx.close(); }catch(e){} audioCtx = null; }
        showToast('Grabación finalizada');
      }catch(e){ console.warn('Error stopping recording', e); }
    }

    if(recordStartBtn) recordStartBtn.addEventListener('click', async ()=>{ recordDownload.style.display='none'; await startRecording(); });
    if(recordStopBtn) recordStopBtn.addEventListener('click', ()=>{ stopRecording(); });

    // cleanup download objectURL when user leaves
    window.addEventListener('unload', ()=>{ try{ if(recordDownload && recordDownload.href) URL.revokeObjectURL(recordDownload.href); }catch(e){} });
    // Print letter handler
    (function letterPrint(){
      const btn = document.getElementById('print-letter');
      if(!btn) return;
      btn.addEventListener('click', ()=>{
        const carta = document.querySelector('.carta-card');
        if(!carta) return alert('Carta no encontrada');
        // open a new window and print the carta content with basic styles
        const win = window.open('', '_blank');
        const css = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(l=>l.href).join('\n');
        win.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Carta</title>');
        win.document.write('<link rel="stylesheet" href="css/styles.css">');
        win.document.write('</head><body>');
        win.document.write(carta.outerHTML);
        win.document.write('</body></html>');
        win.document.close();
        setTimeout(()=>{ win.print(); win.close(); }, 600);
      });
    })();
  })();
});