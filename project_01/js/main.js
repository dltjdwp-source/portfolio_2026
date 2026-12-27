document.addEventListener('DOMContentLoaded', () => {
    /* 1. 모바일 햄버거 메뉴 토글 */
    const menuBtn = document.querySelector('.m_menu_btn');
    const mobileNav = document.getElementById('mobileNav');
    const mobileNavDim = document.getElementById('mobileNavDim');
    const navCloseBtn = document.querySelector('.m_nav_close');
    const mobileLinks = document.querySelectorAll('.m_gnb a');

    function openMobileNav() {
        mobileNav.classList.add('open');
        mobileNavDim.classList.add('open');
        document.body.classList.add('nav_open');
        menuBtn.setAttribute('aria-expanded', 'true');
        mobileNav.setAttribute('aria-hidden', 'false');
    }

    function closeMobileNav() {
        mobileNav.classList.remove('open');
        mobileNavDim.classList.remove('open');
        document.body.classList.remove('nav_open');
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
    }

    if (menuBtn) {
        menuBtn.addEventListener('click', openMobileNav);
    }
    if (navCloseBtn) {
        navCloseBtn.addEventListener('click', closeMobileNav);
    }
    if (mobileNavDim) {
        mobileNavDim.addEventListener('click', closeMobileNav);
    }
    mobileLinks.forEach((link) => {
        link.addEventListener('click', closeMobileNav);
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 767 && mobileNav.classList.contains('open')) {
            closeMobileNav();
        }
    });

    /* 2. Language 드롭다운 (데스크탑/태블릿 + 모바일) */
    const langWrap = document.querySelector('.h_languag');
    const langToggle = document.querySelector('.lang_toggle');
    const langLinks = document.querySelectorAll('.lang_dropdown a');

    function closeLangDropdown() {
        if (!langWrap || !langToggle) return;
        langWrap.classList.remove('open');
        langToggle.setAttribute('aria-expanded', 'false');
    }

    if (langWrap && langToggle) {
        langToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = langWrap.classList.toggle('open');
            langToggle.setAttribute('aria-expanded', String(isOpen));
        });

        langLinks.forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                langLinks.forEach((item) => item.classList.remove('active'));
                link.classList.add('active');
                closeLangDropdown();
            });
        });

        document.addEventListener('click', (e) => {
            if (!langWrap.contains(e.target)) {
                closeLangDropdown();
            }
        });
    }

    const mobileLangWrap = document.querySelector('.m_nav_lang');
    const mobileLangToggle = document.querySelector('.m_lang_toggle');
    const mobileLangLinks = document.querySelectorAll('.m_lang_list a');

    if (mobileLangWrap && mobileLangToggle) {
        mobileLangToggle.addEventListener('click', () => {
            const isOpen = mobileLangWrap.classList.toggle('open');
            mobileLangToggle.setAttribute('aria-expanded', String(isOpen));
        });

        mobileLangLinks.forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                mobileLangLinks.forEach((item) => item.classList.remove('active'));
                link.classList.add('active');
                mobileLangWrap.classList.remove('open');
                mobileLangToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* 3. 검색바 열기/닫기 */
    const searchBtns = document.querySelectorAll('.search_btn');
    const searchPanel = document.getElementById('searchPanel');
    const searchClose = document.querySelector('.search_close');
    const searchInput = document.getElementById('siteSearch');

    function toggleSearch(forceClose = false) {
        const willOpen = forceClose ? false : !searchPanel.classList.contains('open');
        searchPanel.classList.toggle('open', willOpen);
        searchPanel.setAttribute('aria-hidden', String(!willOpen));
        searchBtns.forEach((btn) => btn.setAttribute('aria-expanded', String(willOpen)));
        if (willOpen && searchInput) {
            searchInput.focus();
        }
    }

    searchBtns.forEach((btn) => {
        btn.addEventListener('click', () => toggleSearch(false));
    });

    if (searchClose) {
        searchClose.addEventListener('click', () => toggleSearch(true));
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMobileNav();
            toggleSearch(true);
            closeLangDropdown();
        }
    });

    /* 4. 가로 스크롤 컨트롤 (축제, 날씨, 관련기관) */
    function bindHorizontalControls(trackSelector, prevSelector, nextSelector, step) {
        const track = document.querySelector(trackSelector);
        const prevBtn = document.querySelector(prevSelector);
        const nextBtn = document.querySelector(nextSelector);
        if (!track) return null;

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                track.scrollBy({ left: -step, behavior: 'smooth' });
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) {
                    track.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    track.scrollBy({ left: step, behavior: 'smooth' });
                }
            });
        }

        return track;
    }

    bindHorizontalControls('.ulsan_festival_list ul', '.festival_prev', '.festival_next', 271);
    const weatherTrack = bindHorizontalControls('.weather ul', '.weather_L', '.weather_R', 240);
    const organTrack = bindHorizontalControls('.ulsan_organ_list ul', '.ulsan_btn_L', '.ulsan_btn_R', 180);

    /* 날씨 자동 스크롤 토글 */
    const weatherPlayBtn = document.querySelector('.weather_play');
    let weatherTimer = null;

    if (weatherPlayBtn && weatherTrack) {
        weatherPlayBtn.addEventListener('click', () => {
            if (weatherTimer) {
                clearInterval(weatherTimer);
                weatherTimer = null;
                weatherPlayBtn.classList.remove('is_playing');
            } else {
                weatherPlayBtn.classList.add('is_playing');
                weatherTimer = setInterval(() => {
                    if (weatherTrack.scrollLeft + weatherTrack.clientWidth >= weatherTrack.scrollWidth - 4) {
                        weatherTrack.scrollTo({ left: 0, behavior: 'smooth' });
                    } else {
                        weatherTrack.scrollBy({ left: 240, behavior: 'smooth' });
                    }
                }, 2800);
            }
        });
    }

    /* 관련 기관 자동 스크롤 토글 */
    const organPauseBtn = document.querySelector('.ulsan_btn_P');
    let organTimer = null;

    function startOrganAuto() {
        if (!organTrack) return;
        organTimer = setInterval(() => {
            if (organTrack.scrollLeft + organTrack.clientWidth >= organTrack.scrollWidth - 4) {
                organTrack.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                organTrack.scrollBy({ left: 160, behavior: 'smooth' });
            }
        }, 3000);
    }

    if (organPauseBtn && organTrack) {
        startOrganAuto();
        organPauseBtn.addEventListener('click', () => {
            if (organTimer) {
                clearInterval(organTimer);
                organTimer = null;
                organPauseBtn.classList.add('is_paused');
            } else {
                organPauseBtn.classList.remove('is_paused');
                startOrganAuto();
            }
        });
    }
});
