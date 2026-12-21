{
  /* =========================================================
     1. 데이터 — 역량과 경력은 여기 배열만 고치면 화면이 바뀝니다
     ========================================================= */
  const skills = [
    { title: 'Video', items: ['Premiere Pro', 'After Effects', 'Photoshop'] },
    { title: 'AI', items: ['Claude', 'GPT', 'Midjourney', 'Gemini'] },
    { title: 'Data', items: ['SQL', 'Data analysis (ADsP)', 'AI sports data analysis'] }
  ];

  // Chapter IV 활동 (이력서의 대외활동 · 교육/연수)
  const activities = [
    { period: '2026.01 – 12', title: '스카웃박스 크루', org: '주식회사 스포잇', desc: '유소년 축구대회 촬영 및 하이라이트 영상 제작' },
    { period: '2026.10 – 11', title: '체육인재양성 스포츠 데이터분석 과정', org: '국민체육진흥공단', desc: 'AI를 활용한 스포츠 데이터 분석 및 분석 툴 배포 교육' },
    { period: '2026.08 – 09', title: 'Team 국대들 서포터즈', org: '주식회사 국대들', desc: 'SNS 콘텐츠 롱폼·숏폼 기획 및 촬영' },
    { period: '2026.01', title: 'AI 커리어 메이커 캠프', org: '크리AI티브 랩', desc: '생성형 AI 활용 (이미지·영상 제작, 이력서 제작)' },
    { period: '2025.06', title: '스포츠에이전트 Summer 아카데미', org: '한국스포츠에이전트협회', desc: '스포츠 에이전트와 스포츠 산업 교육' }
  ];

  // Chapter III 자격증 · 어학
  const certs = [
    { name: 'SQLD', detail: 'SQL 개발자', org: '한국데이터산업진흥원', date: '2026.12' },
    { name: '컴퓨터활용능력 2급', detail: '', org: '대한상공회의소', date: '2026.08' },
    { name: 'ADsP', detail: '데이터분석 준전문가', org: '한국데이터산업진흥원', date: '2026.06' },
    { name: 'TOEIC Speaking', detail: 'IH (150)', org: '어학', date: '2026.03' },
    { name: '생활체육지도자 2급', detail: '', org: '문화체육관광부', date: '2022.12' },
    { name: '자동차 운전면허 2종 보통', detail: '', org: '경기도남부경찰청', date: '2021.07' }
  ];

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 역량 · 자격증 · 활동: 한 줄에 하나씩, 왼쪽 정렬 목록
  const row = (i, cells, ko) => `<li class="row"${ko ? ' lang="ko"' : ''} data-reveal data-delay="${(i * 0.06).toFixed(2)}">${cells}</li>`;

  document.getElementById('skillGrid').innerHTML = skills.map((s, i) =>
    row(i, `<span class="k">${esc(s.title)}</span><span class="v">${s.items.map(esc).join(' · ')}</span>`)
  ).join('');

  document.getElementById('certList').innerHTML = certs.map((c, i) =>
    row(i, `<span class="k">${esc(c.date)}</span><span class="v">${esc(c.name)}${c.detail ? `<small>${esc(c.detail)}</small>` : ''}</span><span class="m">${esc(c.org)}</span>`, true)
  ).join('');

  document.getElementById('timeline').innerHTML = activities.map((a, i) =>
    row(i, `<span class="k">${esc(a.period)}</span><span class="v">${esc(a.title)}<small>${esc(a.org)}</small></span><span class="m">${esc(a.desc)}</span>`, true)
  ).join('');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     2. 스크롤 등장 애니메이션 (IntersectionObserver)
     ========================================================= */
  const revealTargets = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    const revealObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        // data-delay 가 있으면 그만큼 늦게 등장 (나란히 걸린 액자가 차례로 걸림)
        el.style.transitionDelay = el.dataset.delay ? `${el.dataset.delay}s` : '';
        el.classList.add('in');
        revealObs.unobserve(el);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
    revealTargets.forEach(el => revealObs.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('in'));
  }

  /* =========================================================
     3. 현재 섹션을 메뉴에 표시
     ========================================================= */
  const navLinks = [...document.querySelectorAll('.links a')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
  if ('IntersectionObserver' in window) {
    const navObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => s && navObs.observe(s));
  }

  /* =========================================================
     4. 스크롤에 따라 움직이는 효과들
        - 상단 진행 막대
        - 메뉴 배경 전환
        - 프로젝트 이미지 패럴랙스
     ========================================================= */
  const nav = document.querySelector('.nav');
  const bar = document.getElementById('bar');
  const arts = document.querySelectorAll('[data-parallax]');
  const wide = matchMedia('(min-width: 901px)');

  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;

    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('solid', y > 40);

    if (!reduce) {
      // 액자마다 움직이는 거리(data-parallax)가 달라서 벽에 깊이감이 생깁니다
      arts.forEach(a => {
        const r = a.getBoundingClientRect();
        const center = (r.top + r.height / 2 - vh / 2) / vh; // 화면 중앙 기준 -1 ~ 1
        const depth = (parseFloat(a.dataset.parallax) || 30) * (wide.matches ? 1 : 0.3);
        a.style.transform = `translateY(${(center * -depth).toFixed(1)}px)`;
      });
    }
    ticking = false;
  };

  addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* =========================================================
     5. 갤러리 액자
        - 마우스를 올리면: 주변이 검게 흐려지고 설명이 나타남
        - 누르면: 주소 끝이 #work-이름 으로 바뀌며 상세 화면이 열림
     ========================================================= */
  const works = [...document.querySelectorAll('.work')];
  const dim = document.getElementById('dim');
  const details = [...document.querySelectorAll('.detail')];
  const canHover = matchMedia('(hover: hover) and (min-width: 901px)');
  let lastWork = null;

  const focusOn = w => {
    if (!canHover.matches) return;
    // 오른쪽에 설명을 펼칠 공간이 없으면 왼쪽에 표시
    w.classList.toggle('flipside', w.getBoundingClientRect().right + 400 > innerWidth);
    works.forEach(x => x.classList.toggle('active', x === w));
    dim.classList.add('on');
  };
  const focusOff = w => {
    w.classList.remove('active');
    if (!works.some(x => x.classList.contains('active'))) dim.classList.remove('on');
  };

  works.forEach(w => {
    w.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') focusOn(w); });
    w.addEventListener('pointerleave', () => { focusOff(w); w.style.removeProperty('--rx'); w.style.removeProperty('--ry'); });
    // 마우스 위치에 따라 액자가 살짝 기울어짐 (최대 4도)
    w.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || reduce) return;
      const r = w.querySelector('.frame').getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      w.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
      w.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
    });
    w.addEventListener('focus', () => focusOn(w));
    w.addEventListener('blur', () => focusOff(w));
    w.addEventListener('click', () => { lastWork = w; });
  });

  const route = () => {
    const id = location.hash.slice(1);
    const open = details.find(d => d.id === id);

    details.forEach(d => {
      if (d === open || d.hidden) return;
      d.classList.remove('show');
      d.querySelectorAll('video').forEach(v => v.pause());
      setTimeout(() => { if (!d.classList.contains('show')) d.hidden = true; }, 400);
    });

    if (open) {
      // 상세 화면 그림이 비어 있으면 갤러리 액자의 그림을 복사해 넣음
      const media = open.querySelector('.d-media');
      if (!media.children.length) {
        const src = document.querySelector(`.work[href="#${id}"] .mat svg`);
        if (src) media.appendChild(src.cloneNode(true));
      }
      works.forEach(w => w.classList.remove('active'));
      dim.classList.remove('on');
      open.hidden = false;
      open.scrollTop = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => open.classList.add('show')));
      document.body.classList.add('locked');
      open.querySelector('.close').focus({ preventScroll: true });
    } else {
      document.body.classList.remove('locked');
      if (lastWork) {
        const w = lastWork;
        lastWork = null;
        requestAnimationFrame(() => w.scrollIntoView({ block: 'center', behavior: 'instant' }));
      }
    }
  };
  addEventListener('hashchange', route);
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && details.some(d => !d.hidden)) location.hash = 'projects';
  });
  route();

  /* =========================================================
     7. 이메일 주소 복사 버튼
     ========================================================= */
  const copyBtn = document.getElementById('copyMail');
  copyBtn.addEventListener('click', async () => {
    const mail = document.querySelector('.mail').textContent.trim();
    try {
      await navigator.clipboard.writeText(mail);
      copyBtn.textContent = 'Copied';
    } catch {
      copyBtn.textContent = mail;
    }
    setTimeout(() => { copyBtn.textContent = 'Copy email'; }, 2000);
  });
}
