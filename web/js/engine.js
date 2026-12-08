/* ==========================================================================
   Manager Soccer Cards — League Standings, Fixture & Match Simulation Engine
   ========================================================================== */

(function (global) {
  'use strict';

  const { CLUBS, SCORERS_POOL, DILEMMAS, HALFTIME_PROMISES, HALFTIME_GENERIC } = global.MSC_Data;

  const TOTAL_FINAL_ROUNDS = 6;
  const FIRST_ROUND_NUMBER = 17; // 17..22 (22-round season)
  const SAFETY_RANK_CUTOFF = 8;  // 1..8 safe, 9..12 relegated (Z-4)

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function buildFinalSchedule(clubIds, playerClubId) {
    // Circle method round-robin on shuffled clubs, taking 6 distinct rounds
    const ids = shuffle(clubIds);
    const n = ids.length; // 12
    const rounds = [];
    const rotating = ids.slice(1);
    const fixed = ids[0];

    for (let r = 0; r < TOTAL_FINAL_ROUNDS; r++) {
      const order = [fixed].concat(rotating);
      const fixtures = [];
      for (let i = 0; i < n / 2; i++) {
        let home = order[i];
        let away = order[n - 1 - i];
        // Alternate home/away cleanly
        if ((r + i) % 2 === 1) {
          const t = home;
          home = away;
          away = t;
        }
        fixtures.push({ home, away });
      }
      rounds.push(fixtures);
      // Rotate clockwise
      rotating.unshift(rotating.pop());
    }

    // Ensure player club has a balanced 3 Home / 3 Away mix if possible
    let homeCount = rounds.filter((rf) => rf.some((f) => f.home === playerClubId)).length;
    for (let r = 0; r < rounds.length && homeCount !== 3; r++) {
      const f = rounds[r].find((m) => m.home === playerClubId || m.away === playerClubId);
      if (!f) continue;
      if (homeCount < 3 && f.away === playerClubId) {
        f.away = f.home;
        f.home = playerClubId;
        homeCount++;
      } else if (homeCount > 3 && f.home === playerClubId) {
        f.home = f.away;
        f.away = playerClubId;
        homeCount--;
      }
    }

    return rounds;
  }

  function createNewSeason(playerClubId) {
    const clubsMap = {};
    const standings = CLUBS.map((c) => {
      const pts = c.start.v * 3 + c.start.e;
      const sg = c.start.gp - c.start.gc;
      const entry = {
        id: c.id,
        name: c.name,
        short: c.short,
        abbr: c.abbr,
        stadium: c.stadium,
        primary: c.primary,
        secondary: c.secondary,
        accent: c.accent,
        pattern: c.pattern,
        shape: c.shape,
        stars: c.stars,
        atk: c.atk,
        def: c.def,
        j: c.start.j,
        v: c.start.v,
        e: c.start.e,
        d: c.start.d,
        gp: c.start.gp,
        gc: c.start.gc,
        sg,
        pts,
        prevRank: 0,
        rank: 0
      };
      clubsMap[c.id] = entry;
      return entry;
    });

    sortStandings(standings);
    standings.forEach((c, idx) => {
      c.rank = idx + 1;
      c.prevRank = idx + 1;
    });

    const pClub = CLUBS.find((c) => c.id === playerClubId) || CLUBS.find((c) => c.id === 'atletico_vila_nova');

    return {
      playerClubId: pClub.id,
      roundIndex: 0, // 0..5
      budget: pClub.startBudget || 60, // in R$ mil (0..150)
      morale: pClub.startMorale || 52, // 0..100
      board: pClub.startBoard || 50,   // 0..100
      clubsMap,
      standings,
      schedule: buildFinalSchedule(CLUBS.map((c) => c.id), pClub.id),
      dilemmaDeck: shuffle(DILEMMAS).slice(0, TOTAL_FINAL_ROUNDS),
      activePromise: null, // { flag, label }
      carryOverMod: {
        atk: 0,
        def: 0,
        text: ''
      },
      weekHistory: [], // { roundNo, homeId, awayId, homeGoals, awayGoals, outcome, dilemmaTitle, promiseOutcome }
      promisesKept: 0,
      promisesBroken: 0,
      currentMatch: null,
      gameOverReason: null
    };
  }

  function sortStandings(standings) {
    standings.sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.v !== a.v) return b.v - a.v;
      if (b.sg !== a.sg) return b.sg - a.sg;
      if (b.gp !== a.gp) return b.gp - a.gp;
      return a.name.localeCompare(b.name, 'pt-BR');
    });
  }

  function getClubRank(state, clubId) {
    const idx = state.standings.findIndex((c) => c.id === clubId);
    return idx >= 0 ? idx + 1 : 12;
  }

  function getPlayerFixture(state) {
    const roundFixtures = state.schedule[state.roundIndex];
    return roundFixtures.find((f) => f.home === state.playerClubId || f.away === state.playerClubId);
  }

  function simulateHalfEvents(homeClub, awayClub, isPlayerHome, modifiers, minuteStart, minuteEnd) {
    // Expected goals per half around 0.65 - 0.95 modified by team rating, home advantage, morale & tactics
    const homeBase = (homeClub.atk - awayClub.def) * 0.018 + 0.68 + 0.14; // home advantage
    const awayBase = (awayClub.atk - homeClub.def) * 0.018 + 0.64;

    const pModAtk = (modifiers.atk || 0) * 0.12;
    const pModDef = (modifiers.def || 0) * 0.09;

    const lambdaHome = clamp(
      homeBase + (isPlayerHome ? pModAtk : -pModDef),
      0.18,
      2.35
    );
    const lambdaAway = clamp(
      awayBase + (!isPlayerHome ? pModAtk : -pModDef),
      0.18,
      2.35
    );

    const homeGoals = sampleGoals(lambdaHome);
    const awayGoals = sampleGoals(lambdaAway);

    const events = [];
    const usedMinutes = new Set();
    const pickMinute = () => {
      let m = minuteStart + Math.floor(Math.random() * (minuteEnd - minuteStart + 1));
      while (usedMinutes.has(m)) {
        m = minuteStart + Math.floor(Math.random() * (minuteEnd - minuteStart + 1));
      }
      usedMinutes.add(m);
      return m;
    };

    for (let i = 0; i < homeGoals; i++) {
      const scorer = SCORERS_POOL[Math.floor(Math.random() * SCORERS_POOL.length)];
      events.push({
        minute: pickMinute(),
        type: 'goal',
        side: 'home',
        text: `GOOOL! ${scorer} marca para o ${homeClub.short}!`
      });
    }
    for (let i = 0; i < awayGoals; i++) {
      const scorer = SCORERS_POOL[Math.floor(Math.random() * SCORERS_POOL.length)];
      events.push({
        minute: pickMinute(),
        type: 'goal',
        side: 'away',
        text: `GOOOL! ${scorer} balança a rede para o ${awayClub.short}!`
      });
    }

    // Add 1-2 atmospheric non-goal highlights (saves, yellow cards, woodwork)
    const flavorCount = 1 + Math.floor(Math.random() * 2);
    const flavorTemplates = [
      { type: 'save', text: `Grande defesa do goleiro! O ${homeClub.short} quase marca.` },
      { type: 'save', text: `Bola na trave! Quase gol do ${awayClub.short}!` },
      { type: 'card', text: `Cartão amarelo por falta tática no meio-campo.` },
      { type: 'chance', text: `Pressão forte na área, a zaga afasta o perigo.` }
    ];
    for (let k = 0; k < flavorCount; k++) {
      const tpl = flavorTemplates[Math.floor(Math.random() * flavorTemplates.length)];
      events.push({
        minute: pickMinute(),
        type: tpl.type,
        side: null,
        text: tpl.text
      });
    }

    events.sort((a, b) => a.minute - b.minute);
    return { homeGoals, awayGoals, events };
  }

  function sampleGoals(lambda) {
    // Poisson sampling
    const L = Math.exp(-lambda);
    let k = 0;
    let p = 1;
    do {
      k++;
      p *= Math.random();
    } while (p > L && k < 5);
    return k - 1;
  }

  function buildFirstHalf(state, dilemmaChoice) {
    const fixture = getPlayerFixture(state);
    const homeClub = state.clubsMap[fixture.home];
    const awayClub = state.clubsMap[fixture.away];
    const isPlayerHome = fixture.home === state.playerClubId;

    // Morale contributes softly to pitch performance
    const moraleBonus = Math.round((state.morale - 50) / 16);
    const mod1 = {
      atk: (dilemmaChoice.matchMod.atk1 || 0) + (state.carryOverMod.atk || 0) + moraleBonus,
      def: (dilemmaChoice.matchMod.def1 || 0) + (state.carryOverMod.def || 0) + (moraleBonus > 0 ? 1 : 0)
    };

    const half1 = simulateHalfEvents(homeClub, awayClub, isPlayerHome, mod1, 3, 44);

    state.currentMatch = {
      fixture,
      homeClub,
      awayClub,
      isPlayerHome,
      dilemmaChoice,
      homeScore: 0,
      awayScore: 0,
      half1,
      half2: null,
      halftimeCard: null,
      halftimeChoice: null
    };

    return state.currentMatch;
  }

  function getHalftimeDecision(state) {
    const m = state.currentMatch;
    const playerGoals = m.isPlayerHome ? m.half1.homeGoals : m.half1.awayGoals;
    const oppGoals = m.isPlayerHome ? m.half1.awayGoals : m.half1.homeGoals;
    const matchState = playerGoals > oppGoals ? 'ahead' : (playerGoals < oppGoals ? 'behind' : 'tied');

    // Check if an active promise matches a dedicated halftime card
    if (state.activePromise && HALFTIME_PROMISES[state.activePromise.flag]) {
      const tpl = HALFTIME_PROMISES[state.activePromise.flag];
      return {
        isPromise: true,
        promiseLabel: state.activePromise.label,
        portrait: tpl.portrait,
        title: tpl.title,
        desc: tpl.descByState[matchState],
        optionA: tpl.optionA,
        optionB: tpl.optionB
      };
    }

    const pool = HALFTIME_GENERIC[matchState];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    let desc = picked.desc;
    if (state.activePromise) {
      desc = `(${state.activePromise.label}) ${desc}`;
    }

    return {
      isPromise: Boolean(state.activePromise),
      promiseLabel: state.activePromise ? state.activePromise.label : '',
      portrait: picked.portrait,
      title: picked.title,
      desc,
      optionA: picked.optionA,
      optionB: picked.optionB
    };
  }

  function buildSecondHalf(state, htChoice) {
    const m = state.currentMatch;
    m.halftimeChoice = htChoice;

    const moraleBonus = Math.round((state.morale - 50) / 18);
    const mod2 = {
      atk: (htChoice.atk2 || 0) + (state.carryOverMod.atk || 0) + moraleBonus,
      def: (htChoice.def2 || 0) + (state.carryOverMod.def || 0)
    };

    m.half2 = simulateHalfEvents(m.homeClub, m.awayClub, m.isPlayerHome, mod2, 47, 90);
    return m.half2;
  }

  function finalizeRound(state) {
    const m = state.currentMatch;
    const totalHome = m.half1.homeGoals + m.half2.homeGoals;
    const totalAway = m.half1.awayGoals + m.half2.awayGoals;

    // Save previous ranks before updating table
    state.standings.forEach((c, idx) => {
      c.prevRank = idx + 1;
    });

    // Apply player's match result
    applyMatchToClubs(m.homeClub, m.awayClub, totalHome, totalAway);

    // Simulate all rival fixtures in this round
    const rivalResults = [];
    const roundFixtures = state.schedule[state.roundIndex];
    roundFixtures.forEach((f) => {
      if (f.home === state.playerClubId || f.away === state.playerClubId) return;
      const h = state.clubsMap[f.home];
      const a = state.clubsMap[f.away];
      const hLambda = clamp((h.atk - a.def) * 0.032 + 1.32, 0.45, 2.8);
      const aLambda = clamp((a.atk - h.def) * 0.032 + 1.05, 0.35, 2.5);
      const hg = sampleGoals(hLambda);
      const ag = sampleGoals(aLambda);
      applyMatchToClubs(h, a, hg, ag);
      rivalResults.push({
        homeShort: h.short,
        awayShort: a.short,
        hg,
        ag
      });
    });

    sortStandings(state.standings);
    state.standings.forEach((c, idx) => {
      c.rank = idx + 1;
    });

    const pGoals = m.isPlayerHome ? totalHome : totalAway;
    const oGoals = m.isPlayerHome ? totalAway : totalHome;
    const outcome = pGoals > oGoals ? 'win' : (pGoals === oGoals ? 'draw' : 'loss');

    // Update morale / board / budget slightly from match outcome
    let moraleDelta = outcome === 'win' ? 6 : (outcome === 'draw' ? 1 : -6);
    let boardDelta = outcome === 'win' ? 7 : (outcome === 'draw' ? 1 : -7);

    // Ticket revenue for home match
    let budgetDelta = m.isPlayerHome ? 8 : 0;

    // Apply halftime carry-over consequence for next week
    const co = m.halftimeChoice.carryOver || {
      text: 'Semana normal de treinos para a próxima rodada.',
      nextAtk: 0,
      nextDef: 0,
      nextMorale: 0,
      nextBoard: 0
    };

    if (m.halftimeChoice.promiseResolution === 'kept') {
      state.promisesKept += 1;
    } else if (m.halftimeChoice.promiseResolution === 'broken') {
      state.promisesBroken += 1;
    }

    moraleDelta += co.nextMorale || 0;
    boardDelta += co.nextBoard || 0;

    state.budget = clamp(state.budget + budgetDelta, 0, 150);
    state.morale = clamp(state.morale + moraleDelta, 0, 100);
    state.board = clamp(state.board + boardDelta, 0, 100);

    state.carryOverMod = {
      atk: co.nextAtk || 0,
      def: co.nextDef || 0,
      text: co.text
    };

    // Clear round promise after resolution
    state.activePromise = null;

    const pClub = state.clubsMap[state.playerClubId];
    const rankChange = pClub.prevRank - pClub.rank; // positive means climbed up

    state.weekHistory.push({
      roundNo: FIRST_ROUND_NUMBER + state.roundIndex,
      homeShort: m.homeClub.short,
      awayShort: m.awayClub.short,
      homeGoals: totalHome,
      awayGoals: totalAway,
      isPlayerHome: m.isPlayerHome,
      outcome,
      rankAfter: pClub.rank,
      consequenceText: co.text
    });

    // Check immediate firing / collapse before season ends
    if (state.board <= 0) {
      state.gameOverReason = 'A diretoria perdeu toda a confiança e anunciou sua demissão antes do fim do campeonato.';
    } else if (state.morale <= 0) {
      state.gameOverReason = 'O vestiário entrou em colapso total e o elenco pediu sua saída imediata.';
    }

    return {
      totalHome,
      totalAway,
      outcome,
      pClub,
      rankChange,
      consequenceText: co.text,
      rivalResults,
      deltas: {
        budget: budgetDelta,
        morale: moraleDelta,
        board: boardDelta
      }
    };
  }

  function applyMatchToClubs(home, away, hg, ag) {
    home.j += 1;
    away.j += 1;
    home.gp += hg;
    home.gc += ag;
    away.gp += ag;
    away.gc += hg;
    home.sg = home.gp - home.gc;
    away.sg = away.gp - away.gc;

    if (hg > ag) {
      home.v += 1;
      home.pts += 3;
      away.d += 1;
    } else if (ag > hg) {
      away.v += 1;
      away.pts += 3;
      home.d += 1;
    } else {
      home.e += 1;
      away.e += 1;
      home.pts += 1;
      away.pts += 1;
    }
  }

  function calculateFinalScore(state) {
    const pClub = state.clubsMap[state.playerClubId];
    const wins = state.weekHistory.filter((w) => w.outcome === 'win').length;
    const draws = state.weekHistory.filter((w) => w.outcome === 'draw').length;
    const survived = pClub.rank <= SAFETY_RANK_CUTOFF && !state.gameOverReason;

    let score = 0;
    score += wins * 250 + draws * 90;
    score += Math.max(0, 13 - pClub.rank) * 120;
    score += Math.max(-10, pClub.sg) * 25;
    score += state.morale * 5 + state.board * 5 + state.budget * 4;
    score += state.promisesKept * 140 - state.promisesBroken * 70;
    if (survived) score += 1000;

    score = Math.max(0, Math.round(score));

    let rankTitle = 'Técnico Bombeiro';
    if (!survived) {
      rankTitle = 'Missão Interrompida';
    } else if (score >= 3400) {
      rankTitle = 'Lenda da Reta Final';
    } else if (score >= 2800) {
      rankTitle = 'Estrategista do Álbum';
    } else if (score >= 2200) {
      rankTitle = 'Salvador da Pátria';
    }

    return { score, survived, rankTitle, wins, draws };
  }

  global.MSC_Engine = {
    TOTAL_FINAL_ROUNDS,
    FIRST_ROUND_NUMBER,
    SAFETY_RANK_CUTOFF,
    clamp,
    createNewSeason,
    getClubRank,
    getPlayerFixture,
    buildFirstHalf,
    getHalftimeDecision,
    buildSecondHalf,
    finalizeRound,
    calculateFinalScore
  };
})(window);

