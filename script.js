{
  /* =========================================================
     1. 데이터 — 역량과 경력은 여기 배열만 고치면 화면이 바뀝니다
     ========================================================= */
  const skills = [
    { title: 'Video', items: ['Premiere Pro', 'After Effects', 'CapCut', 'Short-form editing'] },
    { title: 'AI', items: ['Claude', 'GPT', 'Midjourney', 'Gemini'] },
    { title: 'Blog', items: ['Match analysis', 'Match reviews', 'Naver Blog', 'Image editing'] },
    { title: 'Marketing', items: ['Social media', 'Content planning', 'Fan data analysis', 'Campaign planning'] }
  ];

  // Chapter IV 활동 (이력서의 대외활동 · 교육/연수)
  const activities = [
    { months: 'Jan – Dec', year: '2026', title: 'SCOUT BOX Crew', org: 'Spoit Inc.', desc: 'Filmed youth football tournaments and produced highlight videos.' },
    { months: 'Aug – Sep', year: '2026', title: 'Team Gukdaedeul Supporters', org: 'Gukdaedeul Inc.', desc: 'Planned and shot long- and short-form social media content.' },
    { months: 'Oct – Nov', year: '2026', title: 'Sports Data Analysis Program', org: 'Korea Sports Promotion Foundation', desc: 'Sports data analysis with AI, and building and sharing analysis tools.' },
    { months: 'January', year: '2026', title: 'AI Career Maker Camp', org: 'CreAItive Lab', desc: 'Generative AI for images, video and résumé building.' },
    { months: 'June', year: '2025', title: 'Sports Agent Summer Academy', org: 'Korea Sports Agent Association', desc: 'Training on sports agency work and the sports industry.' }
  ];

  // Chapter III 자격증 · 어학
  const certs = [
    { name: 'SQLD', detail: 'SQL Developer', org: 'Korea Data Agency', date: 'Dec 2026' },
    { name: 'ADsP', detail: 'Data Analytics Semi-Professional', org: 'Korea Data Agency', date: 'Jun 2026' },
    { name: 'Computer Specialist', detail: 'Spreadsheet & Database, Level 2', org: 'Korea Chamber of Commerce and Industry', date: 'Aug 2026' },
    { name: 'Sports Instructor', detail: 'Level 2', org: 'Ministry of Culture, Sports and Tourism', date: 'Dec 2022' },
    { name: 'TOEIC Speaking', detail: 'IH · 150', org: 'English speaking test', date: 'Mar 2026' }
  ];

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 액자 색을 차례로 돌려 씁니다: 흰색 → 원목 → 검정
  const frameKinds = ['', 'cream', 'dark'];

  // 역량: 카드 하나가 액자 하나
  document.getElementById('skillGrid').innerHTML = skills.map((s, i) =>
    `<div class="piece">
      <div class="frame ${frameKinds[i % 3]}" data-reveal="frame" data-delay="${i * 0.12}">
        <div class="mat"><div class="paper">
          <h3>${esc(s.title)}</h3>
          <ul>${s.items.map(it => `<li>${esc(it)}</li>`).join('')}</ul>
        </div></div>
      </div>
    </div>`
  ).join('');

  // 활동: 액자 안에는 기간, 액자 아래 명판에는 활동명 · 기관 · 내용
  document.getElementById('timeline').innerHTML = activities.map((a, i) =>
    `<li class="piece">
      <div class="frame ${frameKinds[(i + 1) % 3]}" data-reveal="frame" data-delay="${(i % 3) * 0.15}">
        <div class="mat"><div class="paper year"><time><small>${esc(a.months)}</small>${esc(a.year)}</time></div></div>
      </div>
      <p class="cap"><b>${esc(a.title)}</b><span class="by">${esc(a.org)}</span><span>${esc(a.desc)}</span></p>
    </li>`
  ).join('');

  // 자격증: 작은 증서 액자
  document.getElementById('certList').innerHTML = certs.map((c, i) =>
    `<li class="piece">
      <div class="frame ${i % 2 ? 'cream' : ''}" data-reveal="frame" data-delay="${i * 0.1}">
        <div class="mat"><div class="paper cert"><b>${esc(c.name)}</b><small>${esc(c.detail)}</small></div></div>
      </div>
      <p class="cap"><span class="by">${esc(c.org)}</span><span>${esc(c.date)}</span></p>
    </li>`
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
