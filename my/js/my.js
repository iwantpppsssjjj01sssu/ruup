document.addEventListener('DOMContentLoaded', () => {
    const toastBox = document.querySelector('[data-toast-box]');
    let toastId = null;

    // 아직 페이지가 없는 메뉴는 짧은 안내만 띄움
    const toast = (text) => {
        toastBox.textContent = text;
        toastBox.classList.add('is-show');
        clearTimeout(toastId);
        toastId = setTimeout(() => toastBox.classList.remove('is-show'), 2200);
    };

    document.querySelectorAll('[data-toast]').forEach((button) => {
        button.addEventListener('click', () => toast(button.dataset.toast));
    });

    // 알림: 종 버튼으로 열고, 바깥을 누르거나 Esc로 닫기
    const notiButton = document.querySelector('[data-noti-button]');
    const noti = document.querySelector('[data-noti]');
    const setNoti = (isOpen) => {
        noti.hidden = !isOpen;
        notiButton.setAttribute('aria-expanded', String(isOpen));
        if (isOpen) {
            document.querySelector('[data-noti-dot]')?.remove();
            notiButton.setAttribute('aria-label', '알림');
        }
    };
    notiButton.addEventListener('click', (event) => {
        event.stopPropagation();
        setNoti(noti.hidden);
    });
    document.addEventListener('click', (event) => {
        if (!noti.hidden && !noti.contains(event.target)) {
            setNoti(false);
        }
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !noti.hidden) {
            setNoti(false);
            notiButton.focus();
        }
    });

    // 보호자 공유·연결: 공유 기능이 있으면 공유 창, 없으면 링크 복사
    const shareUrl = new URL('../today/today.html#report', location.href).href;
    document.querySelectorAll('[data-share]').forEach((button) => {
        button.addEventListener('click', async () => {
            if (navigator.share) {
                try {
                    await navigator.share({ title: '박하루의 이번 주 성장 리포트', url: shareUrl });
                } catch (error) {
                    // 사용자가 공유 창을 닫은 경우
                }
                return;
            }
            try {
                await navigator.clipboard.writeText(shareUrl);
                toast('리포트 링크를 복사했어요. 보호자에게 보내 주세요');
            } catch (error) {
                toast('링크를 복사하지 못했어요');
            }
        });
    });

    // 내 정보 수정: 이 브라우저에 저장하고, 화면의 이름·한 줄 소개에 바로 반영
    const PROFILE_KEY = 'luup-my-profile';
    const form = document.querySelector('[data-profile-form]');
    const formError = document.querySelector('[data-form-error]');
    const DEFAULT_PROFILE = { name: '박하루', motto: '천천히, 꾸준히!', phone: '', email: '', notify: 'each', notifyTime: '18:00', memo: '', share: false };
    let profile = DEFAULT_PROFILE;
    try {
        profile = { ...DEFAULT_PROFILE, ...JSON.parse(localStorage.getItem(PROFILE_KEY)) };
    } catch (error) {
        // 저장 불가 환경은 기본값
    }

    const applyProfile = () => {
        document.querySelectorAll('[data-profile-name]').forEach((el) => {
            el.textContent = profile.name;
        });
        document.querySelectorAll('[data-profile-motto]').forEach((el) => {
            el.textContent = profile.motto || '오늘도 한 걸음씩!';
        });
        Object.entries(profile).forEach(([key, value]) => {
            const field = form.elements[key];
            if (!field) {
                return;
            }
            if (field.type === 'checkbox') {
                field.checked = Boolean(value);
            } else {
                field.value = value;
            }
        });
    };
    applyProfile();

    const showError = (field, message) => {
        formError.textContent = message;
        field.setAttribute('aria-invalid', 'true');
        field.focus();
    };

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        formError.textContent = '';
        form.querySelectorAll('[aria-invalid]').forEach((field) => field.removeAttribute('aria-invalid'));
        const { name, email, phone } = form.elements;
        if (!name.value.trim()) {
            showError(name, '이름을 적어 주세요.');
            return;
        }
        if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
            showError(email, '이메일 주소를 다시 확인해 주세요.');
            return;
        }
        if (phone.value && !/^[0-9\-\s]{9,14}$/.test(phone.value)) {
            showError(phone, '연락처는 숫자와 -만 적어 주세요.');
            return;
        }
        const data = new FormData(form);
        profile = {
            name: name.value.trim(),
            motto: String(data.get('motto')).trim(),
            phone: String(data.get('phone')).trim(),
            email: String(data.get('email')).trim(),
            notify: String(data.get('notify')),
            notifyTime: String(data.get('notifyTime') || '18:00'),
            memo: String(data.get('memo')).trim(),
            share: data.get('share') === 'on'
        };
        try {
            localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        } catch (error) {
            // 저장 불가 환경에서도 화면에는 반영
        }
        applyProfile();
        toast('내 정보를 저장했어요');
    });

    // 계정 관리 메뉴 → 폼으로 이동
    const focusField = (field) => {
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => field.focus({ preventScroll: true }), 450);
    };
    document.querySelectorAll('[data-focus-form]').forEach((button) => {
        button.addEventListener('click', () => focusField(form.elements.name));
    });
    document.querySelectorAll('[data-focus-notify]').forEach((button) => {
        button.addEventListener('click', () => {
            const card = document.querySelector('.my_notify_card');
            card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => card?.querySelector('input:checked, input')?.focus({ preventScroll: true }), 450);
        });
    });

    // 로그아웃 확인 (데모: 실제 계정 연결 전)
    const logoutDialog = document.querySelector('[data-logout-dialog]');
    document.querySelector('[data-logout]').addEventListener('click', () => logoutDialog.showModal());
    logoutDialog.addEventListener('close', () => {
        if (logoutDialog.returnValue === 'confirm') {
            toast('로그아웃했어요 (데모)');
        }
        logoutDialog.returnValue = '';
    });
});

// 마이페이지 하단 소식 받기: 서버 연결 전이라 입력만 확인하고 안내 문구를 보여줌
(() => {
    const form = document.querySelector('[data-mf-news]');
    if (!form) {
        return;
    }
    const input = form.querySelector('input[type="email"]');
    const msg = form.querySelector('.mf_news_msg');
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const ok = input.value.trim() !== '' && input.checkValidity();
        msg.classList.toggle('is-error', !ok);
        msg.textContent = ok ? '구독 신청이 완료됐어요. 새 소식을 메일로 보내드릴게요!' : '이메일 주소를 다시 확인해 주세요.';
        if (ok) {
            form.reset();
        } else {
            input.focus();
        }
    });
})();

// 프로필 사진 바꾸기: 연필 버튼 → 캐릭터 5가지 · 배경색 5가지 고르기, 또는 내 사진 올리기 (이 브라우저에 저장)
(() => {
    const editBtn = document.querySelector('[data-avatar-edit]');
    const picker = document.querySelector('[data-avatar-picker]');
    const img = document.querySelector('[data-avatar-img]');
    const avatar = img?.closest('.my_avatar');
    if (!editBtn || !picker || !img) {
        return;
    }
    const KEY = 'luup-my-avatar';
    const BGS = {
        blue: 'linear-gradient(145deg, #5b8cff, #2563eb)',
        pink: 'linear-gradient(145deg, #ffb3d1, #ff6fa8)',
        yellow: 'linear-gradient(145deg, #ffe28a, #ffbf3c)',
        mint: 'linear-gradient(145deg, #8ff0d6, #2fc79f)',
        purple: 'linear-gradient(145deg, #c9b5ff, #8b6cff)'
    };
    const read = () => {
        try {
            return JSON.parse(localStorage.getItem(KEY)) || {};
        } catch (error) {
            return {};
        }
    };
    let state = { src: '../img/common_character_towel.png', bg: 'blue', photo: false, ...read() };

    const apply = () => {
        img.src = state.src;
        avatar.classList.toggle('is-photo', !!state.photo);
        avatar.style.background = BGS[state.bg] || BGS.blue;
        picker.querySelectorAll('[data-avatar]').forEach((b) => b.setAttribute('aria-checked', String(!state.photo && b.dataset.avatar === state.src)));
        picker.querySelectorAll('[data-avatar-bg]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.avatarBg === state.bg)));
    };
    const save = () => {
        try {
            localStorage.setItem(KEY, JSON.stringify(state));
        } catch (error) {
            // 사진이 너무 크면 저장되지 않을 수 있음 (화면에는 그대로 보임)
        }
    };
    const setOpen = (open) => {
        picker.hidden = !open;
        editBtn.setAttribute('aria-expanded', String(open));
    };

    editBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        setOpen(picker.hidden);
    });
    picker.addEventListener('click', (event) => {
        event.stopPropagation();
        const pick = event.target.closest('[data-avatar]');
        const bg = event.target.closest('[data-avatar-bg]');
        if (pick) {
            state = { ...state, src: pick.dataset.avatar, photo: false };
        } else if (bg) {
            state = { ...state, bg: bg.dataset.avatarBg };
        } else {
            return;
        }
        apply();
        save();
    });
    picker.querySelector('[data-avatar-file]').addEventListener('change', (event) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }
        // 올린 사진은 작게 줄여서 저장 (최대 240px)
        const reader = new FileReader();
        reader.onload = () => {
            const pic = new Image();
            pic.onload = () => {
                const size = 240;
                const canvas = document.createElement('canvas');
                canvas.width = size;
                canvas.height = size;
                const scale = Math.max(size / pic.width, size / pic.height);
                const w = pic.width * scale;
                const h = pic.height * scale;
                canvas.getContext('2d').drawImage(pic, (size - w) / 2, (size - h) / 2, w, h);
                state = { ...state, src: canvas.toDataURL('image/jpeg', 0.85), photo: true };
                apply();
                save();
                setOpen(false);
            };
            pic.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
    document.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            setOpen(false);
        }
    });

    apply();
})();


document.addEventListener('DOMContentLoaded', () => {
    // 알림 설정 "직접 입력하기": 고르면 시각 입력칸이 펼쳐짐
    const box = document.querySelector('[data-notify-time]');
    if (!box) return;
    const radios = [...document.querySelectorAll('input[name="notify"]')];
    const sync = () => {
        const custom = radios.find((r) => r.value === 'custom')?.checked;
        box.hidden = !custom;
        if (custom) box.querySelector('input')?.focus({ preventScroll: true });
    };
    radios.forEach((r) => r.addEventListener('change', sync));
    setTimeout(() => { box.hidden = !radios.find((r) => r.value === 'custom')?.checked; }, 0);
});

document.addEventListener('DOMContentLoaded', () => {
    // 이번 주 리포트 "좋았던 날": 최근 7일 중 좋았던 5일의 날짜 (오늘 기준으로 매일 갱신)
    const el = document.querySelector('[data-good-days]');
    if (!el) return;
    const t = new Date();
    const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
    const skip = [2, 5]; // 7일 중 기분이 보통·안 좋았던 날(예시)
    const days = Array.from({ length: 7 }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() - (6 - i)))
        .filter((_, i) => !skip.includes(i))
        .map((d) => `${d.getMonth() + 1}월 ${d.getDate()}일(${WEEK[d.getDay()]})`);
    el.textContent = days.join(' · ');
});

document.addEventListener('DOMContentLoaded', () => {
    // 획득 배지: 위쪽 파란 판 "나의 NEW 배지"(최근 3개) + 아래 "전체 배지"(16개, 못 딴 건 자물쇠)
    // 배지 보관함: 버튼을 누르면 따로 된 페이지(badge.html)로 이동, 그 페이지에서는 본문에 바로 그림
    const openers = document.querySelectorAll('[data-badges-open]');
    openers.forEach((btn) => btn.addEventListener('click', () => { window.location.href = 'badge.html'; }));
    const pageSlot = document.querySelector('[data-badge-page]');
    if (!pageSlot) return;
    const I = {
        book: '<path d="M4 6.5c2.5-1 5-1 8 1 3-2 5.5-2 8-1V18c-2.5-1-5-1-8 1-3-2-5.5-2-8-1Z"/><path d="M12 7.5V19"/>',
        dumbbell: '<path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12"/>',
        sun: '<circle cx="12" cy="13" r="4"/><path d="M12 4v2M5 13H3M21 13h-2M6.3 7.3l1.4 1.4M17.7 7.3l-1.4 1.4M4 18h16"/>',
        clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
        calendar: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/><path d="m9.5 15 2 2 3.5-3.5"/>',
        moon: '<path d="M18 14.5A7 7 0 0 1 9.5 6a7 7 0 1 0 8.5 8.5Z"/>',
        target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
        three: '<circle cx="12" cy="12" r="8"/><path d="M10 9.2h3.2l-1.7 2.3c1.4 0 2.2.7 2.2 1.8s-.9 1.9-2.1 1.9c-.8 0-1.4-.3-1.8-.8"/>',
        chart: '<path d="M5 19V9M10 19v-6M15 19v-9M20 19V5"/><path d="m5 7 5 3 5-3 5-3"/>',
        retry: '<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M19 4v4h-4"/>',
        lock: '<rect x="6" y="10.5" width="12" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15" r="1.2"/>'
    };
    const ALL = [
        ['첫 집중 달성', 'clock', 'sky', '9월 28일'], ['1주 연속', 'calendar', 'violet', '10월 1일'],
        ['문제집 완료', 'book', 'sky', '10월 13일'], ['저녁 루틴 달인', 'moon', 'blue', '10월 4일'],
        ['목표 달성', 'target', 'violet', '10월 6일'], ['아침 루틴 달인', 'sun', 'orange', '10월 2일'],
        ['작심삼일 탈출', 'three', 'green', '10월 3일'], ['습관 향상', 'chart', 'pink', '10월 10일'],
        ['다시 도전', 'retry', 'orange', '10월 11일'], ['집중 3시간', 'lock', 'locked', ''],
        ['운동 챔피언', 'dumbbell', 'green', '10월 8일'], ['3일 연속 실천', 'calendar', 'violet', '11월 27일'],
        ['목표 달성왕', 'lock', 'locked', ''], ['시간지킴이', 'lock', 'locked', ''],
        ['문제집 5권 완료', 'lock', 'locked', ''], ['집중력 5시간', 'lock', 'locked', '']
    ];
    const NEW = [ALL[2], ALL[10], ALL[5]];
    // 아직 못 딴 배지: 얻는 방법 · 지금 진행도 · 도전하기 (도전 중인 배지는 이 브라우저에 저장)
    const CHALLENGES = [
        { name: '집중 3시간', icon: 'clock', tone: 'sky', how: '집중 시간을 모두 3시간 모으기', now: 135, goal: 180, unit: '분' },
        { name: '목표 달성왕', icon: 'target', tone: 'violet', how: '목표 10개 끝까지 해내기', now: 7, goal: 10, unit: '개' },
        { name: '시간지킴이', icon: 'clock', tone: 'blue', how: '루틴을 7일 연속 제시간에 끝내기', now: 4, goal: 7, unit: '일' },
        { name: '문제집 5권 완료', icon: 'book', tone: 'green', how: '문제집 5권 끝까지 풀기', now: 2, goal: 5, unit: '권' },
        { name: '집중력 5시간', icon: 'clock', tone: 'orange', how: '집중 시간을 모두 5시간 모으기', now: 135, goal: 300, unit: '분' }
    ];
    const CH_KEY = 'luup-badge-challenge';
    const badge = ([name, icon, tone, date], big) => `
        <li class="bd_item${tone === 'locked' ? ' is-locked' : ''}">
            <span class="bd_tile tone_${tone}${big ? ' is-big' : ''}" aria-hidden="true">
                <span class="bd_shine"></span>
                <svg viewBox="0 0 24 24">${I[icon]}</svg>
            </span>
            <b>${name}</b>
            ${big ? `<small>${date}</small>` : ''}
        </li>`;
    const got = ALL.filter((b) => b[2] !== 'locked').length;
    const modal = document.createElement('div');
    modal.className = 'bd_modal';
    modal.hidden = true;
    modal.innerHTML = `
        <div class="bd_box" role="dialog" aria-modal="true" aria-labelledby="bd-title">
            <button type="button" class="bd_close" data-bd-close aria-label="배지 닫기">✕</button>
            <section class="bd_top">
                <p class="bd_kicker">획득 배지 · ${got}/${ALL.length}</p>
                <h2 id="bd-title">나의 <em>NEW</em> 배지</h2>
                <ul class="bd_new">${NEW.map((b, i) => badge(b, true).replace('</li>', i === 0 ? '<span class="bd_tag">신규</span></li>' : '</li>')).join('')}</ul>
            </section>
            <section class="bd_all">
                <div class="bd_all_head"><h3>전체 배지</h3><span>${got}개 획득 · ${ALL.length - got}개 남음</span></div>
                <ul class="bd_grid">${ALL.map((b) => badge(b, false)).join('')}</ul>
            </section>
            <section class="bd_challenge is-folded">
                <div class="bd_all_head"><h3>추가 배지 도전하기</h3><button type="button" class="bd_ch_fold" data-ch-fold aria-expanded="false">펼치기 <i aria-hidden="true"></i></button></div>
                <ul class="bd_ch_list">${CHALLENGES.map((c, i) => `
                    <li class="bd_ch" data-ch="${i}">
                        <span class="bd_tile tone_locked" aria-hidden="true"><span class="bd_shine"></span><svg viewBox="0 0 24 24">${I.lock}</svg></span>
                        <b class="bd_ch_title">${c.name}</b>
                        <small class="bd_ch_how">${c.how}</small>
                        <div class="bd_ch_bar" role="progressbar" aria-valuemin="0" aria-valuemax="${c.goal}" aria-valuenow="${c.now}"><i style="--v:${c.now / c.goal}"></i></div>
                        <button type="button" class="bd_ch_btn" data-ch-btn="${i}" aria-pressed="false">도전하기</button>
                    </li>`).join('')}</ul>
            </section>
        </div>`;
    // 페이지 본문에 그대로 넣음 (창 대신 페이지)
    modal.hidden = false;
    modal.classList.add('is-page', 'is-in');
    pageSlot.append(modal);
    // 도전하기 버튼: 누르면 "도전 중"으로 바뀌고 맨 위로 올라옴, 다시 누르면 취소
    let chosen = [];
    try { chosen = JSON.parse(localStorage.getItem(CH_KEY)) || []; } catch { chosen = []; }
    const chList = modal.querySelector('.bd_ch_list');
    const syncCh = () => {
        modal.querySelectorAll('[data-ch-btn]').forEach((btn) => {
            const on = chosen.includes(Number(btn.dataset.chBtn));
            btn.setAttribute('aria-pressed', String(on));
            btn.textContent = on ? '도전 중 ✓' : '도전하기';
            btn.closest('.bd_ch').classList.toggle('is-on', on);
        });
        [...chList.children].sort((a, b) => Number(b.classList.contains('is-on')) - Number(a.classList.contains('is-on'))).forEach((li) => chList.append(li));
    };
    modal.addEventListener('click', (e) => {
        // 접기 · 펼치기: 처음엔 4개만, 누르면 전체
        const fold = e.target.closest('[data-ch-fold]');
        if (fold) {
            const sec = fold.closest('.bd_challenge');
            const folded = sec.classList.toggle('is-folded');
            fold.setAttribute('aria-expanded', String(!folded));
            fold.firstChild.textContent = folded ? '펼치기 ' : '접기 ';
            return;
        }
        const btn = e.target.closest('[data-ch-btn]');
        if (!btn) return;
        const i = Number(btn.dataset.chBtn);
        chosen = chosen.includes(i) ? chosen.filter((x) => x !== i) : [...chosen, i];
        try { localStorage.setItem(CH_KEY, JSON.stringify(chosen)); } catch { /* 저장 불가 */ }
        syncCh();
    });
    syncCh();
    let last = null;
    const close = () => {
        modal.classList.remove('is-in');
        document.documentElement.classList.remove('is-bd-open');
        setTimeout(() => { modal.hidden = true; }, 250);
        last?.focus();
    };
    const open = (btn) => {
        last = btn;
        modal.hidden = false;
        document.documentElement.classList.add('is-bd-open');
        requestAnimationFrame(() => modal.classList.add('is-in'));
        modal.querySelector('.bd_box').scrollTop = 0;
        modal.querySelector('[data-bd-close]').focus();
    };
    void open;
    modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-bd-close]')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });
});
