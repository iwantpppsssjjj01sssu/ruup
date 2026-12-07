document.addEventListener('DOMContentLoaded', () => {
    // 헤더 메뉴 롤링 텍스트: 글자를 앞면/아랫면 두 장으로 쪼개고, 스크린리더에는 aria-label로 원래 이름 전달
    document.querySelectorAll('.site_nav a').forEach((link) => {
        const label = link.textContent.trim();
        link.setAttribute('aria-label', label);
        const roll = document.createElement('span');
        roll.className = 'roll_text';
        roll.setAttribute('aria-hidden', 'true');
        [...label].forEach((char, index) => {
            const charBox = document.createElement('span');
            charBox.className = 'roll_char';
            charBox.style.setProperty('--i', index);
            const face = char === ' ' ? '\u00a0' : char;
            charBox.innerHTML = `<span class="roll_face">${face}</span><span class="roll_face roll_face_next">${face}</span>`;
            roll.appendChild(charBox);
        });
        link.replaceChildren(roll);
    });
});

document.addEventListener('DOMContentLoaded', () => {
    // 푸터 버튼(Start · Explore · Help): 바로 페이지를 옮기지 않고, 내용에 맞는 미리보기 창을 먼저 띄움
    // 창 아래 버튼을 누르면 원래 연결된 페이지로 이동
    const btns = document.querySelectorAll('.sf_btn');
    if (!btns.length) return;

    const arrow = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const SHEETS = {
        diagnose: {
            kicker: 'Start',
            title: '1분 루틴 유형 진단',
            lead: '몇 가지 질문에 답하면 아이에게 맞는 루틴 유형과 추천 루틴을 알려 드려요.',
            body: `
                <ol class="fs_steps">
                    <li><b>01</b><span><strong>아이 이름 입력</strong>진단 결과에 아이 이름으로 보여 드려요.</span></li>
                    <li><b>02</b><span><strong>O · X 질문 5개</strong>평소 하루 모습에 맞게 골라 주세요.</span></li>
                    <li><b>03</b><span><strong>루틴 유형 결과</strong>유형 설명과 바로 쓸 수 있는 추천 루틴이 나와요.</span></li>
                </ol>
                <p class="fs_note">약 1분 · 언제든 다시 진단할 수 있어요</p>`,
            cta: '진단 시작하기'
        },
        story: {
            kicker: 'Explore',
            title: 'LUUP은 이런 서비스예요',
            lead: '작은 반복이 모여 아이의 하루가 단단해지도록, 루틴을 만들고 지키고 돌아보게 도와요.',
            body: `
                <ul class="fs_cards">
                    <li><em>TODAY</em><strong>오늘 할 루틴</strong><span>순서대로 보여 주고 타이머로 함께해요.</span></li>
                    <li><em>ROUTINE</em><strong>한 달 루틴 계획</strong><span>달력에서 날짜별 루틴을 짜고 고쳐요.</span></li>
                    <li><em>RECORD</em><strong>한 주 기록</strong><span>실천 · 감정 · 집중 · 메모를 모아 봐요.</span></li>
                    <li><em>GROWTH</em><strong>성장 리포트</strong><span>몇 주 동안의 변화를 한눈에 확인해요.</span></li>
                </ul>`,
            cta: '서비스 소개 전체 보기'
        },
        list: {
            kicker: 'Explore',
            title: '어떤 루틴부터 시작해 볼까요?',
            lead: '많이 쓰는 루틴을 주제별로 모았어요. 마음에 드는 루틴을 골라 바로 시작할 수 있어요.',
            body: `
                <ul class="fs_tags">
                    <li><b>아침</b>일어나기 · 이불 개기 · 아침 먹기</li>
                    <li><b>공부</b>숙제하기 · 책 20쪽 읽기 · 받아쓰기</li>
                    <li><b>건강</b>물 마시기 · 30분 걷기 · 양치하기</li>
                    <li><b>저녁</b>씻기 · 다음 날 준비 · 잠자리 들기</li>
                </ul>`,
            cta: '루틴 전체 둘러보기'
        },
        faq: {
            kicker: 'Help',
            title: '자주 묻는 질문',
            lead: '많이 물어보시는 질문을 모았어요. 질문을 누르면 답이 펼쳐져요.',
            body: `
                <div class="fs_faq">
                    <details open><summary>LUUP은 무료인가요?</summary><p>루틴 만들기, 체크, 알림, 연속 기록 같은 기본 기능은 모두 무료예요. 상세 리포트와 무제한 루틴은 프리미엄에서 이용할 수 있어요.</p></details>
                    <details><summary>하루를 놓치면 연속 기록이 사라지나요?</summary><p>한 달에 두 번까지 '쉬어가기'를 쓰면 연속 기록을 지킬 수 있어요.</p></details>
                    <details><summary>루틴 유형 진단 결과는 바꿀 수 있나요?</summary><p>언제든 다시 진단할 수 있어요. 생활 패턴이 바뀌면 다시 진단해 새 추천 루틴을 받아 보세요.</p></details>
                    <details><summary>앱은 언제 출시되나요?</summary><p>출시를 준비하고 있어요. 일정이 정해지면 소식에서 가장 먼저 알려 드릴게요.</p></details>
                </div>`,
            cta: '질문 더 보기'
        },
        news: {
            kicker: 'Help',
            title: 'LUUP의 새로운 소식',
            lead: '이벤트 · 업데이트 · 공지를 최신 순으로 보여 드려요.',
            body: `
                <ul class="fs_news">
                    <li><span class="is-event">이벤트</span><p>30일 연속 기록 달성 시 프리미엄 1개월 무료</p><time>2026.11.01</time></li>
                    <li><span class="is-event">이벤트</span><p>아침 6시 기상 30일 챌린지 참여자 모집</p><time>2026.10.28</time></li>
                    <li><span class="is-update">업데이트</span><p>월간 리포트가 새로워졌어요</p><time>2026.10.20</time></li>
                    <li><span>공지</span><p>LUUP 앱 출시 일정 안내</p><time>2026.10.15</time></li>
                </ul>`,
            cta: '소식 전체 보기'
        }
    };
    const keyOf = (a) => {
        const href = a.getAttribute('href') || '';
        if (href.includes('sleep_start')) return 'diagnose';
        if (href.includes('story')) return 'story';
        if (href.includes('list')) return 'list';
        if (href.includes('#faq')) return 'faq';
        if (href.includes('promo')) return 'news';
        return null;
    };

    const dlg = document.createElement('dialog');
    dlg.className = 'fs_dialog';
    dlg.setAttribute('aria-labelledby', 'fs-title');
    document.body.append(dlg);

    const open = (key, href) => {
        const s = SHEETS[key];
        dlg.innerHTML = `
            <div class="fs_box">
                <button type="button" class="fs_close" aria-label="닫기">✕</button>
                <p class="fs_kicker">${s.kicker}.</p>
                <h2 id="fs-title" class="fs_title">${s.title}</h2>
                <p class="fs_lead">${s.lead}</p>
                <div class="fs_body">${s.body}</div>
                <div class="fs_actions">
                    <button type="button" class="fs_btn fs_btn_line" data-fs-close>닫기</button>
                    <a class="fs_btn fs_btn_fill" href="${href}">${s.cta} ${arrow}</a>
                </div>
            </div>`;
        dlg.querySelectorAll('.fs_close, [data-fs-close]').forEach((b) => b.addEventListener('click', close));
        document.documentElement.classList.add('is-sheet-open');
        dlg.showModal();
        requestAnimationFrame(() => dlg.classList.add('is-in'));
    };
    const close = () => {
        dlg.classList.remove('is-in');
        document.documentElement.classList.remove('is-sheet-open');
        setTimeout(() => dlg.open && dlg.close(), 220);
    };
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });

    btns.forEach((a) => {
        const key = keyOf(a);
        if (!key) return;
        a.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            open(key, a.getAttribute('href'));
        });
    });
});
