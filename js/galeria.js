/**
 * FLOR DE SAL HOTEL — GALERIA COMPLETA (galeria.html)
 * Monta as abas Fotos e Vídeos, os filtros por categoria e o visualizador em tela cheia.
 * Para adicionar fotos ou vídeos, edite apenas js/fotos.js ou js/videos.js.
 */
document.addEventListener('DOMContentLoaded', () => {
    const fotos = (typeof FOTOS_GALERIA !== 'undefined' && Array.isArray(FOTOS_GALERIA)) ? FOTOS_GALERIA : [];
    const videos = (typeof VIDEOS_GALERIA !== 'undefined' && Array.isArray(VIDEOS_GALERIA)) ? VIDEOS_GALERIA : [];

    // Abas principais (Fotos | Vídeos)
    const mediaTabs = document.querySelectorAll('.gp-media-tab');
    const panelFotos = document.getElementById('gp-panel-fotos');
    const panelVideos = document.getElementById('gp-panel-videos');
    const countFotosEl = document.getElementById('gp-count-fotos');
    const countVideosEl = document.getElementById('gp-count-videos');

    // Painel Fotos
    const gridFotos = document.getElementById('gp-masonry');
    const filtersFotos = document.getElementById('gp-filters');
    const emptyFotos = document.getElementById('gp-empty');

    // Painel Vídeos
    const gridVideos = document.getElementById('gp-video-grid');
    const filtersVideos = document.getElementById('gp-video-filters');
    const emptyVideos = document.getElementById('gp-video-empty');

    // Lightbox unificado
    const lightbox = document.getElementById('gallery-lightbox');
    const lbImg = document.getElementById('lightbox-image');
    const lbVideo = document.getElementById('lightbox-video');
    const lbTitle = document.getElementById('lightbox-title');
    const lbDesc = document.getElementById('lightbox-desc');
    const lbCounter = document.getElementById('lightbox-counter');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHoverPreview = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion;

    const TODOS = 'Todos';

    let fotosVisiveis = [];
    let videosVisiveis = [];
    let lbItens = [];
    let atual = 0;
    let ultimoFoco = null;

    if (countFotosEl) countFotosEl.textContent = String(fotos.length);
    if (countVideosEl) countVideosEl.textContent = String(videos.length);

    // ---------------------------------------------------------------------
    // Gerador reutilizável de botões de filtro
    // ---------------------------------------------------------------------
    const montarFiltros = (container, lista, onSelect) => {
        if (!container) return;
        const categorias = [TODOS, ...new Set(lista.map(item => item.categoria).filter(Boolean))];
        container.replaceChildren();

        categorias.forEach((cat, i) => {
            const qtd = cat === TODOS ? lista.length : lista.filter(item => item.categoria === cat).length;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'gp-filter-btn' + (i === 0 ? ' is-active' : '');
            btn.setAttribute('aria-pressed', String(i === 0));
            btn.dataset.cat = cat;
            btn.innerHTML = '<span></span><small></small>';
            btn.querySelector('span').textContent = cat;
            btn.querySelector('small').textContent = qtd;

            btn.addEventListener('click', () => {
                container.querySelectorAll('.gp-filter-btn').forEach(b => {
                    const on = b === btn;
                    b.classList.toggle('is-active', on);
                    b.setAttribute('aria-pressed', String(on));
                });
                onSelect(cat);
            });
            container.appendChild(btn);
        });
    };

    // ---------------------------------------------------------------------
    // Mosaico de Fotos
    // ---------------------------------------------------------------------
    const criarItemFoto = (foto, idx) => {
        const item = document.createElement('figure');
        item.className = 'gp-item';
        item.tabIndex = 0;
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `Ampliar foto: ${foto.titulo || 'Flor de Sal Hotel'}`);
        item.style.animationDelay = `${Math.min(idx, 12) * 40}ms`;

        const img = document.createElement('img');
        img.src = foto.src;
        img.alt = foto.titulo || 'Flor de Sal Hotel';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', () => {
            item.hidden = true;
            console.warn(`[Galeria] Imagem não encontrada: ${foto.src}`);
        });

        const cap = document.createElement('figcaption');
        cap.className = 'gp-caption';
        const tag = document.createElement('span');
        tag.className = 'gallery-tag';
        tag.textContent = foto.categoria || '';
        const title = document.createElement('span');
        title.className = 'gp-caption-title';
        title.textContent = foto.titulo || '';
        cap.append(tag, title);

        const zoom = document.createElement('span');
        zoom.className = 'gallery-zoom-icon';
        zoom.innerHTML = '<i data-lucide="maximize-2"></i>';

        item.append(img, cap, zoom);

        const abrir = () => abrirLightbox(idx, fotosVisiveis.map(f => ({
            type: 'image',
            src: f.src,
            titulo: f.titulo,
            legenda: f.legenda
        })), item);

        item.addEventListener('click', abrir);
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                abrir();
            }
        });
        return item;
    };

    const renderFotos = (cat) => {
        fotosVisiveis = cat === TODOS ? fotos.slice() : fotos.filter(f => f.categoria === cat);
        const frag = document.createDocumentFragment();
        fotosVisiveis.forEach((foto, idx) => frag.appendChild(criarItemFoto(foto, idx)));
        gridFotos.replaceChildren(frag);
        emptyFotos.hidden = fotosVisiveis.length > 0;
        if (window.lucide) lucide.createIcons();
    };

    // ---------------------------------------------------------------------
    // Grade de Vídeos (aba Vídeos)
    // ---------------------------------------------------------------------
    const criarItemVideo = (video, idx) => {
        const card = document.createElement('article');
        card.className = 'gp-video-card';
        card.tabIndex = 0;
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Reproduzir vídeo: ${video.titulo || 'Flor de Sal Hotel'}`);
        card.style.animationDelay = `${Math.min(idx, 10) * 55}ms`;

        const media = document.createElement('div');
        media.className = 'gp-video-thumb';

        const posterImg = document.createElement('img');
        posterImg.src = video.poster;
        posterImg.alt = video.titulo || 'Vídeo do Flor de Sal Hotel';
        posterImg.loading = 'lazy';
        posterImg.decoding = 'async';

        const preview = document.createElement('video');
        preview.className = 'video-card-preview';
        preview.muted = true;
        preview.loop = true;
        preview.playsInline = true;
        preview.preload = 'none';
        preview.dataset.src = video.src;
        preview.setAttribute('aria-hidden', 'true');

        const badge = document.createElement('span');
        badge.className = 'video-duration-badge';
        badge.innerHTML = `<i data-lucide="film"></i><span>${video.duracao || ''}</span>`;

        const playCircle = document.createElement('span');
        playCircle.className = 'video-play-circle';
        playCircle.setAttribute('aria-hidden', 'true');
        playCircle.innerHTML = '<i data-lucide="play"></i>';

        media.append(posterImg, preview, badge, playCircle);

        const body = document.createElement('div');
        body.className = 'gp-video-body';
        const tag = document.createElement('span');
        tag.className = 'gallery-tag';
        tag.textContent = video.categoria || 'Vídeo';
        const title = document.createElement('h3');
        title.className = 'gp-video-title';
        title.textContent = video.titulo || '';
        const desc = document.createElement('p');
        desc.className = 'gp-video-desc';
        desc.textContent = video.legenda || '';
        body.append(tag, title, desc);

        card.append(media, body);

        if (canHoverPreview) {
            card.addEventListener('mouseenter', () => {
                if (!preview.src && preview.dataset.src) {
                    preview.src = preview.dataset.src;
                }
                preview.play().then(() => {
                    card.classList.add('is-previewing');
                }).catch(() => {});
            });
            card.addEventListener('mouseleave', () => {
                card.classList.remove('is-previewing');
                preview.pause();
            });
        }

        const abrir = () => {
            card.classList.remove('is-previewing');
            preview.pause();
            abrirLightbox(idx, videosVisiveis.map(v => ({
                type: 'video',
                src: v.src,
                poster: v.poster,
                titulo: v.titulo,
                legenda: v.legenda
            })), card);
        };

        card.addEventListener('click', abrir);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                abrir();
            }
        });
        return card;
    };

    const renderVideos = (cat) => {
        if (!gridVideos) return;
        videosVisiveis = cat === TODOS ? videos.slice() : videos.filter(v => v.categoria === cat);
        const frag = document.createDocumentFragment();
        videosVisiveis.forEach((video, idx) => frag.appendChild(criarItemVideo(video, idx)));
        gridVideos.replaceChildren(frag);
        if (emptyVideos) emptyVideos.hidden = videosVisiveis.length > 0;
        if (window.lucide) lucide.createIcons();
    };

    // ---------------------------------------------------------------------
    // Alternância de Abas (Fotos | Vídeos)
    // ---------------------------------------------------------------------
    const ativarAba = (aba, atualizarUrl = false) => {
        const isVideos = aba === 'videos';
        mediaTabs.forEach(tab => {
            const on = tab.dataset.mediaTab === (isVideos ? 'videos' : 'fotos');
            tab.classList.toggle('is-active', on);
            tab.setAttribute('aria-selected', String(on));
            tab.setAttribute('tabindex', on ? '0' : '-1');
        });

        if (panelFotos) {
            panelFotos.classList.toggle('is-active', !isVideos);
            panelFotos.hidden = isVideos;
        }
        if (panelVideos) {
            panelVideos.classList.toggle('is-active', isVideos);
            panelVideos.hidden = !isVideos;
            if (!isVideos) {
                panelVideos.querySelectorAll('video').forEach(v => v.pause());
            }
        }

        if (atualizarUrl && history.replaceState) {
            const url = new URL(location.href);
            if (isVideos) {
                url.searchParams.set('aba', 'videos');
            } else {
                url.searchParams.delete('aba');
            }
            history.replaceState(null, '', url);
        }
    };

    mediaTabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => ativarAba(tab.dataset.mediaTab, true));
        tab.addEventListener('keydown', (e) => {
            if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
            e.preventDefault();
            const dir = e.key === 'ArrowRight' ? 1 : -1;
            const nextIdx = (idx + dir + mediaTabs.length) % mediaTabs.length;
            mediaTabs[nextIdx].focus();
            mediaTabs[nextIdx].click();
        });
    });

    // ---------------------------------------------------------------------
    // Visualizador (lightbox unificado para fotos e vídeos)
    // ---------------------------------------------------------------------
    const pararVideoLightbox = () => {
        if (!lbVideo) return;
        lbVideo.pause();
        lbVideo.removeAttribute('src');
        lbVideo.load();
    };

    const precarregar = (i) => {
        const item = lbItens[(i + lbItens.length) % lbItens.length];
        if (item && item.type === 'image' && item.src) {
            const im = new Image();
            im.src = item.src;
        }
    };

    const mostrar = (i) => {
        if (!lbItens.length) return;
        atual = (i + lbItens.length) % lbItens.length;
        const item = lbItens[atual];

        if (item.type === 'video' && lbVideo) {
            if (lbImg) lbImg.hidden = true;
            lbVideo.hidden = false;
            if (item.poster) lbVideo.poster = item.poster;
            lbVideo.src = item.src;
            lbVideo.load();
            lbVideo.play().catch(() => {});
        } else {
            pararVideoLightbox();
            if (lbVideo) lbVideo.hidden = true;
            if (lbImg) {
                lbImg.hidden = false;
                lbImg.src = item.src;
                lbImg.alt = item.titulo || '';
            }
        }

        lbTitle.textContent = item.titulo || '';
        lbDesc.textContent = item.legenda || '';
        lbCounter.textContent = `${atual + 1} / ${lbItens.length}`;
        const unica = lbItens.length < 2;
        lbPrev.hidden = unica;
        lbNext.hidden = unica;
        precarregar(atual + 1);
        precarregar(atual - 1);
    };

    const abrirLightbox = (i, itens, origem) => {
        lbItens = itens;
        ultimoFoco = origem || null;
        mostrar(i);
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        lbClose.focus();
    };

    const fecharLightbox = () => {
        if (!lightbox.classList.contains('active')) return;
        pararVideoLightbox();
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        if (ultimoFoco) ultimoFoco.focus();
    };

    lbClose.addEventListener('click', fecharLightbox);
    lbPrev.addEventListener('click', () => mostrar(atual - 1));
    lbNext.addEventListener('click', () => mostrar(atual + 1));

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target.classList.contains('lightbox-content')) fecharLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') fecharLightbox();
        if (e.key === 'ArrowLeft') mostrar(atual - 1);
        if (e.key === 'ArrowRight') mostrar(atual + 1);
    });

    // Swipe no celular (evita interferir no controle de tempo do vídeo)
    let toqueX = 0;
    let permitirSwipe = true;
    lightbox.addEventListener('touchstart', (e) => {
        const touch = e.changedTouches[0];
        toqueX = touch.screenX;
        permitirSwipe = true;
        if (e.target === lbVideo) {
            const rect = lbVideo.getBoundingClientRect();
            if (touch.clientY > rect.bottom - 58) permitirSwipe = false;
        }
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
        if (!permitirSwipe) return;
        const dx = e.changedTouches[0].screenX - toqueX;
        if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
    }, { passive: true });

    // ---------------------------------------------------------------------
    // Inicialização com suporte a parâmetros ?aba=videos e ?categoria=...
    // ---------------------------------------------------------------------
    montarFiltros(filtersFotos, fotos, renderFotos);
    montarFiltros(filtersVideos, videos, renderVideos);

    const params = new URLSearchParams(location.search);
    const abaUrl = (params.get('aba') || params.get('tab') || '').toLowerCase();
    const catUrl = params.get('categoria');
    const abrirEmVideos = abaUrl === 'videos' || abaUrl === 'vídeos' ||
        (catUrl && ['videos', 'vídeos'].includes(catUrl.toLowerCase()));

    renderFotos(TODOS);
    renderVideos(TODOS);

    if (abrirEmVideos) {
        ativarAba('videos', false);
        if (catUrl && filtersVideos) {
            const btnCat = filtersVideos.querySelector(`[data-cat="${CSS.escape(catUrl)}"]`);
            if (btnCat) btnCat.click();
        }
    } else {
        ativarAba('fotos', false);
        if (catUrl && filtersFotos) {
            const btnCat = filtersFotos.querySelector(`[data-cat="${CSS.escape(catUrl)}"]`);
            if (btnCat) btnCat.click();
        }
    }

    if (window.lucide) lucide.createIcons();
});
