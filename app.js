/**
 * 메인 UI & 게임 상태 컨트롤러 (시작 상세 설명 화면 포함)
 */
(() => {
  const DATA = window.__GAME_DATA__;
  const root = document.getElementById('app');

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function signed(val, prefix = '') {
    if (val > 0) return `+${prefix}${val}`;
    if (val < 0) return `-${prefix}${Math.abs(val)}`;
    return `${prefix}0`;
  }

  function pickSubset(arr, count, mustMatchFn = null) {
    const pool = [...arr].sort(() => Math.random() - 0.5);
    const result = [];
    if (mustMatchFn) {
      const hit = pool.find(mustMatchFn);
      if (hit) result.push(hit);
    }
    for (const item of pool) {
      if (result.length >= count) break;
      if (!result.some(x => x.id === item.id)) result.push(item);
    }
    return result;
  }

  function dealDailyHand(day) {
    const crisis = DATA.crises[day - 1];
    const matchesCrisis = card => crisis && card.tags.some(t => crisis.resolveTags.includes(t));

    // 매일 최소 1개의 고유 시너지 콤보 조합이 손패에 들어오도록 보장
    const combo = DATA.combos[(day * 3 + Math.floor(Math.random() * DATA.combos.length)) % DATA.combos.length];
    const comboSub = DATA.subjects.find(s => s.id === combo.subjectId);
    const comboEvt = DATA.events.find(e => e.id === combo.eventId);

    const subjects = pickSubset(DATA.subjects, 6, matchesCrisis);
    if (comboSub && !subjects.some(s => s.id === comboSub.id)) {
      subjects[subjects.length - 1] = comboSub;
    }

    const events = pickSubset(DATA.events, 6, matchesCrisis);
    if (comboEvt && !events.some(e => e.id === comboEvt.id)) {
      events[events.length - 1] = comboEvt;
    }

    const facts = pickSubset(DATA.facts, 4);
    const tones = [...DATA.tones];
    return { subjects, events, tones, facts };
  }

  function emptyBoard() {
    return {
      headlineSubject: null,
      headlineEvent: null,
      headlineTone: null,
      sideSubject: null,
      sideEvent: null,
      factBrief: null,
    };
  }

  function createInitialState(screen = 'intro') {
    return {
      screen, // 'intro' | 'playing'
      introTab: 'loop', // 'loop' | 'cards' | 'resources' | 'strategy'
      day: 1,
      funds: 500,
      credibility: 70,
      cityOrder: 70,
      nextDayUpkeepExtra: 0,
      hand: dealDailyHand(1),
      board: emptyBoard(),
      activeTab: 'subject',
      targetSlot: null,
      archive: [],
      discoveredCombos: [],
      morningReport: null,
      ending: null,
      showArchive: false,
      showManualModal: false,
      isPrinting: false,
    };
  }

  let state = createInitialState('intro');

  function getUsedCardIds() {
    const b = state.board;
    const set = new Set();
    Object.values(b).forEach(card => { if (card) set.add(card.id); });
    return set;
  }

  function placeCard(slotKey, card) {
    if (!card) return;
    const expected = {
      headlineSubject: 'subject',
      sideSubject: 'subject',
      headlineEvent: 'event',
      sideEvent: 'event',
      headlineTone: 'tone',
      factBrief: 'fact',
    }[slotKey];
    if (card.type !== expected) return;

    // 1면 톱과 사이드 칼럼에 동일 카드 중복 배치 방지
    if (slotKey === 'headlineSubject' && state.board.sideSubject?.id === card.id) state.board.sideSubject = null;
    if (slotKey === 'sideSubject' && state.board.headlineSubject?.id === card.id) state.board.headlineSubject = null;
    if (slotKey === 'headlineEvent' && state.board.sideEvent?.id === card.id) state.board.sideEvent = null;
    if (slotKey === 'sideEvent' && state.board.headlineEvent?.id === card.id) state.board.headlineEvent = null;

    state.board[slotKey] = card;
    state.targetSlot = null;
    SoundEngine.playTypewriter();
    render();
  }

  function autoPlace(card) {
    const b = state.board;
    if (state.targetSlot) {
      const acceptMap = {
        headlineSubject: 'subject',
        sideSubject: 'subject',
        headlineEvent: 'event',
        sideEvent: 'event',
        headlineTone: 'tone',
        factBrief: 'fact',
      };
      if (acceptMap[state.targetSlot] === card.type) {
        return placeCard(state.targetSlot, card);
      }
    }
    if (card.type === 'subject') {
      if (!b.headlineSubject) return placeCard('headlineSubject', card);
      if (!b.sideSubject && b.headlineSubject.id !== card.id) return placeCard('sideSubject', card);
      return placeCard('headlineSubject', card);
    }
    if (card.type === 'event') {
      if (!b.headlineEvent) return placeCard('headlineEvent', card);
      if (!b.sideEvent && b.headlineEvent.id !== card.id) return placeCard('sideEvent', card);
      return placeCard('headlineEvent', card);
    }
    if (card.type === 'tone') return placeCard('headlineTone', card);
    if (card.type === 'fact') return placeCard('factBrief', card);
  }

  function clearSlot(slotKey) {
    state.board[slotKey] = null;
    SoundEngine.playPaper();
    render();
  }

  function triggerPrint() {
    const preview = GameEngine.previewIssue(state, state.board, DATA);
    if (!preview.headlineReady || state.isPrinting) return;
    state.isPrinting = true;
    SoundEngine.playRotaryPress();
    render();

    setTimeout(() => {
      const res = GameEngine.resolveNight(state, state.board, DATA);
      state.funds = res.newFunds;
      state.credibility = res.newCred;
      state.cityOrder = res.newOrder;
      state.nextDayUpkeepExtra = res.nextDayUpkeepExtra;
      state.archive = [res.archiveEntry, ...state.archive];
      if (res.report.comboId && !state.discoveredCombos.includes(res.report.comboId)) {
        state.discoveredCombos = [...state.discoveredCombos, res.report.comboId];
      }
      state.morningReport = res.report;
      state.isPrinting = false;
      SoundEngine.playMorningBell();
      render();
    }, 1050);
  }

  function nextDayFromReport() {
    const ending = GameEngine.evaluateEnding(state.funds, state.credibility, state.cityOrder, state.day);
    state.morningReport = null;
    SoundEngine.playPaper();

    if (ending) {
      state.ending = ending;
      render();
      return;
    }

    state.day += 1;
    state.hand = dealDailyHand(state.day);
    state.board = emptyBoard();
    state.targetSlot = null;
    state.activeTab = 'subject';
    render();
  }

  function startNewCampaign() {
    SoundEngine.playStamp();
    state = createInitialState('playing');
    render();
  }

  // =========================================================================
  // 1. 자세한 게임 설명 & 시작 화면 (START ORIENTATION SCREEN)
  // =========================================================================
  function renderIntroTabContent(tab) {
    if (tab === 'loop') {
      return `
        <h3 style="font-size:1.05rem;font-weight:900;margin-bottom:10px;">⏳ 하루의 4단계 순환 (총 7일 생존 캠페인)</h3>
        <div class="guide-grid-4">
          <div class="guide-card">
            <span class="guide-card-num">STEP 1 · 아침</span>
            <h4>현실화 리포트</h4>
            <p>전날 밤 1면에 인쇄한 거짓 기사가 실제로 도시에서 어떤 사건과 <strong>'원숭이 손(예상치 못한 부작용)'</strong>을 일으켰는지 결과를 정산합니다.</p>
          </div>
          <div class="guide-card">
            <span class="guide-card-num red">STEP 2 · 낮</span>
            <h4>도시 위기 & 취재</h4>
            <p>매일 <strong>긴급 위기(전보)</strong> 1건이 도착하며, 오늘 사용할 수 있는 주어·사건·어조·팩트 카드 팩이 책상에 지급됩니다.</p>
          </div>
          <div class="guide-card">
            <span class="guide-card-num">STEP 3 · 밤</span>
            <h4>신문 1면 편집</h4>
            <p>카드를 클릭하거나 드래그해 1면 톱, 사이드 칼럼, 팩트 단신에 배치합니다. 예상 수익·의심도·위기 해결 여부가 실시간 계산됩니다.</p>
          </div>
          <div class="guide-card">
            <span class="guide-card-num green">STEP 4 · 인쇄</span>
            <h4>윤전기 가동</h4>
            <p><strong>[윤전기 가동]</strong>을 누르면 신문이 발행되어 <strong>과거 호 아카이브</strong>에 영구 기록되며, 다음 날 아침 현실이 뒤바뀝니다.</p>
          </div>
        </div>
      `;
    }

    if (tab === 'cards') {
      return `
        <h3 style="font-size:1.05rem;font-weight:900;margin-bottom:10px;">🃏 지면 슬롯 3종 & 카드 4종 상세 규칙</h3>
        <div class="guide-grid-3" style="margin-bottom:12px;">
          <div class="guide-card">
            <span class="guide-card-num red">필수 · 배율 2.0x</span>
            <h4>1. 1면 톱 기사 (HEADLINE)</h4>
            <p><strong>[주어 + 사건 + 어조]</strong> 3칸을 모두 채워야 인쇄할 수 있습니다. 현실 조작 강도와 의심도가 모두 2배로 증폭되는 핵심 지면입니다.</p>
          </div>
          <div class="guide-card">
            <span class="guide-card-num">선택 · 배율 1.0x</span>
            <h4>2. 사이드 칼럼 (SIDE COLUMN)</h4>
            <p><strong>[주어 + 사건]</strong> 2칸. 추가 판매 수익을 벌거나, 1면 톱으로 못 맞춘 <strong>도시 위기 태그</strong>를 보조로 해결할 때 유용합니다.</p>
          </div>
          <div class="guide-card">
            <span class="guide-card-num green">신뢰도 방패</span>
            <h4>3. 하단 단신 (FACT BRIEF)</h4>
            <p><strong>[팩트 카드]</strong> 1칸. 평범한 진짜 뉴스를 섞어 실으면 <strong>신뢰도 +10~15 회복</strong> 및 1면 거짓 기사의 의심도를 크게 상쇄합니다.</p>
          </div>
        </div>
        <table class="guide-table">
          <thead>
            <tr>
              <th>어조 카드 (TONE)</th>
              <th>현실 효과</th>
              <th>판매 수익 / 비용</th>
              <th>리스크 & 특수 효과</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>선동적 (Sensational)</strong></td>
              <td>1.5배 증폭</td>
              <td>판매 수익 <strong>+$150</strong></td>
              <td>신뢰도 하락 1.5배, 도시 질서 -5</td>
            </tr>
            <tr>
              <td><strong>권위적 (Authoritative)</strong></td>
              <td>1.0배 (안정)</td>
              <td>인쇄비 <strong>+$50</strong></td>
              <td><strong>신뢰도 하락 50% 감소</strong>, 질서 +3</td>
            </tr>
            <tr>
              <td><strong>음모론 (Conspiracy)</strong></td>
              <td>1.25배</td>
              <td>판매 수익 <strong>+$250</strong></td>
              <td>도시 질서 <strong>-15</strong>, 특수 부작용 확률 급증</td>
            </tr>
            <tr>
              <td><strong>감성적 (Heartwarming)</strong></td>
              <td>0.8배 (완화)</td>
              <td>판매 수익 +$30</td>
              <td><strong>도시 질서 +10 회복</strong>, 신뢰도 하락 20% 감소</td>
            </tr>
          </tbody>
        </table>
      `;
    }

    if (tab === 'resources') {
      return `
        <h3 style="font-size:1.05rem;font-weight:900;margin-bottom:10px;">📊 핵심 자원 3종 & 6가지 엔딩 조건</h3>
        <div class="guide-grid-3" style="margin-bottom:12px;">
          <div class="guide-card">
            <span class="guide-card-num green">시작 $500</span>
            <h4>자금 (FUNDS)</h4>
            <p>매일 밤 사옥 유지비(<strong>$100</strong>부터 일차별 +$20 상승)가 빠져나갑니다. 정산 후 <strong>$0 미만</strong>이 되면 즉시 <strong>[파산]</strong> 엔딩입니다.</p>
          </div>
          <div class="guide-card">
            <span class="guide-card-num">시작 70 / 100</span>
            <h4>신문사 신뢰도 (CREDIBILITY)</h4>
            <p>시민들이 신문을 믿어야 윤전기의 마력이 작동합니다. 신뢰도가 높을수록 현실화 성공률이 오르며, <strong>0</strong>이 되면 <strong>[폐간]</strong>됩니다.</p>
          </div>
          <div class="guide-card">
            <span class="guide-card-num red">시작 70 / 100</span>
            <h4>도시 질서 (CITY ORDER)</h4>
            <p>기사의 원숭이 손 부작용과 위기 방치가 쌓이면 추락합니다. <strong>0</strong>이 되면 도시가 무정부 상태가 되어 <strong>[도시 붕괴]</strong> 엔딩입니다.</p>
          </div>
        </div>
        <table class="guide-table">
          <thead>
            <tr>
              <th>엔딩 명칭</th>
              <th>달성 조건</th>
              <th>분류</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>👑 [진실의 제왕]</strong></td>
              <td>7일 생존 + 자금 <strong>$1,500 이상</strong> + 신뢰도 <strong>60 이상</strong></td>
              <td style="color:#2D5A27;font-weight:900;">완벽한 승리 (TRUE)</td>
            </tr>
            <tr>
              <td><strong>🔥 [혼돈의 선동가]</strong></td>
              <td>7일 생존 + 자금 <strong>$1,500 이상</strong> + 도시 질서 <strong>40 미만</strong></td>
              <td style="color:#9E2A2B;font-weight:900;">다크 승리 (DARK)</td>
            </tr>
            <tr>
              <td><strong>🗞 [살아남은 편집장]</strong></td>
              <td>위 특수 조건 없이 7일차까지 파산·폐간·붕괴를 피하고 생존</td>
              <td>기본 승리 (NORMAL)</td>
            </tr>
            <tr>
              <td><strong>💀 중도 실패 3종</strong></td>
              <td>자금 $0 미만 <strong>[파산]</strong> / 신뢰도 0 <strong>[폐간]</strong> / 질서 0 <strong>[도시 붕괴]</strong></td>
              <td style="color:#9E2A2B;font-weight:900;">게임 오버 (BAD)</td>
            </tr>
          </tbody>
        </table>
      `;
    }

    return `
      <h3 style="font-size:1.05rem;font-weight:900;margin-bottom:10px;">🧠 편집장의 생존 필승 전략 4가지</h3>
      <div class="guide-grid-2">
        <div class="guide-card">
          <span class="guide-card-num green">TIP 1 · 위기 태그 우선 대응</span>
          <h4>오늘의 전보(위기) 태그를 꼭 맞추세요</h4>
          <p>우측 상단 위기 메모에 표시된 <strong>해결 태그</strong>(예: 정치, 경제, 범죄)가 포함된 주어 또는 사건 카드를 1면 톱이나 사이드 칼럼에 실으면 위기가 해결되어 큰 보너스를 받습니다. 방치하면 다음 날 막대한 페널티가 덮칩니다.</p>
        </div>
        <div class="guide-card">
          <span class="guide-card-num red">TIP 2 · 고유 시너지 콤보 (15종)</span>
          <h4>'★ 고유 시너지 특종 감지!'를 노리세요</h4>
          <p>예: <em>시립 은행 + 금고 개방</em>, <em>마피아 보스 + 비밀 자선</em>, <em>길고양이 떼 + 전면 파업</em>처럼 찰떡궁합인 주어·사건을 올리면 헤드라인 위에 붉은 <strong>특종 배지</strong>가 뜹니다. 강력한 수익과 고유 블랙 코미디 이벤트가 발동합니다!</p>
        </div>
        <div class="guide-card">
          <span class="guide-card-num">TIP 3 · 팩트 단신은 매 턴 필수</span>
          <h4>진실 한 줄로 거짓말을 포장하세요</h4>
          <p>하단 팩트 단신은 선택 슬롯이지만, 매 턴 빠짐없이 채워야 신뢰도 60 이상(진실의 제왕 조건)을 유지할 수 있습니다. 의심도가 낮아지면 윤전기 현실화 성공률도 높아집니다.</p>
        </div>
        <div class="guide-card">
          <span class="guide-card-num">TIP 4 · 어조 카드의 완급 조절</span>
          <h4>돈이 급할 땐 음모론, 위태로울 땐 권위적·감성적</h4>
          <p>자금을 $1,500까지 불리려면 초반에 <strong>선동적/음모론</strong>으로 크게 벌고, 신뢰도가 떨어지면 <strong>권위적</strong>, 도시 질서가 위험하면 <strong>감성적</strong> 어조로 밸런스를 잡으세요.</p>
        </div>
      </div>
    `;
  }

  function renderIntroScreen() {
    const tabs = [
      { key: 'loop', label: '1. 하루 4단계 흐름' },
      { key: 'cards', label: '2. 지면 슬롯 & 카드' },
      { key: 'resources', label: '3. 자원 & 6종 엔딩' },
      { key: 'strategy', label: '4. 핵심 생존 전략' },
    ];
    return `
      <div class="app-shell">
        <div class="intro-sheet">
          <div class="intro-masthead">
            <div class="intro-top-meta">
              <span>1926년 11월 · 특별 오리엔테이션 호</span>
              <span>신임 편집장 필독 지침서</span>
              <span>7-DAY NOIR STRATEGY</span>
            </div>
            <div class="intro-title-en">THE FABRICATION PRESS</div>
            <div class="intro-title-kr">거짓말이 현실이 되는 신문사</div>
          </div>

          <div class="intro-hero">
            <div class="prologue-box">
              <div class="prologue-quote">"오늘 밤 1면에 찍힌 거짓말은, 내일 아침 도시의 진실이 된다."</div>
              <p>
                당신은 1920년대 안개 낀 대도시의 낡은 신문사 <strong>&lt;더 패브리케이션 프레스&gt;</strong>를 물려받았습니다.
                지하실에 놓인 저주받은 윤전기는 <strong>시민들이 신문을 믿는 한, 1면에 인쇄한 어떤 거짓 기사든 다음 날 현실로 만들어 버립니다.</strong>
              </p>
              <p style="margin-top:8px;">
                하지만 공짜 마법은 없습니다. 모든 거짓말에는 <strong>'원숭이 손'처럼 비틀린 부작용</strong>이 따라오며,
                매일 도시의 위기가 사옥을 위협합니다. <strong>7일 동안</strong> 자금·신뢰도·도시 질서 사이에서 줄타기하며
                도시를 지배하는 <strong>[진실의 제왕]</strong>이 되어 보십시오.
              </p>
            </div>
            <div class="illustration-frame" style="margin-bottom:0;">
              ${NoirIllustrations.render('press', 180)}
              <div class="illustration-caption">▲ 지하 윤전기실 제1호기 — 잉크가 마르기 전에 현실이 바뀐다.</div>
            </div>
          </div>

          <div class="intro-tabs">
            ${tabs
              .map(t => `<button class="intro-tab-btn ${state.introTab === t.key ? 'active' : ''}" data-intro-tab="${t.key}">${t.label}</button>`)
              .join('')}
          </div>

          <div class="intro-panel">
            ${renderIntroTabContent(state.introTab)}
          </div>

          <div class="intro-cta-bar">
            <div style="font-size:0.84rem;color:#4A463E;">
              🔊 <strong>Web Audio 효과음 지원:</strong> 시작 버튼을 누르면 타자기·종이·윤전기 효과음이 활성화됩니다. (상단에서 음소거 가능)
            </div>
            <div style="display:flex;gap:10px;align-items:center;">
              <button class="btn-stamp" id="btn-start-game" style="width:auto;padding:13px 32px;font-size:1.1rem;">
                <span>🖋 편집국 출근하기 — DAY 1 시작</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 2. 메인 게임 화면 렌더링
  // =========================================================================
  function renderHUD() {
    const credClass = state.credibility <= 25 ? 'gauge-low' : 'gauge-cred';
    const orderClass = state.cityOrder <= 25 ? 'gauge-low' : 'gauge-order';
    const upkeep = GameEngine.getNightlyUpkeep(state.day, state.nextDayUpkeepExtra);
    const muted = SoundEngine.isMuted();

    const activePhase = state.isPrinting
      ? 4
      : (state.morningReport ? 1 : (state.board.headlineSubject || state.board.headlineEvent ? 3 : 2));

    return `
      <header class="hud-wrapper">
        <div class="hud-top-row">
          <div>
            <div class="masthead-en">THE FABRICATION PRESS</div>
            <div class="masthead-kr">거짓말이 현실이 되는 신문사 · 특종 도감 ${state.discoveredCombos.length}/${DATA.combos.length}</div>
          </div>
          <div class="hud-actions">
            <button class="btn-noir" id="btn-manual">📖 상세 설명서</button>
            <button class="btn-noir" id="btn-archive">📰 아카이브 (${state.archive.length})</button>
            <button class="btn-noir" id="btn-mute">${muted ? '🔇 음소거' : '🔊 사운드 ON'}</button>
            <button class="btn-noir" id="btn-reset">↺ 새 게임</button>
          </div>
        </div>

        <div class="hud-stats">
          <div class="stat-box">
            <div class="stat-header"><span>생존 일차</span><span>오늘 유지비 $${upkeep}</span></div>
            <div class="stat-value">DAY ${state.day} <span style="font-size:0.8rem;color:#5A5347;">/ 7</span></div>
            <div class="gauge-track"><div class="gauge-fill gauge-cred" style="width:${(state.day / 7) * 100}%"></div></div>
          </div>
          <div class="stat-box">
            <div class="stat-header"><span>자금 (FUNDS)</span><span>승리 목표 $1,500+</span></div>
            <div class="stat-value ${state.funds < 150 ? 'danger' : 'money'}">$${state.funds.toLocaleString()}</div>
            <div class="gauge-track"><div class="gauge-fill ${state.funds < 150 ? 'gauge-low' : 'gauge-order'}" style="width:${Math.min(100, Math.max(0, (state.funds / 1500) * 100))}%"></div></div>
          </div>
          <div class="stat-box">
            <div class="stat-header"><span>신문사 신뢰도</span><span>0 시 폐간 · 60+ 목표</span></div>
            <div class="stat-value ${state.credibility <= 25 ? 'danger' : ''}">${state.credibility} <span style="font-size:0.78rem;color:#5A5347;">/ 100</span></div>
            <div class="gauge-track"><div class="gauge-fill ${credClass}" style="width:${state.credibility}%"></div></div>
          </div>
          <div class="stat-box">
            <div class="stat-header"><span>도시 질서</span><span>0 시 도시 붕괴</span></div>
            <div class="stat-value ${state.cityOrder <= 25 ? 'danger' : ''}">${state.cityOrder} <span style="font-size:0.78rem;color:#5A5347;">/ 100</span></div>
            <div class="gauge-track"><div class="gauge-fill ${orderClass}" style="width:${state.cityOrder}%"></div></div>
          </div>
        </div>

        <div class="phase-strip">
          <div class="phase-step ${activePhase === 1 ? 'active' : ''}">1. 아침 · 현실화 리포트</div>
          <div class="phase-step ${activePhase === 2 ? 'active' : ''}">2. 낮 · 위기 확인 & 취재</div>
          <div class="phase-step ${activePhase === 3 ? 'active' : ''}">3. 밤 · 1면 지면 편집</div>
          <div class="phase-step ${activePhase === 4 ? 'active' : ''}">4. 인쇄 · 윤전기 가동</div>
        </div>
      </header>
    `;
  }

  function renderSlot(slotKey, label, card, expectedType) {
    const isTarget = state.targetSlot === slotKey;
    return `
      <div class="drop-slot ${card ? 'filled' : ''} ${isTarget ? 'active-target' : ''}" data-slot="${slotKey}" data-accept="${expectedType}">
        ${card ? `<button class="slot-clear-btn" data-clear="${slotKey}" title="카드 빼기">×</button>` : ''}
        <div class="slot-label">${label}</div>
        ${
          card
            ? `<div class="slot-card-name">${esc(card.name)}</div>
               <div class="slot-card-sub">${card.tags ? card.tags.map(t => GameEngine.TAG_LABELS[t] || t).join('·') : (card.badge || '신뢰 +' + card.credGain)}</div>`
            : `<div style="font-size:0.71rem;color:#8A8170;">${isTarget ? '우측 카드 클릭!' : '클릭 / 드롭'}</div>`
        }
      </div>
    `;
  }

  function renderBoard(preview) {
    const b = state.board;
    const kicker = preview.hCombo
      ? '★ 고유 시너지 특종 감지!'
      : (b.headlineTone ? `${b.headlineTone.badge} · 1면 톱 기사` : 'FRONT PAGE HEADLINE · 1면 톱');

    return `
      <section class="newspaper-sheet">
        <div class="paper-banner">
          <span>VOL. XIX · NO. ${100 + state.day}</span>
          <span>1926년 11월 ${10 + state.day}일 조간</span>
          <span>정가 5¢ · 편집장 데스크</span>
        </div>

        <div class="headline-preview-box">
          <div class="headline-kicker ${preview.hCombo ? 'combo' : ''}">${kicker}</div>
          <div class="headline-text">
            ${
              preview.headlineText
                ? esc(preview.headlineText)
                : `<span class="headline-placeholder">아래 1면 톱 슬롯에 [주어 + 사건 + 어조]를 배치해 헤드라인을 완성하세요.</span>`
            }
          </div>
        </div>

        <div class="paper-columns">
          <div class="col-left">
            <div class="illustration-frame">
              ${NoirIllustrations.render(preview.illustration)}
              <div class="illustration-caption">
                ${preview.hCombo ? '▲ 특종 동판화: 도시의 역사가 크게 뒤틀릴 조짐입니다.' : '▲ 1면 동판 삽화 (배치한 기사에 맞춰 자동 생성)'}
              </div>
            </div>

            <div class="slot-section-title">
              <span>1. 1면 톱 기사 (HEADLINE)</span>
              <span class="slot-mult-badge">현실 2.0x · 의심 2.0x</span>
            </div>
            <div class="slot-row">
              ${renderSlot('headlineSubject', '주어 (필수)', b.headlineSubject, 'subject')}
              ${renderSlot('headlineEvent', '사건 (필수)', b.headlineEvent, 'event')}
              ${renderSlot('headlineTone', '어조 (필수)', b.headlineTone, 'tone')}
            </div>
          </div>

          <div class="col-right">
            <div class="slot-section-title">
              <span>2. 사이드 칼럼 (선택)</span>
              <span class="slot-mult-badge">배율 1.0x</span>
            </div>
            <div class="side-preview-text">
              ${preview.sideText ? esc(preview.sideText) : '<span style="color:#8A8170;font-weight:400;">보조 수익이나 위기 태그 대응을 위해 주어+사건을 추가할 수 있습니다.</span>'}
            </div>
            <div class="slot-row two-col">
              ${renderSlot('sideSubject', '칼럼 주어', b.sideSubject, 'subject')}
              ${renderSlot('sideEvent', '칼럼 사건', b.sideEvent, 'event')}
            </div>

            <div class="slot-section-title" style="margin-top:11px;">
              <span>3. 하단 단신 (팩트 방어)</span>
              <span class="slot-mult-badge">신뢰도 회복</span>
            </div>
            <div class="slot-row one-col">
              ${renderSlot('factBrief', '팩트 카드 (선택 · 의심도 상쇄)', b.factBrief, 'fact')}
            </div>
          </div>
        </div>

        <div class="preview-meter-panel">
          <div class="meter-grid">
            <div class="meter-item">
              <div class="meter-label">예상 순수익 (유지비 차감)</div>
              <div class="meter-val ${preview.netFunds >= 0 ? 'pos' : 'neg'}">${signed(preview.netFunds, '$')}</div>
            </div>
            <div class="meter-item">
              <div class="meter-label">예상 신뢰도 변동</div>
              <div class="meter-val ${preview.estCred >= 0 ? 'pos' : 'neg'}">${signed(preview.estCred)}</div>
            </div>
            <div class="meter-item">
              <div class="meter-label">예상 의심도 리스크</div>
              <div class="meter-val ${preview.suspicion >= 60 ? 'neg' : (preview.suspicion >= 35 ? 'warn' : 'pos')}">${preview.suspicion}%</div>
            </div>
            <div class="meter-item">
              <div class="meter-label">현실 조작 성공률</div>
              <div class="meter-val">${preview.successRate}%</div>
            </div>
          </div>
          <div class="preview-badges">
            <span class="pill-badge">현실 조작 강도: ${preview.power}%</span>
            <span class="pill-badge">예상 도시 질서: ${signed(preview.estOrder)}</span>
            ${preview.crisisSolved ? `<span class="pill-badge crisis-hit">✓ 오늘의 위기 대응 완료!</span>` : `<span class="pill-badge">⚠ 위기 미대응 (페널티 주의)</span>`}
            ${preview.hCombo ? `<span class="pill-badge combo-hit">★ 특종 시너지 발동!</span>` : ''}
          </div>
        </div>

        <button class="btn-stamp" id="btn-print" ${preview.headlineReady && !state.isPrinting ? '' : 'disabled'}>
          <span>${state.isPrinting ? '⚙ 윤전기 가동 중...' : (preview.headlineReady ? '🖨 윤전기 가동 — 내일 조간 발행' : '1면 톱 [주어 + 사건 + 어조]를 모두 채우세요')}</span>
        </button>
      </section>
    `;
  }

  function renderCrisisMemo(preview) {
    const crisis = DATA.crises[state.day - 1];
    return `
      <aside class="crisis-memo">
        <div class="crisis-header">
          <span class="crisis-code">⚡ ${esc(crisis.code)} · ${esc(crisis.category)}</span>
          <span class="crisis-status-tag ${preview.crisisSolved ? 'solved' : 'unsolved'}">
            ${preview.crisisSolved ? '대응 완료 ✓' : '미해결 !'}
          </span>
        </div>
        <div class="crisis-title">${esc(crisis.title)}</div>
        <div class="crisis-desc">${esc(crisis.description)}</div>
        <div class="crisis-meta">
          <strong>해결 태그:</strong>
          ${crisis.resolveTags
            .map(t => {
              const matched = preview.activeTags.includes(t);
              return `<span class="tag-chip ${matched ? 'match' : ''}">${GameEngine.TAG_LABELS[t] || t}${matched ? ' ✓' : ''}</span>`;
            })
            .join('')}
        </div>
        <div style="font-size:0.72rem;color:#5A5347;margin-top:5px;">💡 ${esc(crisis.hint)}</div>
      </aside>
    `;
  }

  function renderCardTray() {
    const usedIds = getUsedCardIds();
    const tabs = [
      { key: 'subject', label: `주어 (${state.hand.subjects.length})` },
      { key: 'event', label: `사건 (${state.hand.events.length})` },
      { key: 'tone', label: `어조 (${state.hand.tones.length})` },
      { key: 'fact', label: `팩트 (${state.hand.facts.length})` },
    ];
    const cards = {
      subject: state.hand.subjects,
      event: state.hand.events,
      tone: state.hand.tones,
      fact: state.hand.facts,
    }[state.activeTab] || [];

    const cardsHtml = cards.map(card => {
      const isUsed = usedIds.has(card.id);
      let stats = '';
      if (card.type === 'subject' || card.type === 'event') {
        const tags = card.tags.map(t => `<span class="tag-chip">${GameEngine.TAG_LABELS[t] || t}</span>`).join('');
        stats = `${tags} <span style="color:#2D5A27;">+$${card.baseFunds}</span> <span style="color:#9E2A2B;">신뢰 ${card.baseCred}</span>`;
      } else if (card.type === 'tone') {
        stats = `<span>${esc(card.summary)}</span>`;
      } else {
        stats = `<span style="color:#2D5A27;">신뢰 +${card.credGain}</span> · <span>의심 -${card.suspicionOffset * 2}%</span> · <span>+$${card.fundsBonus}</span>`;
      }
      return `
        <div class="game-card ${isUsed ? 'used' : ''}" draggable="${!isUsed}" data-card-id="${card.id}" data-card-type="${card.type}">
          <div class="card-top">
            <div class="card-name">${esc(card.name)}</div>
            <span class="card-type-pill">${isUsed ? '배치됨' : (card.badge || card.type.toUpperCase())}</span>
          </div>
          <div class="card-flavor">${esc(card.flavor)}</div>
          <div class="card-stats-line">${stats}</div>
        </div>
      `;
    }).join('');

    return `
      <section class="card-tray">
        <div class="tray-tabs">
          ${tabs.map(t => `<button class="tray-tab ${state.activeTab === t.key ? 'active' : ''}" data-tab="${t.key}">${t.label}</button>`).join('')}
        </div>
        <div class="tray-help">
          ${
            state.targetSlot
              ? `🎯 <strong>슬롯 선택됨:</strong> 아래에서 원하는 카드를 클릭해 바로 배치하세요!`
              : `카드를 <strong>클릭</strong>하면 자동 배치되며, 슬롯을 먼저 클릭하거나 <strong>드래그 앤 드롭</strong>할 수도 있습니다.`
          }
        </div>
        <div class="cards-grid">${cardsHtml}</div>
      </section>
    `;
  }

  function renderMorningReportModal() {
    const r = state.morningReport;
    if (!r) return '';
    const isGameOverNext = state.day >= 7 || r.after.funds < 0 || r.after.credibility <= 0 || r.after.cityOrder <= 0;
    return `
      <div class="modal-backdrop">
        <div class="modal-paper">
          <div class="modal-header">
            <div>
              <div style="font-size:0.74rem;font-weight:900;color:#9E2A2B;letter-spacing:0.1em;">DAY ${r.day} MORNING REPORT · 다음 날 아침 결과</div>
              <div class="modal-title">${esc(r.headline)}</div>
            </div>
            <span class="pill-badge ${r.isCombo ? 'combo-hit' : ''}">${r.isCombo ? '★ 고유 콤보 발동' : (r.manifested ? '현실화 성공' : '부분 역풍')}</span>
          </div>

          <div class="illustration-frame" style="margin-bottom:12px;">
            ${NoirIllustrations.render(r.illustration)}
          </div>

          <div class="report-section">
            <div style="font-weight:900;margin-bottom:4px;">📰 어젯밤 인쇄된 현실</div>
            <div style="font-size:0.88rem;">${esc(r.mainNarrative)}</div>
            ${r.sideNarrative ? `<div style="font-size:0.82rem;margin-top:6px;color:#4A463E;">${esc(r.sideNarrative)}</div>` : ''}
          </div>

          <div class="report-section monkey-paw">
            <div style="font-weight:900;color:#9E2A2B;margin-bottom:4px;">🐒 원숭이 손의 대가 (부작용)</div>
            <div style="font-size:0.88rem;">${esc(r.monkeyPawText)}</div>
          </div>

          <div class="report-section ${r.crisisSolved ? 'crisis-ok' : 'monkey-paw'}">
            <div style="font-weight:900;margin-bottom:4px;">⚡ 도시 위기 판정: ${esc(r.crisisTitle)} — ${r.crisisSolved ? '해결 성공!' : '해결 실패'}</div>
            <div style="font-size:0.85rem;">${esc(r.crisisNote)}</div>
            <div style="font-size:0.79rem;margin-top:5px;color:#4A463E;">${esc(r.factNote)} (사옥·인쇄 유지비 -$${r.printCost} 정산)</div>
          </div>

          <div class="delta-grid">
            <div class="delta-card">
              <div style="font-size:0.75rem;font-weight:700;">자금 변동</div>
              <div class="delta-num ${r.deltas.funds >= 0 ? 'pos' : 'neg'}">${signed(r.deltas.funds, '$')}</div>
              <div style="font-size:0.74rem;color:#5A5347;">현재 $${r.after.funds.toLocaleString()}</div>
            </div>
            <div class="delta-card">
              <div style="font-size:0.75rem;font-weight:700;">신뢰도 변동</div>
              <div class="delta-num ${r.deltas.cred >= 0 ? 'pos' : 'neg'}">${signed(r.deltas.cred)}</div>
              <div style="font-size:0.74rem;color:#5A5347;">현재 ${r.after.credibility} / 100</div>
            </div>
            <div class="delta-card">
              <div style="font-size:0.75rem;font-weight:700;">도시 질서 변동</div>
              <div class="delta-num ${r.deltas.order >= 0 ? 'pos' : 'neg'}">${signed(r.deltas.order)}</div>
              <div style="font-size:0.74rem;color:#5A5347;">현재 ${r.after.cityOrder} / 100</div>
            </div>
          </div>

          <button class="btn-stamp" id="btn-next-day">
            <span>${isGameOverNext ? '최종 결산 확인하기 →' : `DAY ${state.day + 1} 취재 시작하기 →`}</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderArchiveModal() {
    if (!state.showArchive) return '';
    return `
      <div class="modal-backdrop">
        <div class="modal-paper">
          <div class="modal-header">
            <div class="modal-title">📚 과거 호 아카이브 (${state.archive.length}부) · 특종 발견 ${state.discoveredCombos.length}/${DATA.combos.length}</div>
            <button class="btn-noir" id="btn-close-archive">닫기 ×</button>
          </div>
          ${
            state.archive.length === 0
              ? `<div style="text-align:center;padding:30px;color:#5A5347;">아직 인쇄된 신문이 없습니다. 첫 호를 발행해 보세요!</div>`
              : `<div class="archive-grid">
                  ${state.archive.map(item => `
                    <article class="archive-item">
                      <div style="display:flex;justify-content:space-between;font-size:0.72rem;font-weight:900;border-bottom:1px solid #1A1917;padding-bottom:4px;margin-bottom:6px;">
                        <span>DAY ${item.day} 호 (${esc(item.toneName)})</span>
                        <span style="color:${item.crisisSolved ? '#2D5A27' : '#9E2A2B'}">${item.crisisSolved ? '위기 해결 ✓' : '위기 미해결'}</span>
                      </div>
                      <div style="font-weight:900;font-size:0.94rem;margin-bottom:5px;">${esc(item.headline)}</div>
                      <div style="font-size:0.75rem;color:#4A463E;margin-bottom:3px;">${esc(item.sideHeadline)}</div>
                      <div style="font-size:0.73rem;color:#5A5347;margin-bottom:7px;">단신: ${esc(item.factText)}</div>
                      <div style="font-size:0.74rem;background:rgba(158,42,43,0.08);padding:5px 7px;border-left:3px solid #9E2A2B;margin-bottom:7px;">${esc(item.monkeyPaw)}</div>
                      <div style="display:flex;gap:8px;font-size:0.74rem;font-weight:900;">
                        <span style="color:${item.deltas.funds >= 0 ? '#2D5A27' : '#9E2A2B'}">자금 ${signed(item.deltas.funds, '$')}</span>
                        <span style="color:${item.deltas.cred >= 0 ? '#2D5A27' : '#9E2A2B'}">신뢰 ${signed(item.deltas.cred)}</span>
                        <span style="color:${item.deltas.order >= 0 ? '#2D5A27' : '#9E2A2B'}">질서 ${signed(item.deltas.order)}</span>
                      </div>
                    </article>`).join('')}
                </div>`
          }
        </div>
      </div>
    `;
  }

  function renderManualModal() {
    if (!state.showManualModal) return '';
    const tabs = [
      { key: 'loop', label: '1. 하루 4단계' },
      { key: 'cards', label: '2. 슬롯 & 카드' },
      { key: 'resources', label: '3. 자원 & 엔딩' },
      { key: 'strategy', label: '4. 생존 전략' },
    ];
    return `
      <div class="modal-backdrop">
        <div class="modal-paper" style="max-width:880px;">
          <div class="modal-header">
            <div class="modal-title">📖 신임 편집장 상세 매뉴얼</div>
            <button class="btn-noir" id="btn-close-manual">닫기 ×</button>
          </div>
          <div class="intro-tabs">
            ${tabs.map(t => `<button class="intro-tab-btn ${state.introTab === t.key ? 'active' : ''}" data-intro-tab="${t.key}">${t.label}</button>`).join('')}
          </div>
          <div class="intro-panel" style="margin-bottom:0;">
            ${renderIntroTabContent(state.introTab)}
          </div>
        </div>
      </div>
    `;
  }

  function renderEndingModal() {
    const e = state.ending;
    if (!e) return '';
    return `
      <div class="modal-backdrop">
        <div class="modal-paper" style="text-align:center;">
          <div class="ending-rank">${esc(e.rank)}</div>
          <div style="font-size:1.8rem;font-weight:900;margin-bottom:12px;">${esc(e.title)}</div>
          <div class="illustration-frame" style="max-width:420px;margin:0 auto 14px;">
            ${NoirIllustrations.render(e.tone === 'best' ? 'bank' : (e.tone === 'dark' ? 'mafia' : 'press'))}
          </div>
          <p style="font-size:0.96rem;max-width:560px;margin:0 auto 18px;line-height:1.7;">${esc(e.summary)}</p>

          <div class="delta-grid">
            <div class="delta-card">
              <div style="font-size:0.75rem;font-weight:700;">최종 자금</div>
              <div class="delta-num ${state.funds >= 1500 ? 'pos' : ''}">$${state.funds.toLocaleString()}</div>
            </div>
            <div class="delta-card">
              <div style="font-size:0.75rem;font-weight:700;">최종 신뢰도</div>
              <div class="delta-num">${state.credibility} / 100</div>
            </div>
            <div class="delta-card">
              <div style="font-size:0.75rem;font-weight:700;">최종 도시 질서</div>
              <div class="delta-num">${state.cityOrder} / 100</div>
            </div>
          </div>

          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn-noir" id="btn-ending-archive" style="padding:10px 16px;">📚 발행한 신문 돌아보기</button>
            <button class="btn-stamp" id="btn-ending-restart" style="width:auto;padding:10px 26px;">↺ 새로운 7일 캠페인 시작</button>
          </div>
        </div>
      </div>
    `;
  }

  function bindEvents() {
    document.querySelectorAll('[data-intro-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playPaper();
        state.introTab = btn.dataset.introTab;
        render();
      });
    });

    document.getElementById('btn-start-game')?.addEventListener('click', startNewCampaign);
    document.getElementById('btn-manual')?.addEventListener('click', () => {
      SoundEngine.playPaper();
      state.showManualModal = true;
      render();
    });
    document.getElementById('btn-close-manual')?.addEventListener('click', () => {
      SoundEngine.playPaper();
      state.showManualModal = false;
      render();
    });
    document.getElementById('btn-archive')?.addEventListener('click', () => {
      SoundEngine.playPaper();
      state.showArchive = true;
      render();
    });
    document.getElementById('btn-close-archive')?.addEventListener('click', () => {
      SoundEngine.playPaper();
      state.showArchive = false;
      render();
    });
    document.getElementById('btn-mute')?.addEventListener('click', () => {
      SoundEngine.toggleMute();
      render();
    });
    document.getElementById('btn-reset')?.addEventListener('click', () => {
      SoundEngine.playPaper();
      state = createInitialState('intro');
      render();
    });
    document.getElementById('btn-print')?.addEventListener('click', triggerPrint);
    document.getElementById('btn-next-day')?.addEventListener('click', nextDayFromReport);
    document.getElementById('btn-ending-restart')?.addEventListener('click', startNewCampaign);
    document.getElementById('btn-ending-archive')?.addEventListener('click', () => {
      state.showArchive = true;
      render();
    });

    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playPaper();
        state.activeTab = btn.dataset.tab;
        render();
      });
    });

    document.querySelectorAll('[data-clear]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        clearSlot(btn.dataset.clear);
      });
    });

    function findCard(id, type) {
      const list = {
        subject: state.hand.subjects,
        event: state.hand.events,
        tone: state.hand.tones,
        fact: state.hand.facts,
      }[type] || [];
      return list.find(c => c.id === id);
    }

    document.querySelectorAll('.game-card').forEach(el => {
      const id = el.dataset.cardId;
      const type = el.dataset.cardType;
      const card = findCard(id, type);
      const used = el.classList.contains('used');

      el.addEventListener('click', () => {
        if (!used && card) autoPlace(card);
      });

      el.addEventListener('dragstart', e => {
        if (used || !card) { e.preventDefault(); return; }
        e.dataTransfer.setData('application/json', JSON.stringify({ id, type }));
      });
    });

    document.querySelectorAll('.drop-slot').forEach(slotEl => {
      const slotKey = slotEl.dataset.slot;
      const accept = slotEl.dataset.accept;

      slotEl.addEventListener('dragover', e => {
        e.preventDefault();
        slotEl.classList.add('drag-over');
      });
      slotEl.addEventListener('dragleave', () => slotEl.classList.remove('drag-over'));
      slotEl.addEventListener('drop', e => {
        e.preventDefault();
        slotEl.classList.remove('drag-over');
        try {
          const payload = JSON.parse(e.dataTransfer.getData('application/json'));
          if (payload.type === accept) {
            const card = findCard(payload.id, payload.type);
            if (card) placeCard(slotKey, card);
          }
        } catch (_) {}
      });

      slotEl.addEventListener('click', () => {
        state.targetSlot = state.targetSlot === slotKey ? null : slotKey;
        state.activeTab = accept;
        SoundEngine.playPaper();
        render();
      });
    });
  }

  function render() {
    if (state.screen === 'intro') {
      root.innerHTML = renderIntroScreen();
      bindEvents();
      return;
    }

    const preview = GameEngine.previewIssue(state, state.board, DATA);
    root.innerHTML = `
      <div class="app-shell ${state.isPrinting ? 'printing-shake' : ''}">
        ${renderHUD()}
        <main class="workspace-grid">
          ${renderBoard(preview)}
          <div class="right-panel">
            ${renderCrisisMemo(preview)}
            ${renderCardTray()}
          </div>
        </main>
      </div>
      ${state.isPrinting ? `<div class="stamp-overlay"><div class="stamp-seal">EXTRA! 윤전기 가동 중</div></div>` : ''}
      ${renderMorningReportModal()}
      ${renderEndingModal()}
      ${renderArchiveModal()}
      ${renderManualModal()}
    `;
    bindEvents();
  }

  render();
})();
