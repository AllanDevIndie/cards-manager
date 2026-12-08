/* ==========================================================================
   Manager Soccer Cards — Main UI Controller & Input Loop
   ========================================================================== */

(function (global) {
  'use strict';

  const { CLUBS } = global.MSC_Data;
  const Art = global.MSC_Art;
  const Audio = global.MSC_Audio;
  const Engine = global.MSC_Engine;

  const playableClubs = CLUBS.filter((c) => c.playable);

  const ui = {
    selectedClubId: 'atletico_vila_nova',
    activeScreen: 'title', // title | game | gameover | recap
    phase: 'DILEMMA',      // DILEMMA | FIRST_HALF | HALFTIME | SECOND_HALF | FULLTIME
    paused: false,
    speedMultiplier: 1,    // 1 | 2
    state: null,
    currentDilemma: null,
    currentHalftime: null,
    simTimer: null,
    simContext: null
  };

  const $ = (id) => document.getElementById(id);

  function init() {
    renderTitleScreen();
    bindEvents();
    syncSoundControlsUI();
    updateSoundIcon();
  }

  /* ==================== SCREEN NAVIGATION ==================== */

  function showScreen(screenName) {
    ui.activeScreen = screenName;
    ['title', 'game', 'gameover', 'recap'].forEach((name) => {
      const el = $(`screen-${name}`);
      if (el) el.classList.toggle('active', name === screenName);
    });
    if (screenName !== 'game') {
      Audio.stopCrowd();
      clearSimTimer();
    }
  }

  function renderTitleScreen() {
    const heroCrest = $('title-hero-crest');
    const featured = CLUBS.find((c) => c.id === ui.selectedClubId) || playableClubs[0];
    heroCrest.innerHTML = Art.renderCrestSVG(featured);

    const grid = $('club-selector-grid');
    grid.innerHTML = '';

    playableClubs.forEach((club) => {
      const pts = club.start.v * 3 + club.start.e;
      const sg = club.start.gp - club.start.gc;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `club-option${club.id === ui.selectedClubId ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', club.id === ui.selectedClubId ? 'true' : 'false');
      btn.innerHTML = `
        <div class="club-option-crest">${Art.renderCrestSVG(club)}</div>
        <span class="club-option-name">${club.name}</span>
        <span class="club-option-meta">${pts} pts • SG ${sg >= 0 ? '+' + sg : sg}</span>
        <span class="club-option-desc">${club.pitchDesc}</span>
      `;
      btn.addEventListener('click', () => {
        Audio.ensureContext();
        Audio.playCardFlip();
        ui.selectedClubId = club.id;
        renderTitleScreen();
      });
      grid.appendChild(btn);
    });
  }

  function startNewGame() {
    Audio.ensureContext();
    Audio.playStamp();
    ui.state = Engine.createNewSeason(ui.selectedClubId);
    ui.paused = false;
    $('modal-pause').classList.add('hidden');
    $('modal-howto').classList.add('hidden');
    $('standings-page').classList.remove('mobile-open');

    showScreen('game');
    renderHUD();
    renderStandings();
    renderScheduleStrip();
    startWeekDilemma();
  }

  /* ==================== HUD & STANDINGS ==================== */

  function renderHUD(deltas = null) {
    const s = ui.state;
    const pClub = s.clubsMap[s.playerClubId];
    const rank = Engine.getClubRank(s, pClub.id);
    const remaining = Engine.TOTAL_FINAL_ROUNDS - s.roundIndex;
    const roundNo = Engine.FIRST_ROUND_NUMBER + s.roundIndex;

    $('hud-crest').innerHTML = Art.renderCrestSVG(pClub);
    $('hud-club-name').textContent = pClub.name;

    const badge = $('hud-pos-badge');
    const inZ4 = rank > Engine.SAFETY_RANK_CUTOFF;
    badge.textContent = `${rank}º • ${inZ4 ? 'Z-4' : 'Fora do Z-4'}`;
    badge.className = `pos-badge ${inZ4 ? 'z4' : 'safe'}`;

    $('hud-round-info').textContent = `Rodada ${roundNo} de 22 • Faltam ${remaining}`;

    updateMeter('budget', s.budget, 150, `R$ ${s.budget} mil`, deltas ? deltas.budget : 0);
    updateMeter('morale', s.morale, 100, `${s.morale}%`, deltas ? deltas.morale : 0);
    updateMeter('board', s.board, 100, `${s.board}%`, deltas ? deltas.board : 0);
  }

  function updateMeter(key, value, max, labelText, delta) {
    const pct = Engine.clamp((value / max) * 100, 0, 100);
    $(`val-${key}`).textContent = labelText;
    const bar = $(`bar-${key}`);
    bar.style.width = `${pct}%`;
    bar.classList.remove('warn', 'danger');
    if (pct < 25) bar.classList.add('danger');
    else if (pct < 45) bar.classList.add('warn');

    const deltaEl = $(`delta-${key}`);
    if (delta && delta !== 0) {
      deltaEl.textContent = `${delta > 0 ? '+' : ''}${delta}${key === 'budget' ? 'k' : ''}`;
      deltaEl.className = `meter-delta show ${delta > 0 ? 'pos' : 'neg'}`;
      setTimeout(() => {
        deltaEl.classList.remove('show');
      }, 1700);
    }
  }

  function renderStandings() {
    const s = ui.state;
    const nextFixture = Engine.getPlayerFixture(s);
    const nextOppId = nextFixture
      ? (nextFixture.home === s.playerClubId ? nextFixture.away : nextFixture.home)
      : null;

    const tbody = $('standings-tbody');
    tbody.innerHTML = '';

    s.standings.forEach((club, idx) => {
      const pos = idx + 1;
      const isPlayer = club.id === s.playerClubId;
      const inZ4 = pos > Engine.SAFETY_RANK_CUTOFF;
      const isSafetyLine = pos === Engine.SAFETY_RANK_CUTOFF;
      const delta = club.prevRank - pos;

      let deltaHtml = '';
      if (delta > 0) deltaHtml = `<span class="rank-delta up" title="Subiu ${delta}">▲${delta}</span>`;
      else if (delta < 0) deltaHtml = `<span class="rank-delta down" title="Caiu ${Math.abs(delta)}">▼${Math.abs(delta)}</span>`;

      const sgText = club.sg > 0 ? `+${club.sg}` : `${club.sg}`;
      const tr = document.createElement('tr');
      if (isPlayer) tr.classList.add('is-player');
      if (inZ4) tr.classList.add('in-z4');
      if (isSafetyLine) tr.classList.add('safety-line-row');

      tr.innerHTML = `
        <td>${pos}º${deltaHtml}</td>
        <td>
          <div class="club-cell">
            <span class="table-crest">${Art.renderCrestSVG(club)}</span>
            <span>${club.short}</span>
            ${club.id === nextOppId ? '<span class="next-opp-tag">Rival</span>' : ''}
          </div>
        </td>
        <td>${club.j}</td>
        <td>${club.v}</td>
        <td>${club.e}</td>
        <td>${club.d}</td>
        <td>${sgText}</td>
        <td><strong>${club.pts}</strong></td>
      `;
      tbody.appendChild(tr);
    });
  }

  function renderScheduleStrip() {
    const s = ui.state;
    const strip = $('schedule-strip');
    strip.innerHTML = '';

    for (let i = 0; i < Engine.TOTAL_FINAL_ROUNDS; i++) {
      const roundNo = Engine.FIRST_ROUND_NUMBER + i;
      const fixture = s.schedule[i].find((f) => f.home === s.playerClubId || f.away === s.playerClubId);
      const isHome = fixture.home === s.playerClubId;
      const opp = s.clubsMap[isHome ? fixture.away : fixture.home];
      const hist = s.weekHistory[i];

      const chip = document.createElement('div');
      chip.className = 'sched-chip';
      if (i === s.roundIndex && !hist) chip.classList.add('current');
      if (hist) chip.classList.add(hist.outcome);

      const scoreStr = hist
        ? `${hist.homeGoals}×${hist.awayGoals}`
        : `${isHome ? 'C' : 'F'}`;

      chip.innerHTML = `
        <div><strong>R${roundNo}</strong></div>
        <div>${opp.abbr} (${scoreStr})</div>
      `;
      strip.appendChild(chip);
    }
  }

  function renderMatchupHeader() {
    const s = ui.state;
    const fixture = Engine.getPlayerFixture(s);
    const home = s.clubsMap[fixture.home];
    const away = s.clubsMap[fixture.away];
    const roundNo = Engine.FIRST_ROUND_NUMBER + s.roundIndex;

    $('matchup-home-crest').innerHTML = Art.renderCrestSVG(home);
    $('matchup-home-name').textContent = home.short;
    $('matchup-home-rank').textContent = `${Engine.getClubRank(s, home.id)}º`;

    $('matchup-away-crest').innerHTML = Art.renderCrestSVG(away);
    $('matchup-away-name').textContent = away.short;
    $('matchup-away-rank').textContent = `${Engine.getClubRank(s, away.id)}º`;

    $('matchup-round-pill').textContent = `RODADA ${roundNo}`;
  }

  /* ==================== WEEKLY LOOP PHASES ==================== */

  function setStage(stageName) {
    $('stage-dilemma').classList.toggle('active', stageName === 'dilemma');
    $('stage-match').classList.toggle('active', stageName === 'match');
  }

  function startWeekDilemma() {
    const s = ui.state;
    ui.phase = 'DILEMMA';
    setStage('dilemma');
    renderMatchupHeader();
    renderScheduleStrip();

    // Show carry-over banner if active from previous round
    const banner = $('carryover-banner');
    if (s.carryOverMod && s.carryOverMod.text) {
      $('carryover-text').textContent = s.carryOverMod.text;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }

    const dilemma = s.dilemmaDeck[s.roundIndex];
    ui.currentDilemma = dilemma;

    const pClub = s.clubsMap[s.playerClubId];
    $('dilemma-sticker-no').textContent = dilemma.stickerNo;
    $('dilemma-category').textContent = dilemma.category;
    $('dilemma-portrait').innerHTML = Art.renderPortraitSVG(dilemma.portrait, pClub);
    $('dilemma-title').textContent = dilemma.title;
    $('dilemma-desc').textContent = dilemma.desc;

    $('dilemma-a-label').textContent = dilemma.optionA.label;
    $('dilemma-a-hint').textContent = dilemma.optionA.hint;
    $('dilemma-b-label').textContent = dilemma.optionB.label;
    $('dilemma-b-hint').textContent = dilemma.optionB.hint;

    Audio.playCardFlip();
  }

  function chooseDilemmaOption(optKey) {
    if (ui.activeScreen !== 'game' || ui.phase !== 'DILEMMA' || ui.paused) return;
    Audio.ensureContext();
    Audio.playStamp();

    const s = ui.state;
    const choice = optKey === 'A' ? ui.currentDilemma.optionA : ui.currentDilemma.optionB;
    const eff = choice.effects;

    let boardPenalty = 0;
    if (s.budget + eff.budget < 0) {
      boardPenalty = -5; // Overspending hurts board confidence
    }

    s.budget = Engine.clamp(s.budget + eff.budget, 0, 150);
    s.morale = Engine.clamp(s.morale + eff.morale, 0, 100);
    s.board = Engine.clamp(s.board + eff.board + boardPenalty, 0, 100);

    if (choice.promiseFlag) {
      s.activePromise = { flag: choice.promiseFlag, label: choice.promiseLabel };
    } else {
      s.activePromise = null;
    }

    renderHUD({
      budget: eff.budget,
      morale: eff.morale,
      board: eff.board + boardPenalty
    });

    startFirstHalf(choice);
  }

  function startFirstHalf(dilemmaChoice) {
    ui.phase = 'FIRST_HALF';
    setStage('match');
    $('halftime-decision-box').classList.add('hidden');
    $('fulltime-summary-box').classList.add('hidden');

    const match = Engine.buildFirstHalf(ui.state, dilemmaChoice);
    $('sb-stadium').textContent = `${match.homeClub.stadium.toUpperCase()} • AO VIVO`;
    $('sb-home-crest').innerHTML = Art.renderCrestSVG(match.homeClub);
    $('sb-away-crest').innerHTML = Art.renderCrestSVG(match.awayClub);
    $('sb-home-name').textContent = match.homeClub.short;
    $('sb-away-name').textContent = match.awayClub.short;
    $('sb-home-score').textContent = '0';
    $('sb-away-score').textContent = '0';
    $('sb-phase-lamp').textContent = '1º TEMPO';
    $('sb-clock').textContent = "00'";

    const log = $('sb-events-log');
    log.innerHTML = '';
    appendTickerEvent(0, 'info', dilemmaChoice.consequence);
    appendTickerEvent(1, 'info', 'Apita o árbitro! Começa o 1º tempo!');

    Audio.startCrowd();
    Audio.playWhistle('kickoff');

    runClockSimulation(1, 45, match.half1.events, () => {
      Audio.playWhistle('halftime');
      enterHalftime();
    });
  }

  function enterHalftime() {
    ui.phase = 'HALFTIME';
    $('sb-phase-lamp').textContent = 'INTERVALO';
    $('sb-clock').textContent = "45'";
    appendTickerEvent(45, 'info', 'Fim do 1º tempo. Hora de decidir no vestiário.');

    const ht = Engine.getHalftimeDecision(ui.state);
    ui.currentHalftime = ht;

    const pClub = ui.state.clubsMap[ui.state.playerClubId];
    $('ht-portrait').innerHTML = Art.renderPortraitSVG(ht.portrait, pClub);
    $('ht-title').textContent = ht.title;
    $('ht-desc').textContent = ht.desc;

    const badge = $('ht-promise-badge');
    if (ht.isPromise && ht.promiseLabel) {
      badge.textContent = `PROMESSA: ${ht.promiseLabel.toUpperCase()}`;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }

    $('ht-a-label').textContent = ht.optionA.label;
    $('ht-a-hint').textContent = ht.optionA.hint;
    $('ht-b-label').textContent = ht.optionB.label;
    $('ht-b-hint').textContent = ht.optionB.hint;

    $('halftime-decision-box').classList.remove('hidden');
    Audio.playCardFlip();
  }

  function chooseHalftimeOption(optKey) {
    if (ui.activeScreen !== 'game' || ui.phase !== 'HALFTIME' || ui.paused) return;
    Audio.ensureContext();
    Audio.playStamp();

    const htChoice = optKey === 'A' ? ui.currentHalftime.optionA : ui.currentHalftime.optionB;
    $('halftime-decision-box').classList.add('hidden');

    ui.phase = 'SECOND_HALF';
    $('sb-phase-lamp').textContent = '2º TEMPO';
    appendTickerEvent(46, 'info', `Tática no intervalo: ${htChoice.label}.`);

    const half2 = Engine.buildSecondHalf(ui.state, htChoice);
    Audio.playWhistle('kickoff');

    runClockSimulation(46, 90, half2.events, () => {
      Audio.playWhistle('fulltime');
      enterFulltime();
    });
  }

  function runClockSimulation(startMin, endMin, events, onComplete) {
    clearSimTimer();
    let minute = startMin;
    let nextEventIdx = 0;

    ui.simContext = {
      step: () => {
        if (ui.paused) return;

        $('sb-clock').textContent = `${String(minute).padStart(2, '0')}'`;

        while (nextEventIdx < events.length && events[nextEventIdx].minute <= minute) {
          const ev = events[nextEventIdx];
          nextEventIdx += 1;
          appendTickerEvent(ev.minute, ev.type, ev.text);

          if (ev.type === 'goal') {
            const match = ui.state.currentMatch;
            if (ev.side === 'home') {
              match.homeScore += 1;
              $('sb-home-score').textContent = String(match.homeScore);
              pulseScoreDigit('sb-home-score');
            } else {
              match.awayScore += 1;
              $('sb-away-score').textContent = String(match.awayScore);
              pulseScoreDigit('sb-away-score');
            }
            const isPlayerGoal =
              (ev.side === 'home' && match.isPlayerHome) ||
              (ev.side === 'away' && !match.isPlayerHome);
            Audio.pulseCrowd(isPlayerGoal ? 1.4 : 0.7);
            Audio.playGoalChime(isPlayerGoal);
          } else if (ev.type === 'save' || ev.type === 'chance') {
            Audio.pulseCrowd(0.4);
          }
        }

        if (minute >= endMin) {
          clearSimTimer();
          onComplete();
          return;
        }
        minute += 1;
      }
    };

    const tickMs = ui.speedMultiplier === 2 ? 48 : 105;
    ui.simTimer = setInterval(() => {
      if (ui.simContext) ui.simContext.step();
    }, tickMs);
  }

  function clearSimTimer() {
    if (ui.simTimer) {
      clearInterval(ui.simTimer);
      ui.simTimer = null;
    }
    ui.simContext = null;
  }

  function pulseScoreDigit(elId) {
    const el = $(elId);
    el.classList.remove('goal-flash');
    void el.offsetWidth;
    el.classList.add('goal-flash');
  }

  function appendTickerEvent(min, type, text) {
    const log = $('sb-events-log');
    const row = document.createElement('div');
    row.className = `ticker-item ${type}`;
    row.innerHTML = `<span class="ticker-min">${min}'</span><span>${text}</span>`;
    log.appendChild(row);
    const ticker = $('sb-ticker');
    ticker.scrollTop = ticker.scrollHeight;
  }

  function enterFulltime() {
    ui.phase = 'FULLTIME';
    $('sb-phase-lamp').textContent = 'FIM DE JOGO';
    $('sb-clock').textContent = "90'";
    Audio.stopCrowd();

    const res = Engine.finalizeRound(ui.state);
    renderHUD(res.deltas);
    renderStandings();
    renderScheduleStrip();

    const badge = $('ft-result-badge');
    if (res.outcome === 'win') {
      badge.textContent = 'VITÓRIA! • +3 PTS';
      badge.className = 'ft-badge win';
      appendTickerEvent(90, 'goal', 'Apito final! Vitória fundamental na luta contra o Z-4!');
    } else if (res.outcome === 'draw') {
      badge.textContent = 'EMPATE • +1 PT';
      badge.className = 'ft-badge draw';
      appendTickerEvent(90, 'info', 'Apito final! Um ponto somado na tabela.');
    } else {
      badge.textContent = 'DERROTA • 0 PTS';
      badge.className = 'ft-badge loss';
      appendTickerEvent(90, 'info', 'Apito final! Tropeço duro na reta decisiva.');
    }

    let moveText = `Permaneceu em ${res.pClub.rank}º lugar`;
    if (res.rankChange > 0) moveText = `Subiu ${res.rankChange} pos. -> ${res.pClub.rank}º lugar`;
    else if (res.rankChange < 0) moveText = `Caiu ${Math.abs(res.rankChange)} pos. -> ${res.pClub.rank}º lugar`;
    $('ft-standings-move').textContent = `${moveText} (${res.pClub.pts} pts • SG ${res.pClub.sg >= 0 ? '+' + res.pClub.sg : res.pClub.sg})`;

    $('ft-consequence-text').textContent = res.consequenceText;

    const rivalGrid = $('rival-results-grid');
    rivalGrid.innerHTML = '';
    res.rivalResults.forEach((rm) => {
      const div = document.createElement('div');
      div.className = 'rival-match-chip';
      div.innerHTML = `<span>${rm.homeShort}</span><strong>${rm.hg} × ${rm.ag}</strong><span>${rm.awayShort}</span>`;
      rivalGrid.appendChild(div);
    });

    const isLastRound = ui.state.roundIndex >= Engine.TOTAL_FINAL_ROUNDS - 1;
    if (ui.state.gameOverReason) {
      $('btn-next-week-label').textContent = 'Ver Decisão da Diretoria';
    } else if (isLastRound) {
      $('btn-next-week-label').textContent = 'Ver Desfecho da Temporada';
    } else {
      $('btn-next-week-label').textContent = 'Avançar para a Próxima Rodada';
    }

    $('fulltime-summary-box').classList.remove('hidden');
  }

  function advanceAfterFulltime() {
    if (ui.activeScreen !== 'game' || ui.phase !== 'FULLTIME' || ui.paused) return;
    Audio.playCardFlip();

    const s = ui.state;
    if (s.gameOverReason) {
      showGameOverScreen(s.gameOverReason, false);
      return;
    }

    if (s.roundIndex >= Engine.TOTAL_FINAL_ROUNDS - 1) {
      const pClub = s.clubsMap[s.playerClubId];
      if (pClub.rank <= Engine.SAFETY_RANK_CUTOFF) {
        showSeasonRecapScreen();
      } else {
        showGameOverScreen(
          `Apesar da luta até a última rodada, o ${pClub.name} terminou em ${pClub.rank}º lugar (Z-4) e foi rebaixado.`,
          true
        );
      }
      return;
    }

    s.roundIndex += 1;
    renderHUD();
    renderStandings();
    startWeekDilemma();
  }

  /* ==================== END SCREENS ==================== */

  function showGameOverScreen(reason, isRelegated) {
    const s = ui.state;
    const pClub = s.clubsMap[s.playerClubId];
    const summary = Engine.calculateFinalScore(s);

    $('go-crest').innerHTML = Art.renderCrestSVG(pClub);
    $('go-badge').textContent = isRelegated ? 'REBAIXADO (Z-4)' : 'DEMITIDO';
    $('go-title').textContent = isRelegated ? 'Clube Rebaixado à Série B' : 'Fim da Linha no Comando';
    $('go-subtitle').textContent = reason;
    $('go-score').textContent = String(summary.score);

    $('go-stats').innerHTML = `
      <div class="stat-pill"><strong>Posição Final:</strong> ${pClub.rank}º lugar (${pClub.pts} pts)</div>
      <div class="stat-pill"><strong>Saldo de Gols:</strong> ${pClub.sg >= 0 ? '+' + pClub.sg : pClub.sg}</div>
      <div class="stat-pill"><strong>Campanha Final:</strong> ${summary.wins}V ${summary.draws}E ${s.weekHistory.length - summary.wins - summary.draws}D</div>
      <div class="stat-pill"><strong>Caixa Restante:</strong> R$ ${s.budget} mil</div>
    `;

    const recapList = $('go-recap-list');
    recapList.innerHTML = `<strong>Resumo das Rodadas Jogadas:</strong> ` +
      s.weekHistory.map((w) => `R${w.roundNo}: ${w.homeShort} ${w.homeGoals}×${w.awayGoals} ${w.awayShort}`).join(' • ');

    showScreen('gameover');
  }

  function showSeasonRecapScreen() {
    const s = ui.state;
    const pClub = s.clubsMap[s.playerClubId];
    const summary = Engine.calculateFinalScore(s);

    $('recap-crest').innerHTML = Art.renderCrestSVG(pClub);
    $('recap-subtitle').textContent = `O ${pClub.name} encerrou a sequência de 6 rodadas em ${pClub.rank}º lugar e garantiu a permanência na Série A!`;
    $('recap-score').textContent = String(summary.score);
    $('recap-rank-title').textContent = summary.rankTitle;

    $('recap-stats').innerHTML = `
      <div class="stat-pill"><strong>Pontuação na Tabela:</strong> ${pClub.pts} pts (${pClub.rank}º)</div>
      <div class="stat-pill"><strong>Saldo de Gols (SG):</strong> ${pClub.sg >= 0 ? '+' + pClub.sg : pClub.sg}</div>
      <div class="stat-pill"><strong>Reta Final:</strong> ${summary.wins}V ${summary.draws}E ${s.weekHistory.length - summary.wins - summary.draws}D</div>
      <div class="stat-pill"><strong>Moral / Diretoria:</strong> ${s.morale}% / ${s.board}%</div>
    `;

    const roundsGrid = $('recap-rounds-grid');
    roundsGrid.innerHTML = '';
    s.weekHistory.forEach((w) => {
      const outcomePt = w.outcome === 'win' ? 'Vitória' : (w.outcome === 'draw' ? 'Empate' : 'Derrota');
      const card = document.createElement('div');
      card.className = 'recap-round-card';
      card.innerHTML = `
        <div><strong>Rodada ${w.roundNo}</strong> • ${outcomePt}</div>
        <div>${w.homeShort} <strong>${w.homeGoals}×${w.awayGoals}</strong> ${w.awayShort}</div>
        <div>Posição: <strong>${w.rankAfter}º</strong></div>
      `;
      roundsGrid.appendChild(card);
    });

    $('recap-highlights').innerHTML = `
      <strong>Destaques de Gestão:</strong>
      Orçamento final de <strong>R$ ${s.budget} mil</strong> •
      Promessas cumpridas: <strong>${s.promisesKept}</strong> •
      Promessas quebradas: <strong>${s.promisesBroken}</strong>.
    `;

    showScreen('recap');
  }

  /* ==================== PAUSE, HOW TO PLAY & SOUND UI ==================== */

  function openPauseModal(fromTitle = false) {
    if (ui.activeScreen === 'game') {
      ui.paused = true;
      $('pause-ingame-actions').classList.remove('hidden');
      $('pause-title-actions').classList.add('hidden');
    } else {
      $('pause-ingame-actions').classList.add('hidden');
      $('pause-title-actions').classList.remove('hidden');
    }
    syncSoundControlsUI();
    $('modal-pause').classList.remove('hidden');
  }

  function closePauseModal() {
    $('modal-pause').classList.add('hidden');
    if (ui.activeScreen === 'game') {
      ui.paused = false;
    }
  }

  function openHowToModal() {
    if (ui.activeScreen === 'game') ui.paused = true;
    $('modal-howto').classList.remove('hidden');
  }

  function closeHowToModal() {
    $('modal-howto').classList.add('hidden');
    if (ui.activeScreen === 'game' && $('modal-pause').classList.contains('hidden')) {
      ui.paused = false;
    }
  }

  function syncSoundControlsUI() {
    const st = Audio.settings;
    $('slider-master').value = Math.round(st.master * 100);
    $('lbl-master').textContent = `${Math.round(st.master * 100)}%`;

    $('slider-crowd').value = Math.round(st.crowd * 100);
    $('lbl-crowd').textContent = `${Math.round(st.crowd * 100)}%`;
    $('chk-crowd').checked = st.crowdEnabled;

    $('slider-sfx').value = Math.round(st.sfx * 100);
    $('lbl-sfx').textContent = `${Math.round(st.sfx * 100)}%`;
    $('chk-sfx').checked = st.sfxEnabled;
  }

  function updateSoundIcon() {
    const muted = Audio.settings.muted || Audio.settings.master === 0;
    const icon = muted ? '🔇' : '🔊';
    $('hud-sound-icon').textContent = icon;
    const titleBtn = $('btn-title-sound');
    if (titleBtn) {
      titleBtn.querySelector('.btn-icon').textContent = icon;
    }
  }

  /* ==================== EVENTS: MOUSE, TOUCH SWIPE & KEYBOARD ==================== */

  function bindEvents() {
    // Title screen
    $('btn-start-game').addEventListener('click', startNewGame);
    $('btn-open-howto').addEventListener('click', openHowToModal);
    $('btn-open-sound-title').addEventListener('click', () => openPauseModal(true));
    $('btn-title-sound').addEventListener('click', () => {
      Audio.ensureContext();
      Audio.toggleMute();
      updateSoundIcon();
    });

    // HUD & mobile table drawer
    $('btn-pause-hud').addEventListener('click', () => openPauseModal(false));
    $('btn-mute-hud').addEventListener('click', () => {
      Audio.ensureContext();
      Audio.toggleMute();
      updateSoundIcon();
    });
    $('btn-toggle-table-mobile').addEventListener('click', () => {
      $('standings-page').classList.toggle('mobile-open');
    });
    $('btn-close-table-mobile').addEventListener('click', () => {
      $('standings-page').classList.remove('mobile-open');
    });

    // Speed toggle
    $('btn-match-speed').addEventListener('click', () => {
      ui.speedMultiplier = ui.speedMultiplier === 1 ? 2 : 1;
      $('speed-label').textContent = `${ui.speedMultiplier}×`;
      // Restart interval seamlessly if currently ticking
      if (ui.simContext && ui.simTimer) {
        const ctx = ui.simContext;
        clearInterval(ui.simTimer);
        const tickMs = ui.speedMultiplier === 2 ? 48 : 105;
        ui.simTimer = setInterval(() => ctx.step(), tickMs);
      }
    });

    // Card choices
    $('btn-dilemma-a').addEventListener('click', () => chooseDilemmaOption('A'));
    $('btn-dilemma-b').addEventListener('click', () => chooseDilemmaOption('B'));
    $('btn-ht-a').addEventListener('click', () => chooseHalftimeOption('A'));
    $('btn-ht-b').addEventListener('click', () => chooseHalftimeOption('B'));
    $('btn-next-week').addEventListener('click', advanceAfterFulltime);

    // Touch swipe on dilemma sticker card
    bindCardSwipe($('dilemma-card'), (dir) => {
      if (ui.phase === 'DILEMMA') {
        chooseDilemmaOption(dir === 'left' ? 'A' : 'B');
      }
    });

    // Modals
    $('btn-close-howto').addEventListener('click', closeHowToModal);
    $('btn-howto-ok').addEventListener('click', closeHowToModal);
    $('btn-close-pause').addEventListener('click', closePauseModal);
    $('btn-resume-game').addEventListener('click', closePauseModal);
    $('btn-close-sound-only').addEventListener('click', closePauseModal);
    $('btn-pause-howto').addEventListener('click', () => {
      $('modal-pause').classList.add('hidden');
      openHowToModal();
    });
    $('btn-restart-game').addEventListener('click', startNewGame);
    $('btn-quit-title').addEventListener('click', () => {
      ui.paused = false;
      $('modal-pause').classList.add('hidden');
      showScreen('title');
      renderTitleScreen();
    });

    // Sound sliders
    $('slider-master').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      Audio.updateSettings({ master: v, muted: v === 0 ? true : false });
      $('lbl-master').textContent = `${e.target.value}%`;
      updateSoundIcon();
    });
    $('slider-crowd').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      Audio.updateSettings({ crowd: v });
      $('lbl-crowd').textContent = `${e.target.value}%`;
    });
    $('chk-crowd').addEventListener('change', (e) => {
      Audio.updateSettings({ crowdEnabled: e.target.checked });
    });
    $('slider-sfx').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      Audio.updateSettings({ sfx: v });
      $('lbl-sfx').textContent = `${e.target.value}%`;
    });
    $('chk-sfx').addEventListener('change', (e) => {
      Audio.updateSettings({ sfxEnabled: e.target.checked });
    });

    $('btn-test-whistle').addEventListener('click', () => {
      Audio.ensureContext();
      Audio.playWhistle('kickoff');
    });
    $('btn-test-crowd').addEventListener('click', () => {
      Audio.ensureContext();
      Audio.startCrowd();
      Audio.pulseCrowd(0.8);
      setTimeout(() => {
        if (ui.activeScreen !== 'game' || (ui.phase !== 'FIRST_HALF' && ui.phase !== 'SECOND_HALF')) {
          Audio.stopCrowd();
        }
      }, 2200);
    });

    // End screens
    $('btn-go-replay').addEventListener('click', startNewGame);
    $('btn-go-title').addEventListener('click', () => {
      showScreen('title');
      renderTitleScreen();
    });
    $('btn-recap-replay').addEventListener('click', startNewGame);
    $('btn-recap-title').addEventListener('click', () => {
      showScreen('title');
      renderTitleScreen();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeydown);
  }

  function bindCardSwipe(cardEl, onSwipe) {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    cardEl.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    cardEl.addEventListener('touchmove', (e) => {
      if (!tracking || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 12) {
        const tilt = Engine.clamp(dx * 0.05, -7, 7);
        cardEl.style.transform = `translateX(${Engine.clamp(dx * 0.35, -45, 45)}px) rotate(${tilt}deg)`;
      }
    }, { passive: true });

    cardEl.addEventListener('touchend', (e) => {
      if (!tracking) return;
      tracking = false;
      cardEl.style.transform = '';
      const touch = e.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        onSwipe(dx < 0 ? 'left' : 'right');
      }
    });
  }

  function handleKeydown(e) {
    const howtoOpen = !$('modal-howto').classList.contains('hidden');
    const pauseOpen = !$('modal-pause').classList.contains('hidden');

    if (e.key === 'Escape') {
      if (howtoOpen) { closeHowToModal(); return; }
      if (pauseOpen) { closePauseModal(); return; }
      if (ui.activeScreen === 'game') { openPauseModal(false); return; }
    }

    if (howtoOpen || pauseOpen) return;

    if (e.key === 'm' || e.key === 'M') {
      Audio.ensureContext();
      Audio.toggleMute();
      updateSoundIcon();
      return;
    }

    if (ui.activeScreen === 'title') {
      if (e.key === 'Enter') {
        e.preventDefault();
        startNewGame();
      } else if (e.key === 'h' || e.key === 'H') {
        openHowToModal();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const idx = playableClubs.findIndex((c) => c.id === ui.selectedClubId);
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + playableClubs.length) % playableClubs.length;
        ui.selectedClubId = playableClubs[nextIdx].id;
        Audio.playCardFlip();
        renderTitleScreen();
      }
      return;
    }

    if (ui.activeScreen === 'gameover' || ui.activeScreen === 'recap') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startNewGame();
      }
      return;
    }

    if (ui.activeScreen === 'game') {
      if (e.key === 'p' || e.key === 'P') {
        openPauseModal(false);
        return;
      }

      if (ui.phase === 'DILEMMA') {
        if (e.key === '1' || e.key === 'ArrowLeft') {
          e.preventDefault();
          chooseDilemmaOption('A');
        } else if (e.key === '2' || e.key === 'ArrowRight') {
          e.preventDefault();
          chooseDilemmaOption('B');
        }
      } else if (ui.phase === 'HALFTIME') {
        if (e.key === '1' || e.key === 'ArrowLeft') {
          e.preventDefault();
          chooseHalftimeOption('A');
        } else if (e.key === '2' || e.key === 'ArrowRight') {
          e.preventDefault();
          chooseHalftimeOption('B');
        }
      } else if (ui.phase === 'FULLTIME') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          advanceAfterFulltime();
        }
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);

