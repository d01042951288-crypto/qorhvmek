/**
 * 현실 조작 & 원숭이 손 판정 순수 엔진
 */
const GameEngine = (() => {
  const TAG_LABELS = {
    economy: '경제',
    crime: '범죄',
    public: '공공',
    politics: '정치',
    health: '보건',
    culture: '문화',
    absurd: '기이',
  };

  function getNightlyUpkeep(day, extra = 0) {
    return 100 + (day - 1) * 20 + extra;
  }

  function findCombo(subject, event, combos) {
    if (!subject || !event) return null;
    return combos.find(c => c.subjectId === subject.id && c.eventId === event.id) || null;
  }

  function makeHeadline(subject, event, tone, combo) {
    if (!subject || !event) return '';
    const prefix = tone ? `${tone.prefix} ` : '';
    if (combo) return `${prefix}${combo.title}`;
    return `${prefix}${subject.title}, '${event.verb}'!`;
  }

  function makeSideHeadline(subject, event, combo) {
    if (!subject || !event) return '';
    if (combo) return `[칼럼] ${combo.title}`;
    return `[칼럼] ${subject.name} 측, ${event.name} 파장 확산`;
  }

  function getActiveTags(board) {
    const tags = new Set();
    if (board.headlineSubject && board.headlineEvent) {
      board.headlineSubject.tags.forEach(t => tags.add(t));
      board.headlineEvent.tags.forEach(t => tags.add(t));
    }
    if (board.sideSubject && board.sideEvent) {
      board.sideSubject.tags.forEach(t => tags.add(t));
      board.sideEvent.tags.forEach(t => tags.add(t));
    }
    return Array.from(tags);
  }

  function checkCrisisSolved(board, crisis, combos) {
    if (!crisis) return false;
    const hCombo = findCombo(board.headlineSubject, board.headlineEvent, combos);
    if (hCombo && hCombo.autoResolveCrisis) return true;
    const tags = getActiveTags(board);
    return crisis.resolveTags.some(t => tags.includes(t));
  }

  function previewIssue(state, board, data) {
    const crisis = data.crises[state.day - 1];
    const hSub = board.headlineSubject;
    const hEvt = board.headlineEvent;
    const hTone = board.headlineTone;
    const sSub = board.sideSubject;
    const sEvt = board.sideEvent;
    const fact = board.factBrief;

    const headlineReady = Boolean(hSub && hEvt && hTone);
    const sideReady = Boolean(sSub && sEvt);
    const hCombo = findCombo(hSub, hEvt, data.combos);
    const sCombo = findCombo(sSub, sEvt, data.combos);

    const upkeep = getNightlyUpkeep(state.day, state.nextDayUpkeepExtra);
    const totalCost = upkeep + (hTone ? hTone.printCostExtra : 0);

    let estGain = 0;
    let estCred = 0;
    let estOrder = 0;
    let power = 0;
    let suspicion = 0;

    if (headlineReady) {
      const mult = 2.0 * hTone.effectMult;
      if (hCombo) {
        estGain += Math.round(hCombo.effects.funds * (hTone.effectMult >= 1 ? hTone.effectMult * 0.85 : 0.85)) + hTone.bonusFunds;
        estCred += Math.round(hCombo.effects.cred * (hCombo.effects.cred < 0 ? hTone.credPenaltyMult : 1));
        estOrder += hCombo.effects.order + hTone.orderDelta;
      } else {
        estGain += Math.round((hSub.baseFunds + hEvt.baseFunds) * 0.85 * hTone.effectMult) + hTone.bonusFunds;
        estCred += Math.round((hSub.baseCred + hEvt.baseCred) * 1.15 * hTone.credPenaltyMult);
        estOrder += Math.round((hSub.baseOrder + hEvt.baseOrder) * 0.9) + hTone.orderDelta;
      }
      power += Math.round(45 * mult);
      suspicion += Math.round((20 + (hSub.absurdity + hEvt.absurdity) * 9) * hTone.credPenaltyMult);
    }

    if (sideReady) {
      if (sCombo) {
        estGain += Math.round(sCombo.effects.funds * 0.45);
        estCred += Math.round(sCombo.effects.cred * 0.5);
        estOrder += Math.round(sCombo.effects.order * 0.45);
      } else {
        estGain += Math.round((sSub.baseFunds + sEvt.baseFunds) * 0.45);
        estCred += Math.round((sSub.baseCred + sEvt.baseCred) * 0.5);
        estOrder += Math.round((sSub.baseOrder + sEvt.baseOrder) * 0.45);
      }
      power += 25;
      suspicion += 10 + (sSub.absurdity + sEvt.absurdity) * 4;
    }

    if (fact) {
      estCred += fact.credGain;
      estGain += fact.fundsBonus;
      suspicion = Math.max(0, suspicion - fact.suspicionOffset * 2);
    }

    const crisisSolved = checkCrisisSolved(board, crisis, data.combos);
    if (crisis) {
      const mod = crisisSolved ? crisis.bonus : crisis.penalty;
      estGain += mod.funds;
      estCred += mod.cred;
      estOrder += mod.order;
    }

    const netFunds = estGain - totalCost;
    const successRate = Math.min(98, Math.max(25, Math.round(36 + state.credibility * 0.65 - Math.max(0, suspicion - 40) * 0.35)));

    let illustration = 'press';
    if (hCombo) illustration = hCombo.illustration;
    else if (hEvt) illustration = hEvt.illustration;
    else if (hSub) illustration = hSub.illustration;

    return {
      headlineReady,
      sideReady,
      headlineText: makeHeadline(hSub, hEvt, hTone, hCombo),
      sideText: makeSideHeadline(sSub, sEvt, sCombo),
      hCombo,
      sCombo,
      crisisSolved,
      totalCost,
      netFunds,
      estCred,
      estOrder,
      power: Math.min(100, power),
      suspicion: Math.min(100, Math.max(0, suspicion)),
      successRate,
      illustration,
      activeTags: getActiveTags(board),
    };
  }

  function resolveNight(state, board, data) {
    const preview = previewIssue(state, board, data);
    const crisis = data.crises[state.day - 1];
    const hSub = board.headlineSubject;
    const hEvt = board.headlineEvent;
    const hTone = board.headlineTone;
    const sSub = board.sideSubject;
    const sEvt = board.sideEvent;
    const fact = board.factBrief;

    const manifested = Math.random() * 100 <= preview.successRate;

    let fundsDelta = preview.netFunds;
    let credDelta = preview.estCred;
    let orderDelta = preview.estOrder;
    let nextDayUpkeepExtra = 0;

    let mainNarrative = '';
    let monkeyPawText = '';
    let sideNarrative = '';

    if (preview.hCombo) {
      mainNarrative = preview.hCombo.narrative;
      monkeyPawText = preview.hCombo.monkeyPaw;
      nextDayUpkeepExtra += preview.hCombo.nextDayUpkeepExtra || 0;
    } else {
      const mainTag = hEvt.tags[0] || hSub.tags[0] || 'public';
      mainNarrative = `새벽 5시 윤전기가 멈추자마자 도시의 현실이 활자대로 뒤틀렸습니다. ${hSub.title}이(가) 실제로 '${hEvt.name}' 사태의 한복판에 휘말렸고, 시민들은 소름 돋는 적중률에 경악하며 가판대로 몰려들었습니다.`;
      monkeyPawText = data.fallback.monkeyPawByTag[mainTag] || data.fallback.monkeyPawByTag.public;
    }

    if (hTone.id === 'tone_conspiracy' && Math.random() < 0.7) {
      monkeyPawText += ' ' + data.fallback.conspiracyTwist;
    }

    if (!manifested) {
      fundsDelta -= 70;
      credDelta -= 8;
      monkeyPawText = data.fallback.backfireText + ' ' + monkeyPawText;
    }

    if (sSub && sEvt) {
      sideNarrative = preview.sCombo
        ? `[사이드 칼럼 여파] ${preview.sCombo.narrative}`
        : `[사이드 칼럼 여파] '${sSub.name}'의 '${sEvt.name}' 소식이 보조 수익과 여론 파장을 만들어냈습니다.`;
    }

    const factNote = fact
      ? `[팩트 단신 방어] '${fact.name}' 기사가 진실의 닻 역할을 하여 신뢰도 +${fact.credGain} 방어 및 의심도를 대폭 완화했습니다.`
      : `[경고] 하단 팩트 단신을 비워두어 독자들의 의심을 완화하지 못했습니다.`;

    const newFunds = state.funds + fundsDelta;
    const newCred = Math.max(0, Math.min(100, state.credibility + credDelta));
    const newOrder = Math.max(0, Math.min(100, state.cityOrder + orderDelta));

    const archiveEntry = {
      day: state.day,
      headline: preview.headlineText,
      sideHeadline: preview.sideText || '사이드 칼럼 미게재',
      factText: fact ? fact.name : '팩트 단신 없음',
      toneName: hTone.name,
      illustration: preview.illustration,
      comboId: preview.hCombo ? preview.hCombo.id : null,
      crisisTitle: crisis.title,
      crisisSolved: preview.crisisSolved,
      manifested,
      deltas: {
        funds: fundsDelta,
        cred: newCred - state.credibility,
        order: newOrder - state.cityOrder,
      },
      monkeyPaw: monkeyPawText,
    };

    const report = {
      day: state.day,
      headline: preview.headlineText,
      illustration: preview.illustration,
      manifested,
      isCombo: Boolean(preview.hCombo),
      comboId: preview.hCombo ? preview.hCombo.id : null,
      mainNarrative,
      monkeyPawText,
      sideNarrative,
      factNote,
      crisisTitle: crisis.title,
      crisisSolved: preview.crisisSolved,
      crisisNote: preview.crisisSolved ? crisis.successText : crisis.failText,
      printCost: preview.totalCost,
      deltas: archiveEntry.deltas,
      after: { funds: newFunds, credibility: newCred, cityOrder: newOrder },
    };

    return { newFunds, newCred, newOrder, nextDayUpkeepExtra, archiveEntry, report };
  }

  function evaluateEnding(funds, credibility, cityOrder, dayCompleted) {
    if (funds < 0) {
      return {
        id: 'bankrupt',
        rank: 'BAD ENDING · 파산',
        title: '[파산] 압류된 편집국',
        summary: '사옥 유지비와 인쇄비를 감당하지 못해 법원 집달관이 윤전기에 빨간 딱지를 붙였습니다. 저주받은 기계는 고철로 팔려나가며 마지막 숨을 거뒀습니다.',
        tone: 'bad',
      };
    }
    if (credibility <= 0) {
      return {
        id: 'closed',
        rank: 'BAD ENDING · 신뢰 상실·폐간',
        title: '[신뢰 상실·폐간] 아무도 믿지 않는 활자',
        summary: '시민들의 신뢰가 바닥나자 윤전기의 마력이 완전히 소멸했습니다. 거짓말은 누군가 믿어줄 때에만 현실이 되는 법입니다.',
        tone: 'bad',
      };
    }
    if (cityOrder <= 0) {
      return {
        id: 'collapse',
        rank: 'BAD ENDING · 도시 붕괴',
        title: '[도시 붕괴] 잿더미 위의 윤전기',
        summary: '누적된 원숭이 손의 대가가 임계점을 넘었습니다. 무정부 상태에 빠진 군중이 사옥마저 불태우며 1926년의 밤이 영원히 닫혔습니다.',
        tone: 'bad',
      };
    }
    if (dayCompleted >= 7) {
      if (funds >= 1500 && credibility >= 60) {
        return {
          id: 'emperor',
          rank: 'TRUE ENDING · 완벽한 승리',
          title: '[진실의 제왕]',
          summary: '막대한 부와 흔들리지 않는 권위를 동시에 거머쥐었습니다. 이제 시장도, 마피아도, 연방 수사국도 당신이 내일 아침 무엇을 인쇄할지 숨죽여 기다립니다. 이 도시의 진실은 오직 당신의 잉크병 속에 있습니다.',
          tone: 'best',
        };
      }
      if (funds >= 1500 && cityOrder < 40) {
        return {
          id: 'chaos',
          rank: 'DARK ENDING · 혼돈의 승리',
          title: '[혼돈의 선동가]',
          summary: '도시는 불타고 질서는 무너졌지만 당신의 금고는 터질 듯이 가득 찼습니다. 혼돈을 팔아 억만장자가 된 당신은 창밖의 화염을 바라보며 고급 시가에 불을 붙입니다.',
          tone: 'dark',
        };
      }
      return {
        id: 'survivor',
        rank: 'NORMAL ENDING · 7일 생존',
        title: '[살아남은 편집장]',
        summary: '저주받은 윤전기의 폭주와 도시의 위기 사이에서 아슬아슬한 줄타기에 성공했습니다. 제왕이 되진 못했지만 내일 새벽에도 당신의 신문사는 잉크 냄새를 풍기며 돌아갈 것입니다.',
        tone: 'normal',
      };
    }
    return null;
  }

  return {
    TAG_LABELS,
    getNightlyUpkeep,
    previewIssue,
    resolveNight,
    evaluateEnding,
  };
})();
