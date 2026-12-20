{
  /* =========================================================
     0. 입장 연출 — 전시장 문이 열림
        제목 표시(1.3초) → 문이 안쪽으로 열림(약 2초) → 빛이 걷히며 전시장 등장
        'Skip intro' 를 누르면 바로 들어갑니다. 같은 탭에서는 한 번만 나옵니다.
     ========================================================= */
  const root = document.documentElement;
  const entrance = document.getElementById('entrance');
  const timers = [];
  const enter = () => {
    if (root.classList.contains('entered')) return;
    timers.forEach(clearTimeout);
    entrance.classList.add('open', 'gone');
    root.classList.add('entered');
    setTimeout(() => entrance.remove(), 1100);
  };
  if (root.classList.contains('intro')) {
    try { sessionStorage.setItem('entered', '1'); } catch {}
    timers.push(setTimeout(() => entrance.classList.add('open'), 1300));
    timers.push(setTimeout(enter, 3300));
    document.getElementById('entSkip').addEventListener('click', enter);
  } else {
    entrance.remove();
  }

  /* =========================================================
     1. 데이터 — 역량과 경력은 여기 배열만 고치면 화면이 바뀝니다
     ========================================================= */
  const skills = [
    { title: 'Video', items: ['Premiere Pro', 'After Effects', 'CapCut', 'Short-form editing'] },
    { title: 'AI', items: ['Claude', 'GPT', 'Midjourney', 'Gemini'] },
    { title: 'Blog', items: ['Match analysis', 'Match reviews', 'Naver Blog', 'Image editing'] },
    { title: 'Marketing', items: ['Social media', 'Content planning', 'Fan data analysis', 'Campaign planning'] }
  ];

  const career = [
    { date: '2026', title: 'Naver Blog', desc: 'Ongoing Suwon Samsung match analysis and reviews' },
    { date: '2025', title: 'Football content channel', desc: 'Regular highlight videos and matchday posters' },
    { date: '2024', title: 'Sports marketing course', desc: 'Sports industry, fan marketing and sponsorship basics' }
  ];

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 액자 색을 차례로 돌려 씁니다: 검정 → 크림 → 흰색
  const frameKinds = ['', 'cream', 'white'];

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

  // 경력: 액자 안에는 연도, 액자 아래에는 작품 설명처럼 제목과 내용
  document.getElementById('timeline').innerHTML = career.map((c, i) =>
    `<li class="piece">
      <div class="frame ${frameKinds[(i + 1) % 3]}" data-reveal="frame" data-delay="${i * 0.15}">
        <div class="mat"><div class="paper year"><time>${esc(c.date)}</time></div></div>
      </div>
      <p class="cap"><b>${esc(c.title)}</b><span>${esc(c.desc)}</span></p>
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
    w.addEventListener('pointerleave', () => focusOff(w));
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
     6. 영상 파일이 없는 곳(예: GitHub)에서는 표지 사진으로 대신 보여주기
     ========================================================= */
  document.querySelectorAll('video').forEach(v => {
    const source = v.querySelector('source');
    if (!source) return;
    const fallback = () => {
      if (!v.isConnected) return;
      const box = document.createElement('figure');
      box.className = 'video-fallback';
      const img = document.createElement('img');
      img.src = v.getAttribute('poster');
      img.alt = '하이라이트 영상의 한 장면';
      const note = document.createElement('figcaption');
      note.textContent = '영상 파일은 이 사이트에 포함되어 있지 않습니다.';
      box.append(img, note);
      v.replaceWith(box);
    };
    source.addEventListener('error', fallback);
    // 파일이 없다고(404) 확인되면 바로 바꿈. 네트워크를 쓸 수 없는 경우는 그대로 둠
    fetch(source.getAttribute('src'), { method: 'HEAD' })
      .then(r => { if (r.status === 404) fallback(); })
      .catch(() => {});
  });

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
