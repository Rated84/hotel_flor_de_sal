/**
 * FLOR DE SAL HOTEL — MAIN SCRIPT
 * Interatividades: Navbar, Carrossel Hero, Sliders de Quartos, 
 * Abas Acessíveis, Simulador de Reserva com WhatsApp, Lightbox e Scroll Reveal.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializa Ícones Lucide
    if (window.lucide) {
        lucide.createIcons();
    }

    // =========================================================================
    // 2. NAVBAR: SCROLL EFFECTS, SCROLL SPY & MENU MOBILE
    // =========================================================================
    const header = document.querySelector('.site-header');
    const mobileToggle = document.querySelector('.hotel-masthead .mobile-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const brandLink = document.querySelector('.brand');
    if (brandLink && mobileToggle && navMenu) {
        brandLink.addEventListener('click', () => {
            if (!header.classList.contains('menu-open')) return;
            header.classList.remove('menu-open');
            navMenu.classList.remove('open');
            document.body.classList.remove('sidebar-open');
            mobileToggle.setAttribute('aria-expanded', 'false');
            mobileToggle.setAttribute('aria-label', 'Abrir navegação');
        });
    }

    const handleScroll = () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Menu Mobile
    if (mobileToggle && navMenu) {
        const syncSidebarSpace = () => document.body.classList.toggle('sidebar-open', header.classList.contains('menu-open') && window.innerWidth > 900);
        window.addEventListener('resize', syncSidebarSpace);
        mobileToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('open');
            header.classList.toggle('menu-open', isOpen);
            document.body.classList.toggle('sidebar-open', isOpen && window.innerWidth > 900);
            mobileToggle.setAttribute('aria-expanded', String(isOpen));
            mobileToggle.setAttribute('aria-label', isOpen ? 'Fechar navegação' : 'Abrir navegação');
        });

    }

    // Scroll Spy: Destaca link ativo conforme rolagem
    const sections = document.querySelectorAll('section[id], main[id]');
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    }, observerOptions);

    sections.forEach(sec => sectionObserver.observe(sec));


    // =========================================================================
    // 3. CARROSSEL CINEMATOGRÁFICO DE VÍDEOS DA SEÇÃO HERO
    // =========================================================================
    const heroCarousel = document.querySelector('.hero-carousel');
    const heroSlides = document.querySelectorAll('.hero-slide');
    const heroDots = document.querySelectorAll('.hero-dot');
    const heroPrev = document.querySelector('.hero-prev');
    const heroNext = document.querySelector('.hero-next');
    const heroSlideLabel = document.getElementById('hero-slide-label');
    const heroSlideBadge = document.getElementById('hero-slide-badge');
    const heroPlayToggle = document.getElementById('hero-play-toggle');
    const heroProgressBar = document.getElementById('hero-progress-bar');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HERO_TRANSITION_MS = 1050;
    let heroCurrentIndex = 0;
    let heroAdvanceTimeout = null;
    let heroCleanupTimeout = null;
    let heroDurationMs = 7000;
    let heroRemainingMs = 7000;
    let heroTimerStartedAt = 0;
    let heroUserPaused = prefersReducedMotion;
    let heroHoverPaused = false;
    let heroInView = true;

    const hydrateHeroVideo = (slide) => {
        if (!slide) return null;
        const video = slide.querySelector('video');
        if (!video) return null;
        if (!video.src && !video.querySelector('source') && video.dataset.src) {
            video.src = video.dataset.src;
            video.preload = 'auto';
            video.load();
        }
        return video;
    };

    const preloadAdjacentHeroVideos = (index) => {
        if (heroSlides.length < 2) return;
        const nextIdx = (index + 1) % heroSlides.length;
        const prevIdx = (index - 1 + heroSlides.length) % heroSlides.length;
        hydrateHeroVideo(heroSlides[nextIdx]);
        hydrateHeroVideo(heroSlides[prevIdx]);
    };

    const isHeroRunning = () => !heroUserPaused && !heroHoverPaused && heroInView && !document.hidden;

    const restartHeroProgressBar = (durationMs) => {
        if (!heroProgressBar) return;
        heroProgressBar.style.animation = 'none';
        void heroProgressBar.offsetWidth; // força reinício limpo da animação CSS
        heroProgressBar.style.setProperty('--hero-slide-duration', `${durationMs}ms`);
        heroProgressBar.style.animation = '';
        if (heroCarousel) {
            heroCarousel.classList.toggle('is-paused', !isHeroRunning());
        }
    };

    const clearHeroTimer = () => {
        if (heroAdvanceTimeout) {
            clearTimeout(heroAdvanceTimeout);
            heroAdvanceTimeout = null;
        }
    };

    const scheduleHeroAdvance = (delayMs) => {
        clearHeroTimer();
        heroRemainingMs = Math.max(250, delayMs);
        if (!isHeroRunning()) {
            if (heroCarousel) heroCarousel.classList.add('is-paused');
            return;
        }
        if (heroCarousel) heroCarousel.classList.remove('is-paused');
        heroTimerStartedAt = Date.now();
        heroAdvanceTimeout = setTimeout(() => {
            showHeroSlide(heroCurrentIndex + 1, 'next');
        }, heroRemainingMs);
    };

    const pauseHeroAutoAdvance = () => {
        if (heroAdvanceTimeout) {
            const elapsed = Date.now() - heroTimerStartedAt;
            heroRemainingMs = Math.max(250, heroRemainingMs - elapsed);
            clearHeroTimer();
        }
        if (heroCarousel) heroCarousel.classList.add('is-paused');
    };

    const syncHeroPlayback = () => {
        const activeSlide = heroSlides[heroCurrentIndex];
        const activeVideo = activeSlide ? activeSlide.querySelector('video') : null;

        if (activeVideo) {
            if (!heroUserPaused && heroInView && !document.hidden) {
                activeVideo.play().catch(() => {});
            } else {
                activeVideo.pause();
            }
        }

        if (isHeroRunning()) {
            scheduleHeroAdvance(heroRemainingMs);
        } else {
            pauseHeroAutoAdvance();
        }
    };

    const updateHeroPlayButton = () => {
        if (!heroPlayToggle) return;
        heroPlayToggle.setAttribute('aria-pressed', String(heroUserPaused));
        heroPlayToggle.setAttribute('aria-label', heroUserPaused ? 'Reproduzir carrossel de vídeos' : 'Pausar carrossel de vídeos');
        heroPlayToggle.innerHTML = heroUserPaused
            ? '<i data-lucide="play"></i>'
            : '<i data-lucide="pause"></i>';
        if (window.lucide) lucide.createIcons({ nodes: [heroPlayToggle] });
        if (heroSlideBadge) {
            heroSlideBadge.classList.toggle('is-paused', heroUserPaused);
        }
    };

    const updateHeroCaption = (title, instant = false) => {
        if (!heroSlideLabel || !title) return;
        if (heroSlideBadge && !instant) {
            heroSlideBadge.classList.add('is-swapping');
            setTimeout(() => {
                heroSlideLabel.textContent = title;
                heroSlideBadge.classList.remove('is-swapping');
            }, 180);
        } else {
            heroSlideLabel.textContent = title;
        }
    };

    const showHeroSlide = (index, direction = 'next', isInitial = false) => {
        if (!heroSlides.length) return;
        const targetIndex = (index + heroSlides.length) % heroSlides.length;
        if (!isInitial && targetIndex === heroCurrentIndex) return;

        const prevSlide = heroSlides[heroCurrentIndex];
        const nextSlide = heroSlides[targetIndex];
        const dirClass = direction === 'prev' ? 'prev' : 'next';

        if (heroCleanupTimeout) {
            clearTimeout(heroCleanupTimeout);
            heroCleanupTimeout = null;
        }

        // Limpa estados antigos de slides que não são o par da transição atual
        heroSlides.forEach(slide => {
            if (slide !== prevSlide && slide !== nextSlide) {
                slide.classList.remove('active', 'is-leaving', 'is-entering-next', 'is-entering-prev', 'is-leaving-next', 'is-leaving-prev');
                const v = slide.querySelector('video');
                if (v) v.pause();
            }
        });

        heroDots.forEach((dot, idx) => {
            const isCurrent = idx === targetIndex;
            dot.classList.toggle('active', isCurrent);
            dot.setAttribute('aria-selected', String(isCurrent));
        });

        const nextVideo = hydrateHeroVideo(nextSlide);
        if (nextVideo) {
            try { nextVideo.currentTime = 0; } catch (_) {}
            if (!heroUserPaused && heroInView && !document.hidden) {
                nextVideo.play().catch(() => {});
            }
        }

        if (!isInitial && prevSlide && prevSlide !== nextSlide) {
            prevSlide.classList.remove('active', 'is-entering-next', 'is-entering-prev', 'is-leaving-next', 'is-leaving-prev');
            prevSlide.classList.add('is-leaving', `is-leaving-${dirClass}`);

            nextSlide.classList.remove('is-leaving', 'is-leaving-next', 'is-leaving-prev', 'is-entering-next', 'is-entering-prev');
            void nextSlide.offsetWidth;
            nextSlide.classList.add('active', `is-entering-${dirClass}`);

            heroCleanupTimeout = setTimeout(() => {
                prevSlide.classList.remove('is-leaving', 'is-leaving-next', 'is-leaving-prev');
                const prevVideo = prevSlide.querySelector('video');
                if (prevVideo) {
                    prevVideo.pause();
                    try { prevVideo.currentTime = 0; } catch (_) {}
                }
                nextSlide.classList.remove('is-entering-next', 'is-entering-prev');
            }, HERO_TRANSITION_MS);
        } else {
            nextSlide.classList.add('active');
        }

        heroCurrentIndex = targetIndex;
        heroDurationMs = Number(nextSlide.dataset.duration) || 7000;
        heroRemainingMs = heroDurationMs;

        updateHeroCaption(nextSlide.dataset.title || '', isInitial);
        restartHeroProgressBar(heroDurationMs);
        scheduleHeroAdvance(heroDurationMs);
        preloadAdjacentHeroVideos(heroCurrentIndex);
    };

    const nextHeroSlide = () => showHeroSlide(heroCurrentIndex + 1, 'next');
    const prevHeroSlide = () => showHeroSlide(heroCurrentIndex - 1, 'prev');

    if (heroSlides.length > 0) {
        if (heroNext) {
            heroNext.addEventListener('click', nextHeroSlide);
        }
        if (heroPrev) {
            heroPrev.addEventListener('click', prevHeroSlide);
        }
        heroDots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                const dir = idx < heroCurrentIndex ? 'prev' : 'next';
                showHeroSlide(idx, dir);
            });
        });

        if (heroPlayToggle) {
            updateHeroPlayButton();
            heroPlayToggle.addEventListener('click', () => {
                heroUserPaused = !heroUserPaused;
                updateHeroPlayButton();
                syncHeroPlayback();
            });
        }

        // Pausa a troca automática no hover (mantendo o vídeo rodando para apreciação)
        if (heroCarousel) {
            heroCarousel.addEventListener('mouseenter', () => {
                heroHoverPaused = true;
                pauseHeroAutoAdvance();
            });
            heroCarousel.addEventListener('mouseleave', () => {
                heroHoverPaused = false;
                if (isHeroRunning()) scheduleHeroAdvance(heroRemainingMs);
            });

            // Suporte a Swipe no Touch
            let touchStartX = 0;
            let touchEndX = 0;
            heroCarousel.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });

            heroCarousel.addEventListener('touchend', (e) => {
                touchEndX = e.changedTouches[0].screenX;
                if (touchStartX - touchEndX > 50) {
                    nextHeroSlide();
                } else if (touchEndX - touchStartX > 50) {
                    prevHeroSlide();
                }
            }, { passive: true });

            // Economiza recursos pausando quando o hero sai da tela
            if ('IntersectionObserver' in window) {
                const heroVisibilityObserver = new IntersectionObserver((entries) => {
                    heroInView = entries[0] ? entries[0].isIntersecting : true;
                    syncHeroPlayback();
                }, { threshold: 0.15 });
                heroVisibilityObserver.observe(heroCarousel);
            }
        }

        document.addEventListener('visibilitychange', syncHeroPlayback);

        // Inicializa primeiro slide + pré-carrega adjacentes
        showHeroSlide(0, 'next', true);
        if (prefersReducedMotion) {
            const firstVideo = heroSlides[0].querySelector('video');
            if (firstVideo) firstVideo.pause();
        }
    }


    // =========================================================================
    // 4. ABAS E SLIDERS DAS ACOMODAÇÕES (QUARTOS)
    // =========================================================================
    const roomTabButtons = document.querySelectorAll('.room-tab-btn');
    const roomPanels = document.querySelectorAll('.room-card-panel');

    roomTabButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            // Atualiza botões
            roomTabButtons.forEach(b => {
                b.setAttribute('aria-selected', 'false');
                b.setAttribute('tabindex', '-1');
            });
            btn.setAttribute('aria-selected', 'true');
            btn.setAttribute('tabindex', '0');

            // Atualiza painéis
            const targetId = btn.getAttribute('aria-controls');
            roomPanels.forEach(panel => {
                const isActive = panel.id === targetId;
                panel.classList.toggle('active', isActive);
                panel.hidden = !isActive;
            });
        });

        // Navegação por teclado acessível
        btn.addEventListener('keydown', (e) => {
            if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
            e.preventDefault();
            const direction = e.key === 'ArrowRight' ? 1 : -1;
            const nextIndex = (index + direction + roomTabButtons.length) % roomTabButtons.length;
            roomTabButtons[nextIndex].focus();
            roomTabButtons[nextIndex].click();
        });
    });

    // Inicializa sliders individuais de fotos de cada quarto
    document.querySelectorAll('.room-slider').forEach(slider => {
        const slides = slider.querySelectorAll('.room-slide-img');
        const counter = slider.querySelector('.room-photo-counter');
        const prevBtn = slider.querySelector('[data-room-step="-1"]');
        const nextBtn = slider.querySelector('[data-room-step="1"]');
        let activeIdx = 0;

        const updateRoomSlide = (index) => {
            if (!slides.length) return;
            activeIdx = (index + slides.length) % slides.length;
            slides.forEach((img, idx) => {
                img.classList.toggle('is-active', idx === activeIdx);
            });
            if (counter) {
                counter.textContent = `${activeIdx + 1} / ${slides.length}`;
            }
        };

        if (prevBtn) {
            prevBtn.addEventListener('click', () => updateRoomSlide(activeIdx - 1));
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', () => updateRoomSlide(activeIdx + 1));
        }

        updateRoomSlide(0);
    });


    // =========================================================================
    // 5. WIDGET DE RESERVA & MODAL INTERATIVO COM WHATSAPP
    // =========================================================================
    const checkinInput = document.getElementById('checkin-date');
    const checkoutInput = document.getElementById('checkout-date');
    const roomSelect = document.getElementById('booking-room-select');
    const guestsSelect = document.getElementById('booking-guests-select');
    const bookingForm = document.getElementById('booking-bar-form');

    const bookingModal = document.getElementById('booking-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const whatsappBtn = document.getElementById('whatsapp-booking-btn');
    const emailBtn = document.getElementById('email-booking-btn');

    // Valores fictícios por diária
    const roomPrices = {
        'salina': { name: 'Suíte Salina (Master)', price: 1450 },
        'maresia': { name: 'Bangalô Maresia', price: 1180 },
        'duna': { name: 'Refúgio Duna', price: 890 }
    };

    // Configura datas padrão: amanhã até 3 dias depois
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 3);

    const formatDateVal = (date) => date.toISOString().split('T')[0];

    if (checkinInput && checkoutInput) {
        checkinInput.min = formatDateVal(today);
        checkinInput.value = formatDateVal(tomorrow);
        checkoutInput.min = formatDateVal(tomorrow);
        checkoutInput.value = formatDateVal(dayAfter);

        checkinInput.addEventListener('change', () => {
            const newCheckin = new Date(checkinInput.value);
            const minCheckout = new Date(newCheckin);
            minCheckout.setDate(minCheckout.getDate() + 1);
            checkoutInput.min = formatDateVal(minCheckout);

            if (new Date(checkoutInput.value) <= newCheckin) {
                checkoutInput.value = formatDateVal(minCheckout);
            }
        });
    }

    const openBookingModal = (selectedRoomId) => {
        if (selectedRoomId && roomSelect) {
            roomSelect.value = selectedRoomId;
        }

        const roomKey = roomSelect ? roomSelect.value : 'salina';
        const roomData = roomPrices[roomKey] || roomPrices['salina'];
        const guestsText = guestsSelect ? guestsSelect.options[guestsSelect.selectedIndex].text : '2 Hóspedes';

        const dIn = checkinInput ? new Date(checkinInput.value) : tomorrow;
        const dOut = checkoutInput ? new Date(checkoutInput.value) : dayAfter;
        const diffTime = Math.max(1, Math.round((dOut - dIn) / (1000 * 60 * 60 * 24)));
        const totalEstimate = diffTime * roomData.price;

        const formatBrDate = (date) => {
            return date.toLocaleDateString('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
        };

        // Preenche resumo no modal
        document.getElementById('modal-summary-room').textContent = roomData.name;
        document.getElementById('modal-summary-dates').textContent = `${formatBrDate(dIn)} até ${formatBrDate(dOut)} (${diffTime} noites)`;
        document.getElementById('modal-summary-guests').textContent = guestsText;
        document.getElementById('modal-summary-price').textContent = `R$ ${totalEstimate.toLocaleString('pt-BR')},00 (est.)`;

        // Prepara mensagem personalizada para WhatsApp
        const waMsg = encodeURIComponent(
            `Olá! Gostaria de consultar disponibilidade no Flor de Sal Hotel:\n\n` +
            `• Acomodação: ${roomData.name}\n` +
            `• Check-in: ${formatBrDate(dIn)}\n` +
            `• Check-out: ${formatBrDate(dOut)} (${diffTime} noites)\n` +
            `• Hóspedes: ${guestsText}\n` +
            `• Valor estimado: R$ ${totalEstimate.toLocaleString('pt-BR')},00\n\n` +
            `(Projeto Acadêmico - UFERSA)`
        );
        if (whatsappBtn) {
            whatsappBtn.href = `https://wa.me/5584999999999?text=${waMsg}`;
        }

        // Prepara link de e-mail
        if (emailBtn) {
            emailBtn.href = `mailto:reservas@floradesal.com?subject=${encodeURIComponent('Consulta de Reserva — Flor de Sal Hotel')}&body=${waMsg}`;
        }

        if (bookingModal) {
            bookingModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };

    const closeBookingModal = () => {
        if (bookingModal) {
            bookingModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    };

    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            openBookingModal(roomSelect ? roomSelect.value : 'salina');
        });
    }

    // Botões "Reservar Esta Acomodação" nos cards dos quartos
    document.querySelectorAll('[data-reserve-room]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const roomType = btn.getAttribute('data-reserve-room');
            openBookingModal(roomType);
        });
    });

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeBookingModal);
    }
    if (bookingModal) {
        bookingModal.addEventListener('click', (e) => {
            if (e.target === bookingModal) closeBookingModal();
        });
    }


    // =========================================================================
    // 6. GALERIA (ABAS FOTOS / VÍDEOS) & LIGHTBOX UNIFICADO EM TELA CHEIA
    // =========================================================================
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightboxModal = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-image');
    const lightboxVideo = document.getElementById('lightbox-video');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDesc = document.getElementById('lightbox-desc');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    const lightboxCounter = document.getElementById('lightbox-counter');

    const canHoverPreview = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion;

    const photoGalleryData = Array.from(galleryItems).map(item => {
        const thumb = item.querySelector('img');
        return {
            type: 'image',
            src: item.getAttribute('data-img-src') || (thumb ? thumb.getAttribute('src') : ''),
            title: item.getAttribute('data-img-title') || (thumb && thumb.alt) || 'Flor de Sal Hotel',
            desc: item.getAttribute('data-img-desc') || 'Representação visual do projeto arquitetônico.'
        };
    });

    const allHomeVideos = (typeof VIDEOS_GALERIA !== 'undefined' && Array.isArray(VIDEOS_GALERIA)) ? VIDEOS_GALERIA : [];
    const featuredVideos = allHomeVideos.filter(v => v.destaque);
    const homeVideosList = (featuredVideos.length ? featuredVideos : allHomeVideos).slice(0, 4);

    const videoGalleryData = homeVideosList.map(v => ({
        type: 'video',
        src: v.src,
        poster: v.poster,
        title: v.titulo || 'Flor de Sal Hotel',
        desc: v.legenda || 'Registro audiovisual do projeto arquitetônico.'
    }));

    const homeVideosCountEl = document.getElementById('home-videos-count');
    if (homeVideosCountEl && allHomeVideos.length) {
        homeVideosCountEl.textContent = String(allHomeVideos.length);
    }

    let activeLightboxItems = photoGalleryData;
    let currentLightboxIdx = 0;
    let lastLightboxTrigger = null;

    const stopLightboxVideo = () => {
        if (!lightboxVideo) return;
        lightboxVideo.pause();
        lightboxVideo.removeAttribute('src');
        lightboxVideo.load();
    };

    // Pré-carrega a imagem anterior e a próxima para navegação instantânea
    const preloadImg = (idx) => {
        const data = activeLightboxItems[(idx + activeLightboxItems.length) % activeLightboxItems.length];
        if (data && data.type === 'image' && data.src) {
            const img = new Image();
            img.src = data.src;
        }
    };

    const showLightboxIndex = (index) => {
        if (!activeLightboxItems.length || !lightboxModal) return;
        currentLightboxIdx = (index + activeLightboxItems.length) % activeLightboxItems.length;
        const item = activeLightboxItems[currentLightboxIdx];

        if (item.type === 'video' && lightboxVideo) {
            if (lightboxImg) lightboxImg.hidden = true;
            lightboxVideo.hidden = false;
            if (item.poster) lightboxVideo.poster = item.poster;
            lightboxVideo.src = item.src;
            lightboxVideo.load();
            lightboxVideo.play().catch(() => {});
        } else {
            stopLightboxVideo();
            if (lightboxVideo) lightboxVideo.hidden = true;
            if (lightboxImg) {
                lightboxImg.hidden = false;
                lightboxImg.src = item.src;
                lightboxImg.alt = item.title;
            }
        }

        lightboxTitle.textContent = item.title;
        lightboxDesc.textContent = item.desc;
        if (lightboxCounter) {
            lightboxCounter.textContent = `${currentLightboxIdx + 1} / ${activeLightboxItems.length}`;
        }

        const single = activeLightboxItems.length < 2;
        if (lightboxPrev) lightboxPrev.hidden = single;
        if (lightboxNext) lightboxNext.hidden = single;

        preloadImg(currentLightboxIdx + 1);
        preloadImg(currentLightboxIdx - 1);
    };

    const openLightbox = (index, items = photoGalleryData, triggerEl = null) => {
        activeLightboxItems = items;
        lastLightboxTrigger = triggerEl;
        showLightboxIndex(index);
        lightboxModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        if (lightboxClose) lightboxClose.focus();
    };

    const closeLightbox = () => {
        if (!lightboxModal || !lightboxModal.classList.contains('active')) return;
        stopLightboxVideo();
        lightboxModal.classList.remove('active');
        document.body.style.overflow = '';
        if (lastLightboxTrigger) lastLightboxTrigger.focus();
    };

    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => openLightbox(index, photoGalleryData, item));
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(index, photoGalleryData, item);
            }
        });
    });

    // Monta os cards de vídeo na aba "Vídeos" da página inicial
    const homeVideosGrid = document.getElementById('home-videos-grid');
    if (homeVideosGrid && homeVideosList.length) {
        const frag = document.createDocumentFragment();
        homeVideosList.forEach((video, idx) => {
            const card = document.createElement('article');
            card.className = 'video-card';
            card.tabIndex = 0;
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `Reproduzir vídeo: ${video.titulo}`);
            card.style.animationDelay = `${idx * 70}ms`;

            const thumbWrap = document.createElement('div');
            thumbWrap.className = 'video-card-media';

            const img = document.createElement('img');
            img.src = video.poster;
            img.alt = video.titulo;
            img.loading = 'lazy';
            img.decoding = 'async';

            const preview = document.createElement('video');
            preview.className = 'video-card-preview';
            preview.muted = true;
            preview.loop = true;
            preview.playsInline = true;
            preview.preload = 'none';
            preview.dataset.src = video.src;
            preview.setAttribute('aria-hidden', 'true');

            const durationBadge = document.createElement('span');
            durationBadge.className = 'video-duration-badge';
            durationBadge.innerHTML = `<i data-lucide="film"></i><span>${video.duracao || ''}</span>`;

            const playBtn = document.createElement('span');
            playBtn.className = 'video-play-circle';
            playBtn.setAttribute('aria-hidden', 'true');
            playBtn.innerHTML = '<i data-lucide="play"></i>';

            const overlay = document.createElement('div');
            overlay.className = 'video-card-overlay';
            const tag = document.createElement('span');
            tag.className = 'gallery-tag';
            tag.textContent = video.categoria || 'Vídeo';
            const title = document.createElement('h4');
            title.className = 'gallery-caption';
            title.textContent = video.titulo || '';
            overlay.append(tag, title);

            thumbWrap.append(img, preview, durationBadge, playBtn, overlay);
            card.appendChild(thumbWrap);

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
                openLightbox(idx, videoGalleryData, card);
            };
            card.addEventListener('click', abrir);
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    abrir();
                }
            });

            frag.appendChild(card);
        });
        homeVideosGrid.replaceChildren(frag);
        if (window.lucide) lucide.createIcons({ nodes: [homeVideosGrid] });
    }

    // Controle das abas Fotos | Vídeos na seção #galeria da página inicial
    const homeGalleryTabs = document.querySelectorAll('.gallery-media-tab');
    const homeGalleryPanels = document.querySelectorAll('.gallery-tab-panel');
    if (homeGalleryTabs.length && homeGalleryPanels.length) {
        homeGalleryTabs.forEach((tab, idx) => {
            tab.addEventListener('click', () => {
                const targetId = tab.getAttribute('aria-controls');
                homeGalleryTabs.forEach(t => {
                    const on = t === tab;
                    t.classList.toggle('is-active', on);
                    t.setAttribute('aria-selected', String(on));
                    t.setAttribute('tabindex', on ? '0' : '-1');
                });
                homeGalleryPanels.forEach(panel => {
                    const isActive = panel.id === targetId;
                    panel.classList.toggle('is-active', isActive);
                    panel.hidden = !isActive;
                    if (!isActive) {
                        panel.querySelectorAll('video').forEach(v => v.pause());
                    }
                });
            });

            tab.addEventListener('keydown', (e) => {
                if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
                e.preventDefault();
                const dir = e.key === 'ArrowRight' ? 1 : -1;
                const nextIdx = (idx + dir + homeGalleryTabs.length) % homeGalleryTabs.length;
                homeGalleryTabs[nextIdx].focus();
                homeGalleryTabs[nextIdx].click();
            });
        });
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => showLightboxIndex(currentLightboxIdx - 1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => showLightboxIndex(currentLightboxIdx + 1));

    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal || e.target.classList.contains('lightbox-content')) {
                closeLightbox();
            }
        });

        // Swipe no celular para navegar itens ampliados (sem conflitar com a barra do player)
        let lbTouchX = 0;
        let lbSwipeAllowed = true;
        lightboxModal.addEventListener('touchstart', (e) => {
            const touch = e.changedTouches[0];
            lbTouchX = touch.screenX;
            lbSwipeAllowed = true;
            if (e.target === lightboxVideo) {
                const rect = lightboxVideo.getBoundingClientRect();
                if (touch.clientY > rect.bottom - 58) lbSwipeAllowed = false;
            }
        }, { passive: true });
        lightboxModal.addEventListener('touchend', (e) => {
            if (!lbSwipeAllowed) return;
            const dx = e.changedTouches[0].screenX - lbTouchX;
            if (Math.abs(dx) > 50) showLightboxIndex(currentLightboxIdx + (dx < 0 ? 1 : -1));
        }, { passive: true });
    }

    // "Ver mais fotos": mostra só as primeiras fotos e expande o restante sob demanda
    const galleryGrid = document.querySelector('.gallery-grid');
    const moreWrap = document.querySelector('.gallery-more-wrap');
    const moreBtn = document.querySelector('.gallery-more-btn');
    if (galleryGrid && moreWrap && moreBtn) {
        const getLimit = () => (window.innerWidth <= 600 ? 4 : 8); // celular: 4 | PC: 8
        let expanded = false;

        const applyGalleryLimit = () => {
            const limit = getLimit();
            const hasMore = galleryItems.length > limit;
            galleryItems.forEach((item, idx) => {
                item.classList.toggle('is-collapsed', !expanded && idx >= limit);
            });
            moreWrap.hidden = !hasMore;
            moreBtn.setAttribute('aria-expanded', String(expanded));
            const label = moreBtn.querySelector('span');
            if (label) {
                label.textContent = expanded
                    ? 'Ver menos'
                    : `Ver mais fotos (+${galleryItems.length - limit})`;
            }
            moreBtn.classList.toggle('is-expanded', expanded);
        };

        moreBtn.addEventListener('click', () => {
            expanded = !expanded;
            applyGalleryLimit();
            if (!expanded) {
                document.getElementById('galeria').scrollIntoView({ behavior: 'smooth' });
            }
        });
        window.addEventListener('resize', applyGalleryLimit);
        applyGalleryLimit();
    }

    // Tecla ESC e setas do teclado para modais
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeBookingModal();
            closeLightbox();
        }
        if (lightboxModal && lightboxModal.classList.contains('active')) {
            if (e.key === 'ArrowLeft') showLightboxIndex(currentLightboxIdx - 1);
            if (e.key === 'ArrowRight') showLightboxIndex(currentLightboxIdx + 1);
        }
    });


    // =========================================================================
    // 7. ANIMAÇÕES SCROLL REVEAL COM INTERSECTION OBSERVER
    // =========================================================================
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
});
