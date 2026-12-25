(() => {
  const canvas = document.querySelector('#game-canvas');
  const ctx = canvas.getContext('2d');
  const titleScreen = document.querySelector('#title-screen');
  const titleStartButton = document.querySelector('#title-start-button');
  const message = document.querySelector('#game-message');
  const startButton = document.querySelector('#start-button');
  const statusLabel = document.querySelector('#status-label');
  const soundToggle = document.querySelector('#sound-toggle');
  const soundLabel = document.querySelector('#sound-label');
  const impactNotice = document.querySelector('#impact-notice');
  const distanceLabel = document.querySelector('#distance');
  const speedLabel = document.querySelector('#speed');
  const raceTimeLabel = document.querySelector('#race-time');
  const coinCountLabel = document.querySelector('#coin-count');
  const currentLevelLabel = document.querySelector('#current-level');
  const racePositionLabel = document.querySelector('#race-position');
  const scoreReadout = document.querySelector('.score-readout');
  const coinReadout = document.querySelector('.coin-readout');
  const speedReadout = document.querySelector('.speed-readout');
  const positionReadout = document.querySelector('.position-readout');
  const levelProgressLabel = document.querySelector('#level-progress');
  const levelProgressFill = document.querySelector('#level-progress-fill');
  const powerupElements = {
    boost: { chip: document.querySelector('#boost-status'), timer: document.querySelector('#boost-timer') },
    shield: { chip: document.querySelector('#shield-status'), timer: document.querySelector('#shield-timer') },
    coinBonus: { chip: document.querySelector('#coin-bonus-status'), timer: document.querySelector('#coin-bonus-timer') }
  };
  const bestLabel = document.querySelector('#best');
  const messageKicker = document.querySelector('#message-kicker');
  const messageTitle = document.querySelector('#message-title');
  const messageCopy = document.querySelector('#message-copy');
  const steerLeftButton = document.querySelector('#steer-left');
  const steerRightButton = document.querySelector('#steer-right');
  let impactNoticeTimer;
  let musicTimer;
  let musicNoteIndex = 0;

  const sound = {
    enabled: readSoundPreference(),
    context: null,
    master: null,
    musicGain: null,
    engineGain: null,
    engineFilter: null,
    engineOscillators: [],
    engineActive: false
  };

  const levelOneCourse = [
    { at: 80, type: 'coin', lane: 0 },
    { at: 180, type: 'rock', lane: -0.58 },
    { at: 290, type: 'coin', lane: 0 },
    { at: 390, type: 'log', lane: 0.58 },
    { at: 510, type: 'speedBoost', lane: -0.16 },
    { at: 620, type: 'buoy', lane: 0 },
    { at: 730, type: 'rock', lane: 0.58 },
    { at: 835, type: 'coinBonus', lane: -0.25 },
    { at: 945, type: 'shield', lane: 0.18 },
    { at: 1055, type: 'coin', lane: 0 }
  ];
  const levelTwoCourse = [
    { at: 75, type: 'coin', lane: 0 },
    { at: 145, type: 'rock', lane: -0.48 },
    { at: 215, type: 'coin', lane: 0.12 },
    { at: 285, type: 'log', lane: 0.48 },
    { at: 355, type: 'rock', lane: 0.54 },
    { at: 425, type: 'coin', lane: 0 },
    { at: 495, type: 'speedBoost', lane: -0.2 },
    { at: 565, type: 'log', lane: -0.5 },
    { at: 635, type: 'coin', lane: 0 },
    { at: 705, type: 'rock', lane: 0 },
    { at: 775, type: 'shield', lane: 0.22 },
    { at: 845, type: 'log', lane: 0.5 },
    { at: 915, type: 'coinBonus', lane: -0.22 },
    { at: 985, type: 'rock', lane: -0.52 },
    { at: 1055, type: 'coin', lane: 0 },
    { at: 1125, type: 'log', lane: 0.46 },
    { at: 1195, type: 'rock', lane: 0.5 },
    { at: 1265, type: 'speedBoost', lane: 0 },
    { at: 1335, type: 'buoy', lane: 0 },
    { at: 1405, type: 'log', lane: -0.5 },
    { at: 1460, type: 'coin', lane: 0 }
  ];
  const levelThreeCourse = [
    { at: 65, type: 'coin', lane: 0 },
    { at: 125, type: 'rock', lane: -0.5 },
    { at: 185, type: 'coin', lane: -0.12 },
    { at: 245, type: 'log', lane: 0.48 },
    { at: 305, type: 'rock', lane: 0.52 },
    { at: 365, type: 'coin', lane: 0.1 },
    { at: 425, type: 'coin', lane: 0 },
    { at: 485, type: 'speedBoost', lane: -0.18 },
    { at: 545, type: 'log', lane: -0.48 },
    { at: 605, type: 'rock', lane: 0.48 },
    { at: 665, type: 'coin', lane: 0 },
    { at: 725, type: 'coin', lane: 0.14 },
    { at: 785, type: 'shield', lane: 0.2 },
    { at: 845, type: 'rock', lane: -0.5 },
    { at: 905, type: 'log', lane: 0.48 },
    { at: 965, type: 'coinBonus', lane: -0.2 },
    { at: 1025, type: 'rock', lane: 0 },
    { at: 1085, type: 'coin', lane: -0.12 },
    { at: 1145, type: 'log', lane: -0.48 },
    { at: 1205, type: 'rock', lane: 0.5 },
    { at: 1265, type: 'speedBoost', lane: 0.18 },
    { at: 1325, type: 'coin', lane: 0 },
    { at: 1385, type: 'log', lane: 0.48 },
    { at: 1445, type: 'rock', lane: -0.5 },
    { at: 1505, type: 'coin', lane: 0 },
    { at: 1565, type: 'shield', lane: -0.18 },
    { at: 1625, type: 'log', lane: -0.48 },
    { at: 1685, type: 'rock', lane: 0.5 },
    { at: 1745, type: 'coin', lane: 0 },
    { at: 1805, type: 'buoy', lane: 0.12 },
    { at: 1865, type: 'rock', lane: -0.5 },
    { at: 1925, type: 'coinBonus', lane: 0.18 },
    { at: 1985, type: 'coin', lane: 0 }
  ];
  const levelFourCourse = [
    { at: 55, type: 'coin', lane: 0 },
    { at: 115, type: 'rock', lane: -0.58 },
    { at: 175, type: 'log', lane: 0.56 },
    { at: 235, type: 'coin', lane: -0.18 },
    { at: 295, type: 'rock', lane: 0.58 },
    { at: 355, type: 'coin', lane: 0.12 },
    { at: 415, type: 'log', lane: -0.56 },
    { at: 475, type: 'speedBoost', lane: 0.18 },
    { at: 535, type: 'rock', lane: -0.58 },
    { at: 595, type: 'coin', lane: 0 },
    { at: 655, type: 'log', lane: 0.56 },
    { at: 715, type: 'rock', lane: 0.58 },
    { at: 775, type: 'coin', lane: -0.16 },
    { at: 835, type: 'shield', lane: 0.2 },
    { at: 895, type: 'log', lane: -0.58 },
    { at: 955, type: 'rock', lane: 0 },
    { at: 1015, type: 'coin', lane: 0.12 },
    { at: 1075, type: 'log', lane: 0.56 },
    { at: 1135, type: 'rock', lane: -0.58 },
    { at: 1195, type: 'coinBonus', lane: -0.2 },
    { at: 1255, type: 'rock', lane: 0.58 },
    { at: 1315, type: 'coin', lane: 0 },
    { at: 1375, type: 'log', lane: -0.56 },
    { at: 1435, type: 'speedBoost', lane: 0.18 },
    { at: 1495, type: 'rock', lane: 0 },
    { at: 1555, type: 'log', lane: 0.56 },
    { at: 1615, type: 'coin', lane: -0.16 },
    { at: 1675, type: 'rock', lane: -0.58 },
    { at: 1735, type: 'shield', lane: 0.18 },
    { at: 1795, type: 'log', lane: 0.56 },
    { at: 1855, type: 'rock', lane: 0.58 },
    { at: 1915, type: 'coin', lane: 0 },
    { at: 1975, type: 'log', lane: -0.56 },
    { at: 2035, type: 'rock', lane: 0 },
    { at: 2095, type: 'coinBonus', lane: -0.18 },
    { at: 2155, type: 'buoy', lane: 0.12 },
    { at: 2215, type: 'coin', lane: 0 }
  ];
  const levelFiveCourse = [
    { at: 55, type: 'coin', lane: 0 },
    { at: 105, type: 'rock', lane: -0.58 },
    { at: 155, type: 'log', lane: 0.58 },
    { at: 205, type: 'coin', lane: -0.12 },
    { at: 255, type: 'rock', lane: 0.58 },
    { at: 305, type: 'speedBoost', lane: 0.18 },
    { at: 355, type: 'log', lane: -0.58 },
    { at: 405, type: 'coin', lane: 0 },
    { at: 455, type: 'rock', lane: -0.58 },
    { at: 505, type: 'coin', lane: 0.14 },
    { at: 555, type: 'log', lane: 0.58 },
    { at: 605, type: 'rock', lane: 0 },
    { at: 655, type: 'shield', lane: -0.18 },
    { at: 705, type: 'rock', lane: 0.58 },
    { at: 755, type: 'coin', lane: 0 },
    { at: 805, type: 'log', lane: -0.58 },
    { at: 855, type: 'rock', lane: -0.58 },
    { at: 905, type: 'speedBoost', lane: 0.16 },
    { at: 955, type: 'coin', lane: 0.12 },
    { at: 1005, type: 'log', lane: 0.58 },
    { at: 1055, type: 'rock', lane: 0 },
    { at: 1105, type: 'coinBonus', lane: 0.18 },
    { at: 1155, type: 'rock', lane: -0.58 },
    { at: 1205, type: 'log', lane: 0.58 },
    { at: 1255, type: 'coin', lane: 0 },
    { at: 1305, type: 'rock', lane: 0.58 },
    { at: 1355, type: 'shield', lane: 0.18 },
    { at: 1405, type: 'log', lane: -0.58 },
    { at: 1455, type: 'rock', lane: -0.58 },
    { at: 1505, type: 'coin', lane: 0.12 },
    { at: 1555, type: 'speedBoost', lane: -0.16 },
    { at: 1605, type: 'rock', lane: 0 },
    { at: 1655, type: 'log', lane: 0.58 },
    { at: 1705, type: 'coin', lane: 0 },
    { at: 1755, type: 'rock', lane: -0.58 },
    { at: 1805, type: 'coinBonus', lane: 0.18 },
    { at: 1855, type: 'log', lane: -0.58 },
    { at: 1905, type: 'rock', lane: 0.58 },
    { at: 1955, type: 'speedBoost', lane: 0 },
    { at: 2005, type: 'coin', lane: 0 },
    { at: 2055, type: 'log', lane: 0.58 },
    { at: 2105, type: 'rock', lane: -0.58 },
    { at: 2155, type: 'coin', lane: 0.1 },
    { at: 2205, type: 'shield', lane: -0.18 },
    { at: 2255, type: 'rock', lane: 0.58 },
    { at: 2305, type: 'coin', lane: 0 },
    { at: 2355, type: 'speedBoost', lane: 0 },
    { at: 2405, type: 'buoy', lane: 0 },
    { at: 2455, type: 'coin', lane: 0 }
  ];
  const levelConfigs = {
    1: { distance: 1200, baseSpeed: 18, acceleration: 0.34, maxSpeed: 34, boostMaxSpeed: 48, obstacleMultiplier: 1, course: levelOneCourse },
    2: { distance: 1500, baseSpeed: 25, acceleration: 0.52, maxSpeed: 42, boostMaxSpeed: 58, obstacleMultiplier: 1.08, course: levelTwoCourse },
    3: { distance: 2050, baseSpeed: 32, acceleration: 0.68, maxSpeed: 50, boostMaxSpeed: 68, obstacleMultiplier: 1.16, course: levelThreeCourse },
    4: { distance: 2280, baseSpeed: 39, acceleration: 0.76, maxSpeed: 58, boostMaxSpeed: 76, obstacleMultiplier: 1.32, course: levelFourCourse },
    5: { distance: 2500, baseSpeed: 46, acceleration: 0.82, maxSpeed: 64, boostMaxSpeed: 84, obstacleMultiplier: 1.5, course: levelFiveCourse }
  };
  const opponentProfiles = [
    { name: 'RIPTIDE', code: 'R1', color: '#f08c59', pace: 1.14, startGap: -32, lane: -0.42 },
    { name: 'REEF', code: 'R2', color: '#f4d064', pace: 0.92, startGap: 55, lane: 0.42 },
    { name: 'COMET', code: 'R3', color: '#ac9be8', pace: 1.04, startGap: 10, lane: 0.04 }
  ];

  const game = {
    width: 0,
    height: 0,
    pixelRatio: 1,
    state: 'ready',
    level: 1,
    lastFrame: 0,
    visualTime: 0,
    elapsed: 0,
    distance: 0,
    courseProgress: 0,
    courseIndex: 0,
    coins: 0,
    speed: 18,
    powerups: { boost: 0, shield: 0, coinBonus: 0 },
    scroll: 0,
    spawnTimer: 0,
    collisionCooldown: 0,
    hitFlash: 0,
    splashSoundCooldown: 0,
    playerX: 0.5,
    playerVelocity: 0,
    playerLean: 0,
    position: 1,
    opponents: [],
    obstacles: [],
    particles: [],
    keys: { left: false, right: false },
    best: readBest()
  };

  const colors = {
    bank: '#477c62',
    bankLight: '#81a16a',
    water: '#167bb0',
    waterLight: '#56c7d5',
    foam: 'rgba(209, 248, 245, .27)',
    boat: '#e6f3e7',
    boatShadow: '#0b3e4a',
    boatDeck: '#17a6ae',
    boatTrim: '#ff8065',
    coral: '#ff8065',
    buoy: '#f3d76d'
  };

  bestLabel.textContent = String(game.best);

  function readBest() {
    try {
      return Number(localStorage.getItem('boat-sprint-best')) || 0;
    } catch {
      return 0;
    }
  }

  function readSoundPreference() {
    try {
      const saved = localStorage.getItem('boat-sprint-sound');
      return saved === null || saved === 'on';
    } catch {
      return true;
    }
  }

  function updateSoundButton() {
    const label = sound.enabled ? 'Sound on' : 'Sound off';
    soundLabel.textContent = label;
    soundToggle.setAttribute('aria-pressed', String(sound.enabled));
    soundToggle.setAttribute('aria-label', sound.enabled ? 'Mute sound' : 'Turn sound on');
    soundToggle.title = sound.enabled ? 'Mute sound' : 'Turn sound on';
  }

  function initializeAudio() {
    if (!sound.enabled) return null;
    if (sound.context) {
      if (sound.context.state === 'suspended') void sound.context.resume();
      return sound.context;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      sound.enabled = false;
      updateSoundButton();
      return null;
    }

    try {
      const context = new AudioContextClass();
      sound.context = context;
      sound.master = context.createGain();
      sound.master.gain.value = 0.42;
      sound.master.connect(context.destination);

      sound.musicGain = context.createGain();
      sound.musicGain.gain.value = 0.42;
      sound.musicGain.connect(sound.master);
      [110, 146.83, 196].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = index === 1 ? 'triangle' : 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.value = 0.035;
        oscillator.connect(gain);
        gain.connect(sound.musicGain);
        oscillator.start();
      });

      sound.engineFilter = context.createBiquadFilter();
      sound.engineFilter.type = 'lowpass';
      sound.engineFilter.frequency.value = 420;
      sound.engineGain = context.createGain();
      sound.engineGain.gain.value = 0.0001;
      sound.engineFilter.connect(sound.engineGain);
      sound.engineGain.connect(sound.master);
      sound.engineOscillators = [
        { oscillator: context.createOscillator(), multiplier: 1, detune: -4 },
        { oscillator: context.createOscillator(), multiplier: 0.51, detune: 5 }
      ];
      for (const engineVoice of sound.engineOscillators) {
        engineVoice.oscillator.type = 'sawtooth';
        engineVoice.oscillator.detune.value = engineVoice.detune;
        engineVoice.oscillator.frequency.value = 70 * engineVoice.multiplier;
        engineVoice.oscillator.connect(sound.engineFilter);
        engineVoice.oscillator.start();
      }
      void context.resume();
      return context;
    } catch {
      sound.enabled = false;
      updateSoundButton();
      return null;
    }
  }

  function playTone(frequency, duration, type = 'sine', volume = 0.08, delay = 0) {
    const context = initializeAudio();
    if (!context || !sound.enabled || !sound.master) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + delay;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(sound.master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function playNoise(duration, cutoff, volume) {
    const context = initializeAudio();
    if (!context || !sound.enabled || !sound.master) return;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(Math.max(0.0001, volume), context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(sound.master);
    source.start();
    source.stop(context.currentTime + duration);
  }

  function startMusic() {
    if (!initializeAudio() || musicTimer) return;
    const melody = [329.63, 392, 440, 392, 293.66, 349.23, 392, 261.63];
    const playNextNote = () => {
      if (!sound.enabled) return;
      playTone(melody[musicNoteIndex % melody.length], 0.48, 'sine', 0.018);
      if (musicNoteIndex % 4 === 0) playTone(melody[musicNoteIndex % melody.length] / 2, 0.62, 'triangle', 0.012, 0.04);
      musicNoteIndex += 1;
    };
    playNextNote();
    musicTimer = window.setInterval(playNextNote, 620);
  }

  function startSoundscape() {
    const context = initializeAudio();
    if (!context) return;
    sound.master.gain.setTargetAtTime(0.42, context.currentTime, 0.04);
    startMusic();
    sound.engineActive = true;
    updateEngineSound(game.speed, true);
  }

  function updateEngineSound(speed, active) {
    if (!sound.context || !sound.engineGain || !sound.enabled) return;
    const context = sound.context;
    const targetGain = active ? 0.045 : 0.0001;
    sound.engineGain.gain.setTargetAtTime(targetGain, context.currentTime, active ? 0.12 : 0.2);
    sound.engineFilter.frequency.setTargetAtTime(260 + speed * 10, context.currentTime, 0.14);
    for (const engineVoice of sound.engineOscillators) {
      engineVoice.oscillator.frequency.setTargetAtTime((48 + speed * 2.5) * engineVoice.multiplier, context.currentTime, 0.1);
    }
  }

  function playCoinSound() {
    playTone(740, 0.12, 'sine', 0.08);
    playTone(988, 0.2, 'sine', 0.065, 0.08);
  }

  function playSplashSound() {
    playNoise(0.22, 1100, 0.045);
    playTone(180, 0.16, 'sine', 0.025);
  }

  function playCollisionSound() {
    playNoise(0.3, 360, 0.11);
    playTone(82, 0.24, 'triangle', 0.08);
  }

  function playPowerupSound(type) {
    const firstNote = type === 'shield' ? 523.25 : type === 'coinBonus' ? 659.25 : 440;
    playTone(firstNote, 0.16, 'triangle', 0.07);
    playTone(firstNote * 1.5, 0.24, 'sine', 0.06, 0.1);
  }

  function toggleSound() {
    sound.enabled = !sound.enabled;
    try {
      localStorage.setItem('boat-sprint-sound', sound.enabled ? 'on' : 'off');
    } catch {
      // Audio still works when preference storage is unavailable.
    }
    updateSoundButton();
    if (sound.enabled) {
      startSoundscape();
      updateEngineSound(game.speed, game.state === 'running');
    } else if (sound.master && sound.context) {
      sound.master.gain.setTargetAtTime(0.0001, sound.context.currentTime, 0.04);
    }
  }

  function saveBest() {
    try {
      localStorage.setItem('boat-sprint-best', String(game.best));
    } catch {
      // The run still works when storage is unavailable.
    }
  }

  function formatRaceTime(seconds) {
    const tenths = Math.floor(seconds * 10);
    const minutes = String(Math.floor(tenths / 600)).padStart(2, '0');
    const secondsPart = String(Math.floor(tenths / 10) % 60).padStart(2, '0');
    return `${minutes}:${secondsPart}.${tenths % 10}`;
  }

  function pulseHud(element) {
    element.classList.remove('is-pulsing');
    void element.offsetWidth;
    element.classList.add('is-pulsing');
    window.setTimeout(() => element.classList.remove('is-pulsing'), 520);
  }

  function updateRacePosition(animate = true) {
    const position = 1 + game.opponents.filter((opponent) => opponent.progress > game.courseProgress).length;
    if (animate && position !== game.position) pulseHud(positionReadout);
    game.position = position;
    const suffix = position === 1 ? 'ST' : position === 2 ? 'ND' : position === 3 ? 'RD' : 'TH';
    racePositionLabel.textContent = position + suffix;
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    game.width = Math.max(1, bounds.width);
    game.height = Math.max(1, bounds.height);
    game.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(game.width * game.pixelRatio);
    canvas.height = Math.round(game.height * game.pixelRatio);
    ctx.setTransform(game.pixelRatio, 0, 0, game.pixelRatio, 0, 0);
  }

  function riverCenter(y, time = game.scroll) {
    if (game.level === 5) {
      return game.width * (0.5 + Math.sin(y * 0.0034 + time * 0.00068) * 0.115 + Math.sin(y * 0.0072 + time * 0.00046) * 0.04);
    }
    if (game.level === 4) {
      return game.width * (0.5 + Math.sin(y * 0.0028 + time * 0.00062) * 0.15 + Math.sin(y * 0.0062 + time * 0.0004) * 0.055);
    }
    if (game.level === 3) {
      return game.width * (0.5 + Math.sin(y * 0.0031 + time * 0.00056) * 0.18 + Math.sin(y * 0.0068 + time * 0.00031) * 0.065);
    }
    return game.width * (0.5 + Math.sin(y * 0.0033 + time * 0.0006) * 0.09 + Math.sin(y * 0.006 + time * 0.00032) * 0.035);
  }

  function riverHalfWidth(y) {
    const horizon = game.height * 0.16;
    const perspective = Math.max(0, Math.min(1, (y - horizon) / (game.height - horizon)));
    if (game.level === 5) return game.width * (0.07 + perspective * 0.13 + Math.sin(y * 0.0044 + game.scroll * 0.00052) * 0.007);
    if (game.level === 4) return game.width * (0.09 + perspective * 0.16 + Math.sin(y * 0.004 + game.scroll * 0.00045) * 0.009);
    if (game.level === 3) return game.width * (0.14 + perspective * 0.19 + Math.sin(y * 0.0034 + game.scroll * 0.0004) * 0.012);
    return game.width * (0.18 + perspective * 0.22 + Math.sin(y * 0.0027 + game.scroll * 0.00035) * 0.018);
  }

  function makeLevelObstacle(entry) {
    const y = game.height * 0.2 - 22;
    const followsRiver = game.level >= 3;
    const center = followsRiver ? riverCenter(y) : game.width * 0.5;
    const halfWidth = followsRiver ? riverHalfWidth(y) * 0.78 : game.width * 0.22;
    const type = entry.type;
    const length = type === 'log' ? 38 + Math.random() * 18 : 0;
    game.obstacles.push({
      x: (center + halfWidth * entry.lane) / game.width,
      lane: entry.lane,
      drift: game.level >= 3 && ['rock', 'log'].includes(type) ? (game.level === 5 ? 0.055 : game.level === 4 ? 0.035 : 0.018) + Math.random() * 0.012 : 0,
      y,
      radius: type === 'rock' ? 12 + Math.random() * 7 : type === 'coin' ? 9 : 10,
      length,
      thickness: type === 'log' ? 10 + Math.random() * 4 : 0,
      rotation: type === 'log' ? (Math.random() - 0.5) * 0.9 : 0,
      type,
      phase: Math.random() * Math.PI * 2,
      collected: false
    });
  }

  function startRun(levelNumber = game.level) {
    game.level = levelConfigs[levelNumber] ? levelNumber : 1;
    const level = levelConfigs[game.level];
    game.state = 'running';
    game.elapsed = 0;
    game.distance = 0;
    game.courseProgress = 0;
    game.courseIndex = 0;
    game.coins = 0;
    game.speed = level.baseSpeed;
    speedReadout.classList.remove('is-boosted', 'is-hit');
    game.powerups = { boost: 0, shield: 0, coinBonus: 0 };
    game.scroll = 0;
    game.spawnTimer = 1.8;
    game.collisionCooldown = 0;
    game.hitFlash = 0;
    game.splashSoundCooldown = 0;
    game.playerX = 0.5;
    game.playerVelocity = 0;
    game.playerLean = 0;
    game.opponents = opponentProfiles.map((profile, index) => ({
      ...profile,
      progress: profile.startGap,
      targetLane: profile.lane,
      laneTimer: 1.5 + index * 0.8,
      phase: index * 2.1
    }));
    updateRacePosition(false);
    game.obstacles = [];
    game.particles = [];
    window.clearTimeout(impactNoticeTimer);
    impactNotice.classList.remove('is-visible');
    titleScreen.classList.add('is-hidden');
    distanceLabel.textContent = '0';
    currentLevelLabel.textContent = String(game.level);
    levelProgressLabel.textContent = '0';
    document.querySelector('.course-progress').setAttribute('aria-label', 'Level ' + game.level + ' race progress');
    levelProgressFill.style.width = '0%';
    coinCountLabel.textContent = '0';
    updatePowerupStatus();
    speedLabel.textContent = String(level.baseSpeed);
    raceTimeLabel.textContent = '00:00.0';
    statusLabel.textContent = 'ON THE WATER · LEVEL ' + game.level;
    message.classList.add('is-hidden');
    if (sound.enabled) startSoundscape();
  }

  function endRun() {
    game.state = 'over';
    const score = Math.floor(game.distance);
    if (score > game.best) {
      game.best = score;
      bestLabel.textContent = String(game.best);
      saveBest();
    }
    statusLabel.textContent = 'BACK AT THE DOCK';
    messageKicker.textContent = 'RUN COMPLETE · ' + score + ' METRES';
    messageTitle.innerHTML = 'That was a<br><em>close shave.</em>';
    messageCopy.textContent = 'A fresh stretch of river is waiting. Your best run is ' + game.best + ' metres.';
    startButton.innerHTML = 'Race again <span aria-hidden="true">→</span>';
    message.classList.remove('is-hidden');
  }

  function completeLevel() {
    if (game.state !== 'running') return;
    game.state = 'complete';
    const level = levelConfigs[game.level];
    const score = Math.floor(game.distance);
    if (score > game.best) {
      game.best = score;
      bestLabel.textContent = String(game.best);
      saveBest();
    }
    levelProgressLabel.textContent = '100';
    levelProgressFill.style.width = '100%';
    statusLabel.textContent = 'LEVEL ' + game.level + ' COMPLETE';
    messageKicker.textContent = 'COURSE FINISHED · ' + game.coins + ' COINS';
    messageTitle.innerHTML = 'Level ' + game.level + '<br><em>complete!</em>';
    const coinSummary = game.coins + (game.coins === 1 ? ' coin' : ' coins');
    if (game.level === 5) {
      messageKicker.textContent = 'CHAMPIONSHIP WON · ' + coinSummary.toUpperCase();
      messageTitle.innerHTML = 'You are the<br><em>champion!</em>';
      messageCopy.textContent = 'The 2,500m championship course is yours. Final time ' + formatRaceTime(game.elapsed) + '. Race the championship again?';
      startButton.innerHTML = 'Replay Championship <span aria-hidden="true">↻</span>';
    } else {
      messageCopy.textContent = 'Finished the ' + level.distance.toLocaleString() + 'm course in ' + formatRaceTime(game.elapsed) + ' with ' + coinSummary + '. Ready for Level ' + (game.level + 1) + '?';
      startButton.innerHTML = 'Start Level ' + (game.level + 1) + ' <span aria-hidden="true">→</span>';
    }
    message.classList.remove('is-hidden');
  }

  function addWake(x, y, amount = 4, color = '#dcf4e4') {
    for (let index = 0; index < amount; index += 1) {
      game.particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + Math.random() * 8,
        vx: (Math.random() - 0.5) * 22,
        vy: 20 + Math.random() * 35,
        life: 0.3 + Math.random() * 0.35,
        maxLife: 0.65,
        size: 1 + Math.random() * 2,
        color
      });
    }
  }

  function showImpactNotice(speedLoss) {
    impactNotice.textContent = 'COLLISION · SPEED -' + speedLoss + ' KN';
    impactNotice.classList.add('is-visible');
    window.clearTimeout(impactNoticeTimer);
    impactNoticeTimer = window.setTimeout(() => impactNotice.classList.remove('is-visible'), 900);
  }

  function updatePowerupStatus() {
    for (const [powerup, elements] of Object.entries(powerupElements)) {
      const remaining = game.powerups[powerup];
      elements.chip.hidden = remaining <= 0;
      if (remaining > 0) elements.timer.textContent = `${remaining.toFixed(1)}s`;
    }
  }

  function activatePowerup(type, x, y) {
    const config = {
      speedBoost: { key: 'boost', duration: 6, label: 'SPEED BOOST' },
      shield: { key: 'shield', duration: 8, label: 'SHIELD ACTIVE' },
      coinBonus: { key: 'coinBonus', duration: 10, label: 'COIN BONUS +5' }
    }[type];
    if (!config) return;

    game.powerups[config.key] = config.duration;
    if (type === 'speedBoost') game.speed = Math.min(levelConfigs[game.level].boostMaxSpeed, game.speed + 8);
    if (type === 'coinBonus') {
      game.coins += 5;
      coinCountLabel.textContent = String(game.coins);
      pulseHud(coinReadout);
      playCoinSound();
    }
    updatePowerupStatus();
    addImpactSplash(x, y, type === 'shield' ? '#b5c9ff' : type === 'coinBonus' ? '#ffd76b' : '#7bffff');
    playPowerupSound(type);
    impactNotice.textContent = config.label;
    impactNotice.classList.add('is-visible');
    window.clearTimeout(impactNoticeTimer);
    impactNoticeTimer = window.setTimeout(() => impactNotice.classList.remove('is-visible'), 1100);
  }

  function addImpactSplash(x, y, color = '') {
    for (let index = 0; index < 18; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 35 + Math.random() * 95;
      game.particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        life: 0.3 + Math.random() * 0.3,
        maxLife: 0.6,
        size: 2 + Math.random() * 2.5,
        color: color || (index % 3 === 0 ? '#ff8065' : '#fff0b0')
      });
    }
  }

  function update(delta) {
    if (game.state !== 'running') return;
    game.elapsed += delta;
    for (const powerup of Object.keys(game.powerups)) {
      game.powerups[powerup] = Math.max(0, game.powerups[powerup] - delta);
    }
    updatePowerupStatus();
    const level = levelConfigs[game.level];
    const baseTargetSpeed = Math.min(level.baseSpeed + game.elapsed * level.acceleration, level.maxSpeed);
    const targetSpeed = Math.min(baseTargetSpeed * (game.powerups.boost > 0 ? 1.5 : 1), game.powerups.boost > 0 ? level.boostMaxSpeed : level.maxSpeed);
    game.speed += (targetSpeed - game.speed) * Math.min(delta * 0.8, 1);
    game.collisionCooldown = Math.max(0, game.collisionCooldown - delta);
    game.hitFlash = Math.max(0, game.hitFlash - delta * 2.4);
    const speed = game.speed;
    const traveled = speed * delta * 1.8;
    game.courseProgress = Math.min(level.distance, game.courseProgress + traveled);
    game.distance += traveled;
    game.scroll += speed * delta * 48;

    for (const opponent of game.opponents) {
      const opponentSpeed = Math.min(level.baseSpeed + game.elapsed * level.acceleration * 0.86, level.maxSpeed) * opponent.pace;
      opponent.progress += opponentSpeed * delta * 1.8;
      opponent.laneTimer -= delta;
      if (opponent.laneTimer <= 0) {
        opponent.targetLane = (Math.random() * 1.2 - 0.6);
        opponent.laneTimer = 2.4 + Math.random() * 2.4;
      }
      opponent.lane += (opponent.targetLane - opponent.lane) * Math.min(delta * 0.65, 1);
    }
    updateRacePosition();

    const steering = Number(game.keys.right) - Number(game.keys.left);
    const maxSteeringSpeed = 0.72;
    game.playerVelocity += steering * 2.8 * delta;
    game.playerVelocity = Math.max(-maxSteeringSpeed, Math.min(maxSteeringSpeed, game.playerVelocity));
    if (steering === 0) game.playerVelocity *= Math.exp(-4.8 * delta);

    const boatY = game.height * 0.77;
    const bankMargin = 26 / game.width;
    const riverCenterX = riverCenter(boatY) / game.width;
    const riverHalfWidthX = riverHalfWidth(boatY) / game.width;
    const leftLimit = riverCenterX - riverHalfWidthX + bankMargin;
    const rightLimit = riverCenterX + riverHalfWidthX - bankMargin;
    const nextPlayerX = game.playerX + game.playerVelocity * delta;
    game.playerX = Math.max(leftLimit, Math.min(rightLimit, nextPlayerX));
    if (game.playerX !== nextPlayerX) game.playerVelocity = 0;
    game.playerLean += (game.playerVelocity / maxSteeringSpeed - game.playerLean) * Math.min(delta * 7, 1);

    while (game.courseIndex < level.course.length && game.courseProgress >= level.course[game.courseIndex].at) {
      makeLevelObstacle(level.course[game.courseIndex]);
      game.courseIndex += 1;
    }

    const boatX = game.playerX * game.width;
    for (const obstacle of game.obstacles) {
      obstacle.y += speed * delta * 43 * level.obstacleMultiplier;
      if (game.level >= 3 && obstacle.lane !== undefined) {
        const laneDrift = Math.sin(game.elapsed * 2.4 + obstacle.phase) * obstacle.drift;
        obstacle.x = (riverCenter(obstacle.y) + riverHalfWidth(obstacle.y) * (obstacle.lane + laneDrift)) / game.width;
      }
      const obstacleX = obstacle.x * game.width;
      const isPowerup = ['speedBoost', 'shield', 'coinBonus'].includes(obstacle.type);
      const isCollectible = obstacle.type === 'buoy' || obstacle.type === 'coin' || isPowerup;
      const collectRange = obstacle.type === 'coin' || isPowerup ? 22 : 23;
      if (isCollectible && !obstacle.collected && Math.abs(obstacle.y - boatY) < collectRange && Math.abs(obstacleX - boatX) < collectRange) {
        obstacle.collected = true;
        if (isPowerup) {
          activatePowerup(obstacle.type, obstacleX, obstacle.y);
        } else if (obstacle.type === 'coin') {
          const coinsCollected = game.powerups.coinBonus > 0 ? 2 : 1;
          game.coins += coinsCollected;
          coinCountLabel.textContent = String(game.coins);
          pulseHud(coinReadout);
          pulseHud(scoreReadout);
          game.distance += 30;
          addWake(obstacleX, obstacle.y, 14, '#ffdf78');
          playCoinSound();
        } else if (obstacle.type === 'buoy') {
          game.distance += 45;
          addWake(obstacleX, obstacle.y, 12);
          playSplashSound();
        }
      } else if (obstacle.type === 'rock' || obstacle.type === 'log') {
        let collisionX = obstacle.radius + 12;
        let collisionY = obstacle.radius + 9;
        if (obstacle.type === 'log') {
          const cosine = Math.abs(Math.cos(obstacle.rotation));
          const sine = Math.abs(Math.sin(obstacle.rotation));
          collisionX = obstacle.length * 0.5 * cosine + obstacle.thickness * 0.5 * sine + 10;
          collisionY = obstacle.length * 0.5 * sine + obstacle.thickness * 0.5 * cosine + 10;
        }
        if (!obstacle.hit && Math.abs(obstacle.y - boatY) < collisionY && Math.abs(obstacleX - boatX) < collisionX) {
          obstacle.hit = true;
          if (game.collisionCooldown === 0) {
            game.collisionCooldown = 0.75;
            if (game.powerups.shield > 0) {
              game.hitFlash = 0.55;
              addImpactSplash(boatX, boatY, '#b5c9ff');
              playPowerupSound('shield');
              impactNotice.textContent = 'SHIELD ABSORBED IMPACT';
              impactNotice.classList.add('is-visible');
              window.clearTimeout(impactNoticeTimer);
              impactNoticeTimer = window.setTimeout(() => impactNotice.classList.remove('is-visible'), 900);
            } else {
              const speedLoss = obstacle.type === 'log' ? 10 : 7;
              game.speed = Math.max(8, game.speed - speedLoss);
              game.hitFlash = 1;
              game.playerVelocity *= -0.35;
              addImpactSplash(boatX, boatY);
              playCollisionSound();
              showImpactNotice(speedLoss);
            }
          }
        }
      }
    }
    game.obstacles = game.obstacles.filter((obstacle) => obstacle.y < game.height + 45 && !obstacle.collected);

    game.splashSoundCooldown = Math.max(0, game.splashSoundCooldown - delta);
    if (Math.random() < delta * 20) {
      addWake(boatX, boatY + 20, 1);
      if (game.splashSoundCooldown === 0) {
        playSplashSound();
        game.splashSoundCooldown = 0.85;
      }
    }
    for (const particle of game.particles) {
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.life -= delta;
    }
    game.particles = game.particles.filter((particle) => particle.life > 0);
    distanceLabel.textContent = String(Math.floor(game.distance));
    speedLabel.textContent = String(Math.round(game.speed));
    raceTimeLabel.textContent = formatRaceTime(game.elapsed);
    speedReadout.classList.toggle('is-boosted', game.powerups.boost > 0);
    speedReadout.classList.toggle('is-hit', game.hitFlash > 0);
    const progressPercent = Math.floor((game.courseProgress / level.distance) * 100);
    levelProgressLabel.textContent = String(progressPercent);
    levelProgressFill.style.width = `${progressPercent}%`;
    if (game.courseProgress >= level.distance) completeLevel();
  }

  function drawRiver() {
    const { width, height } = game;
    const horizon = height * 0.16;
    const canyon = game.level === 2;
    const openOcean = game.level === 3;
    const stormCoast = game.level === 4;
    const championship = game.level === 5;

    const sky = ctx.createLinearGradient(0, 0, 0, horizon * 1.7);
    sky.addColorStop(0, championship ? '#283f67' : stormCoast ? '#365d77' : openOcean ? '#73b6d4' : canyon ? '#568caf' : '#72c7e2');
    sky.addColorStop(0.65, championship ? '#9b7482' : stormCoast ? '#789394' : openOcean ? '#c3d9d4' : canyon ? '#a5cbd2' : '#b3e4e5');
    sky.addColorStop(1, championship ? '#f5bb78' : stormCoast ? '#c2bda5' : openOcean ? '#efc19b' : canyon ? '#d9d6bc' : '#e2edce');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const sunX = width * (championship ? 0.5 : 0.78);
    const sunY = horizon * (championship ? 0.82 : 0.48);
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, height * 0.19);
    sunGlow.addColorStop(0, 'rgba(255, 244, 193, .68)');
    sunGlow.addColorStop(1, 'rgba(255, 244, 193, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(sunX - height * 0.2, sunY - height * 0.2, height * 0.4, height * 0.4);

    ctx.fillStyle = championship ? 'rgba(255, 223, 159, .96)' : 'rgba(255, 248, 220, .82)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.max(8, height * 0.022), 0, Math.PI * 2);
    ctx.fill();

    const cloudDrift = (game.visualTime * 5) % (width + 180);
    for (let index = 0; index < 3; index += 1) {
      const x = (index * width * 0.46 + cloudDrift) % (width + 150) - 75;
      const y = horizon * (0.2 + index * 0.2);
      ctx.fillStyle = stormCoast ? 'rgba(46, 68, 83, .32)' : 'rgba(248, 253, 239, .32)';
      ctx.beginPath();
      ctx.ellipse(x, y, 30, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 9, y - 3, 12, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 5, y - 4, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = championship ? '#44566d' : stormCoast ? '#435c66' : openOcean ? '#4b7179' : canyon ? '#5c7477' : '#738f76';
    ctx.beginPath();
    ctx.moveTo(0, horizon + 7);
    for (let x = 0; x <= width; x += 16) {
      const ridge = championship
        ? horizon + 2 + Math.sin(x * 0.011) * 4 + Math.sin(x * 0.027) * 2
        : stormCoast
        ? horizon - 3 - Math.abs(Math.sin(x * 0.014)) * 18 - Math.abs(Math.sin(x * 0.034)) * 11
        : openOcean
        ? horizon + 3 + Math.sin(x * 0.009) * 3 + Math.sin(x * 0.025) * 2
        : canyon
        ? horizon - 4 - Math.abs(Math.sin(x * 0.012)) * 23 - Math.abs(Math.sin(x * 0.027)) * 9
        : horizon + 5 + Math.sin(x * 0.017) * 5 + Math.sin(x * 0.041) * 2;
      ctx.lineTo(x, ridge);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    if (openOcean) {
      for (let island = 0; island < 5; island += 1) {
        const islandX = width * (0.08 + island * 0.21);
        const islandY = horizon * (0.82 + (island % 2) * 0.18);
        ctx.fillStyle = island % 2 ? '#66827e' : '#587a79';
        ctx.beginPath();
        ctx.moveTo(islandX - 38, islandY + 5);
        ctx.lineTo(islandX - 25, islandY - 3 - (island % 3) * 2);
        ctx.lineTo(islandX - 8, islandY - 8 - (island % 2) * 5);
        ctx.lineTo(islandX + 8, islandY - 4);
        ctx.lineTo(islandX + 26, islandY - 9 - (island % 3) * 2);
        ctx.lineTo(islandX + 42, islandY + 5);
        ctx.closePath();
        ctx.fill();
      }
    }

    const bankGradient = ctx.createLinearGradient(0, horizon, 0, height);
    bankGradient.addColorStop(0, championship ? '#947b70' : stormCoast ? '#657a77' : openOcean ? '#668c86' : canyon ? '#708780' : '#6b956f');
    bankGradient.addColorStop(0.36, championship ? '#4e6570' : stormCoast ? '#3e6269' : openOcean ? '#39717a' : canyon ? '#506d6d' : colors.bank);
    bankGradient.addColorStop(1, championship ? '#142f50' : stormCoast ? '#203f55' : openOcean ? '#174f68' : canyon ? '#304d58' : '#315c4d');
    ctx.fillStyle = bankGradient;
    ctx.fillRect(0, horizon, width, height - horizon);

    ctx.fillStyle = championship ? '#c29267' : stormCoast ? '#79908b' : openOcean ? '#82a79f' : canyon ? '#93a095' : colors.bankLight;
    for (let index = 0; index < 48; index += 1) {
      const x = (index * 97 + 21) % width;
      const y = horizon + (index * 131 + game.scroll * 0.22) % (height - horizon);
      ctx.globalAlpha = 0.12 + (index % 3) * 0.04;
      ctx.beginPath();
      ctx.ellipse(x, y, 2 + index % 4, 1.5, index, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.beginPath();
    for (let y = horizon; y <= height + 20; y += 12) {
      const x = riverCenter(y) - riverHalfWidth(y);
      if (y === horizon) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let y = height + 20; y >= horizon; y -= 12) {
      ctx.lineTo(riverCenter(y) + riverHalfWidth(y), y);
    }
    ctx.closePath();
    ctx.fillStyle = championship ? '#137f9d' : stormCoast ? '#087f9c' : openOcean ? '#159caf' : canyon ? '#087c9b' : colors.water;
    ctx.fill();

    ctx.save();
    ctx.clip();
    const waterGradient = ctx.createLinearGradient(0, horizon, width * 0.2, height);
    waterGradient.addColorStop(0, championship ? '#e4b383' : stormCoast ? '#76c3c0' : openOcean ? '#a7d5c8' : canyon ? '#77bdc1' : '#51b8c5');
    waterGradient.addColorStop(0.34, championship ? '#117f9f' : stormCoast ? '#087f9c' : openOcean ? '#159caf' : canyon ? '#087c9b' : colors.water);
    waterGradient.addColorStop(1, championship ? '#062d55' : stormCoast ? '#062f53' : openOcean ? '#064f78' : canyon ? '#073c60' : '#084d80');
    ctx.fillStyle = waterGradient;
    ctx.fillRect(0, horizon, width, height - horizon);

    const shimmer = ctx.createLinearGradient(0, horizon, 0, height * 0.72);
    shimmer.addColorStop(0, 'rgba(239, 253, 215, .24)');
    shimmer.addColorStop(0.3, 'rgba(130, 232, 224, .06)');
    shimmer.addColorStop(1, 'rgba(130, 232, 224, 0)');
    ctx.fillStyle = shimmer;
    ctx.fillRect(0, horizon, width, height * 0.72 - horizon);

    if (stormCoast) {
      ctx.strokeStyle = 'rgba(218, 247, 239, .14)';
      ctx.lineWidth = 1;
      for (let rain = 0; rain < 38; rain += 1) {
        const x = (rain * 83 + game.visualTime * (28 + rain % 5) * 3) % width;
        const y = horizon + (rain * 47 + game.visualTime * 95) % (height - horizon);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 3, y + 9);
        ctx.stroke();
      }
    }

    ctx.strokeStyle = championship ? 'rgba(255, 223, 159, .48)' : stormCoast ? 'rgba(225, 255, 246, .4)' : openOcean ? 'rgba(231, 255, 237, .3)' : canyon ? 'rgba(202, 241, 241, .22)' : colors.foam;
    const waveRows = championship ? 50 : stormCoast ? 46 : 34;
    for (let row = 0; row < waveRows; row += 1) {
      const y = horizon + (row * 43 + game.scroll * 0.75 + game.visualTime * (10 + row % 4)) % (height - horizon);
      const center = riverCenter(y);
      const half = riverHalfWidth(y) * 0.84;
      const drift = Math.sin(row * 8.2 + game.scroll * 0.001 + game.visualTime) * 14;
      ctx.globalAlpha = 0.25 + (row % 4) * 0.12;
      ctx.lineWidth = 0.7 + (row % 3) * 0.35;
      ctx.beginPath();
      ctx.moveTo(center - half * 0.75 + drift, y);
      ctx.quadraticCurveTo(center + drift, y + 8, center + half * 0.75 + drift * 0.3, y - 1);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(217, 249, 213, .72)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let y = horizon; y <= height + 20; y += 12) {
        const x = riverCenter(y) + side * riverHalfWidth(y);
        if (y === horizon) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(244, 255, 226, .8)';
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(217, 249, 213, .72)';
    }
  }

  function drawFinishLine() {
    const horizon = game.height * 0.16;
    const boatY = game.height * 0.77;
    const progress = Math.min(game.courseProgress / levelConfigs[game.level].distance, 1);
    const y = horizon + progress * (boatY - horizon);
    const center = riverCenter(y);
    const halfWidth = riverHalfWidth(y);
    const left = center - halfWidth + 1;
    const right = center + halfWidth - 1;
    const championship = game.level === 5;
    const tileWidth = Math.max(5, Math.min(12, halfWidth / 12));
    const stripeHeight = Math.max(3, Math.min(7, y * 0.018));
    const tiles = Math.ceil((right - left) / tileWidth);

    const rows = championship ? 3 : 2;
    for (let row = 0; row < rows; row += 1) {
      for (let tile = 0; tile < tiles; tile += 1) {
        ctx.fillStyle = championship
          ? (tile + row) % 2 === 0 ? '#ffe08a' : '#183e62'
          : (tile + row) % 2 === 0 ? '#f5f1dc' : '#173b48';
        ctx.fillRect(left + tile * tileWidth, y - stripeHeight + row * stripeHeight, tileWidth + 0.4, stripeHeight + 0.4);
      }
    }

    if (championship) {
      ctx.strokeStyle = 'rgba(255, 223, 132, .95)';
      ctx.lineWidth = 2;
      ctx.strokeRect(left, y - stripeHeight, right - left, stripeHeight * rows);
      const cupY = y - 22;
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath();
      ctx.moveTo(center - 8, cupY - 8);
      ctx.lineTo(center + 8, cupY - 8);
      ctx.lineTo(center + 6, cupY);
      ctx.quadraticCurveTo(center, cupY + 7, center - 6, cupY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(center - 8, cupY - 4, 4, -Math.PI / 2, Math.PI / 2);
      ctx.arc(center + 8, cupY - 4, 4, Math.PI / 2, -Math.PI / 2);
      ctx.moveTo(center, cupY + 5);
      ctx.lineTo(center, cupY + 10);
      ctx.moveTo(center - 5, cupY + 11);
      ctx.lineTo(center + 5, cupY + 11);
      ctx.stroke();
    }

    ctx.strokeStyle = championship ? 'rgba(255, 223, 132, .95)' : 'rgba(255, 248, 218, .72)';
    ctx.lineWidth = 1;
    for (const side of [-1, 1]) {
      const flagX = center + side * halfWidth;
      ctx.beginPath();
      ctx.moveTo(flagX, y - 2);
      ctx.lineTo(flagX, y - 17);
      ctx.stroke();
      ctx.fillStyle = championship ? '#ffe08a' : '#f4d96d';
      ctx.beginPath();
      ctx.moveTo(flagX, y - 17);
      ctx.lineTo(flagX + side * 8, y - 13);
      ctx.lineTo(flagX, y - 9);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawObstacle(obstacle) {
    const x = obstacle.x * game.width;
    const y = obstacle.y;
    const bob = Math.sin(game.elapsed * 4 + obstacle.phase) * 2;
    ctx.save();
    if (obstacle.hit) ctx.globalAlpha = 0.42;
    ctx.translate(x, y + bob);
    if (obstacle.type === 'speedBoost' || obstacle.type === 'shield' || obstacle.type === 'coinBonus') {
      const pulse = 1 + Math.sin(game.visualTime * 5 + obstacle.phase) * 0.08;
      const powerupColor = obstacle.type === 'speedBoost' ? '#71f0ee' : obstacle.type === 'shield' ? '#b5c9ff' : '#ffd76b';
      ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(4, 37, 47, .3)';
      ctx.beginPath();
      ctx.ellipse(2, 11, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = powerupColor;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 235, .85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#17434b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(obstacle.type === 'speedBoost' ? '»' : obstacle.type === 'shield' ? '◇' : '+', 0, 0);
    } else if (obstacle.type === 'coin') {
      const spin = Math.max(0.16, Math.abs(Math.cos(game.visualTime * 5 + obstacle.phase)));
      const coinWidth = 3 + spin * 6;
      ctx.fillStyle = 'rgba(7, 44, 48, .28)';
      ctx.beginPath();
      ctx.ellipse(2, 8, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      const coinGradient = ctx.createLinearGradient(0, -9, 0, 9);
      coinGradient.addColorStop(0, '#fff2a4');
      coinGradient.addColorStop(0.42, '#f4c342');
      coinGradient.addColorStop(1, '#c77a18');
      ctx.fillStyle = coinGradient;
      ctx.beginPath();
      ctx.ellipse(0, 0, coinWidth, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff0a0';
      ctx.lineWidth = 1;
      ctx.stroke();
      if (spin > 0.55) {
        ctx.strokeStyle = 'rgba(255, 255, 215, .82)';
        ctx.beginPath();
        ctx.ellipse(0, 0, coinWidth * 0.45, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (obstacle.type === 'buoy') {
      ctx.fillStyle = 'rgba(7, 44, 48, .28)';
      ctx.beginPath();
      ctx.ellipse(2, 8, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colors.buoy;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff2be';
      ctx.beginPath();
      ctx.arc(-2, -2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d99852';
      ctx.fillRect(-2, 7, 4, 7);
    } else if (obstacle.type === 'log') {
      const halfLength = obstacle.length * 0.5;
      const endRadius = obstacle.thickness * 0.5;
      ctx.fillStyle = 'rgba(6, 42, 47, .32)';
      ctx.beginPath();
      ctx.ellipse(3, endRadius * 0.65, halfLength + 2, endRadius * 0.8, obstacle.rotation, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(obstacle.rotation + Math.sin(game.elapsed * 1.7 + obstacle.phase) * 0.025);
      const woodGradient = ctx.createLinearGradient(0, -endRadius, 0, endRadius);
      woodGradient.addColorStop(0, '#c88b55');
      woodGradient.addColorStop(0.42, '#875537');
      woodGradient.addColorStop(1, '#573c31');
      ctx.fillStyle = woodGradient;
      ctx.beginPath();
      ctx.moveTo(-halfLength + endRadius, -endRadius);
      ctx.lineTo(halfLength - endRadius, -endRadius);
      ctx.arc(halfLength - endRadius, 0, endRadius, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(-halfLength + endRadius, endRadius);
      ctx.arc(-halfLength + endRadius, 0, endRadius, Math.PI / 2, Math.PI * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(69, 43, 31, .85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(231, 179, 112, .8)';
      ctx.lineWidth = 1;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * (halfLength - endRadius), 0, endRadius * 0.34, endRadius * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(64, 115, 77, .9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, -endRadius * 0.35);
      ctx.quadraticCurveTo(-3, -endRadius - 3, 4, -endRadius * 0.25);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(6, 42, 47, .35)';
      ctx.beginPath();
      ctx.ellipse(3, 7, obstacle.radius * 1.2, obstacle.radius * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#526a63';
      ctx.beginPath();
      ctx.moveTo(-obstacle.radius, 3);
      ctx.lineTo(-obstacle.radius * 0.72, -obstacle.radius * 0.55);
      ctx.lineTo(-obstacle.radius * 0.1, -obstacle.radius);
      ctx.lineTo(obstacle.radius * 0.72, -obstacle.radius * 0.62);
      ctx.lineTo(obstacle.radius, 2);
      ctx.lineTo(obstacle.radius * 0.5, obstacle.radius * 0.55);
      ctx.lineTo(-obstacle.radius * 0.6, obstacle.radius * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(183, 199, 160, .48)';
      ctx.beginPath();
      ctx.ellipse(-obstacle.radius * 0.25, -obstacle.radius * 0.45, obstacle.radius * 0.3, 2, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBoat() {
    const x = game.playerX * game.width;
    const y = game.height * 0.77 + Math.sin(game.visualTime * 3.1) * 1.8;
    const wakePulse = 0.72 + Math.sin(game.visualTime * 5.2) * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(game.playerLean * 0.2);

    if (game.powerups.shield > 0) {
      const shieldPulse = 0.52 + Math.sin(game.visualTime * 6) * 0.12;
      ctx.globalAlpha = shieldPulse;
      ctx.strokeStyle = '#bfd3ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 23 + Math.sin(game.visualTime * 4) * 2, 43 + Math.sin(game.visualTime * 4) * 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (game.powerups.boost > 0 || game.powerups.coinBonus > 0) {
      const activeColor = game.powerups.boost > 0 ? '#76ffff' : '#ffd76b';
      ctx.globalAlpha = 0.45 + Math.sin(game.visualTime * 9) * 0.15;
      ctx.strokeStyle = activeColor;
      ctx.lineWidth = game.powerups.boost > 0 ? 2 : 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 5, 19 + Math.sin(game.visualTime * 7) * 2, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (game.hitFlash > 0) {
      ctx.globalAlpha = game.hitFlash * 0.8;
      ctx.strokeStyle = '#ff8065';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 1, 21 + (1 - game.hitFlash) * 8, 36 + (1 - game.hitFlash) * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.globalAlpha = wakePulse;
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = game.powerups.boost > 0 ? 'rgba(128, 255, 255, .8)' : 'rgba(221, 255, 244, .5)';
    if (game.powerups.boost > 0) ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-8, 19);
    ctx.bezierCurveTo(-13, 30, -15 + Math.sin(game.visualTime * 2) * 3, 40, -22, 53);
    ctx.moveTo(8, 19);
    ctx.bezierCurveTo(13, 30, 15 + Math.sin(game.visualTime * 2) * 3, 40, 22, 53);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 229, .75)';
    ctx.beginPath();
    ctx.moveTo(-4, 28);
    ctx.quadraticCurveTo(-11, 39, -14, 49);
    ctx.moveTo(4, 28);
    ctx.quadraticCurveTo(11, 39, 14, 49);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(3, 43, 53, .38)';
    ctx.beginPath();
    ctx.ellipse(3, 10, 17, 31, 0, 0, Math.PI * 2);
    ctx.fill();

    const hullGradient = ctx.createLinearGradient(-16, 0, 16, 0);
    hullGradient.addColorStop(0, '#b9d9d2');
    hullGradient.addColorStop(0.24, colors.boat);
    hullGradient.addColorStop(0.72, '#fff8dc');
    hullGradient.addColorStop(1, '#93c6c5');
    ctx.fillStyle = hullGradient;
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.quadraticCurveTo(17, -17, 15, 10);
    ctx.lineTo(9, 29);
    ctx.quadraticCurveTo(0, 37, -9, 29);
    ctx.lineTo(-15, 10);
    ctx.quadraticCurveTo(-17, -17, 0, -38);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#f9ffe7';
    ctx.stroke();

    const deckGradient = ctx.createLinearGradient(0, -19, 0, 30);
    deckGradient.addColorStop(0, '#ff9a6c');
    deckGradient.addColorStop(0.18, colors.boatTrim);
    deckGradient.addColorStop(0.2, colors.boatDeck);
    deckGradient.addColorStop(1, '#087987');
    ctx.fillStyle = deckGradient;
    ctx.beginPath();
    ctx.moveTo(0, -29);
    ctx.quadraticCurveTo(12, -11, 11, 10);
    ctx.lineTo(6, 26);
    ctx.quadraticCurveTo(0, 31, -6, 26);
    ctx.lineTo(-11, 10);
    ctx.quadraticCurveTo(-12, -11, 0, -29);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 246, 215, .82)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -31);
    ctx.lineTo(0, -20);
    ctx.stroke();

    ctx.fillStyle = '#123d4d';
    ctx.beginPath();
    ctx.moveTo(-7, -15);
    ctx.quadraticCurveTo(0, -20, 7, -15);
    ctx.lineTo(8, -2);
    ctx.quadraticCurveTo(0, 2, -8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#80dce0';
    ctx.beginPath();
    ctx.moveTo(-5, -13);
    ctx.quadraticCurveTo(0, -16, 5, -13);
    ctx.lineTo(5, -7);
    ctx.lineTo(-5, -7);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 128, 101, .92)';
    ctx.beginPath();
    ctx.moveTo(-10, 13);
    ctx.lineTo(-6, 25);
    ctx.lineTo(-2, 28);
    ctx.lineTo(-6, 13);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, 13);
    ctx.lineTo(6, 25);
    ctx.lineTo(2, 28);
    ctx.lineTo(6, 13);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffd77d';
    ctx.beginPath();
    ctx.ellipse(0, -33, 2.2, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const spray = 0.55 + (Math.sin(game.visualTime * 8) + 1) * 0.18;
    ctx.globalAlpha = spray;
    ctx.fillStyle = '#f2fff0';
    for (const side of [-1, 1]) {
      const flicker = Math.sin(game.visualTime * 9 + side) * 2;
      ctx.beginPath();
      ctx.ellipse(side * (14 + flicker), 16, 2.2, 1.2, side * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(side * (17 - flicker), 22, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawOpponentBoat(opponent) {
    const boatY = game.height * 0.77 - (opponent.progress - game.courseProgress) * 1.25;
    if (boatY < game.height * 0.13 || boatY > game.height + 45) return;

    const boatX = riverCenter(boatY) + riverHalfWidth(boatY) * opponent.lane;
    const scale = Math.max(0.58, Math.min(0.98, 0.52 + boatY / game.height * 0.56));
    ctx.save();
    ctx.translate(boatX, boatY + Math.sin(game.visualTime * 3 + opponent.phase) * 1.2);
    ctx.scale(scale, scale);

    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = opponent.color;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 19);
    ctx.quadraticCurveTo(-9, 31, -13, 43);
    ctx.moveTo(5, 19);
    ctx.quadraticCurveTo(9, 31, 13, 43);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(3, 34, 48, .42)';
    ctx.beginPath();
    ctx.ellipse(2, 8, 12, 25, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f3efe0';
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.quadraticCurveTo(12, -9, 11, 9);
    ctx.lineTo(6, 23);
    ctx.quadraticCurveTo(0, 28, -6, 23);
    ctx.lineTo(-11, 9);
    ctx.quadraticCurveTo(-12, -9, 0, -28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = opponent.color;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(8, -8, 8, 8);
    ctx.lineTo(4, 18);
    ctx.quadraticCurveTo(0, 21, -4, 18);
    ctx.lineTo(-8, 8);
    ctx.quadraticCurveTo(-8, -8, 0, -22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#173c50';
    ctx.beginPath();
    ctx.roundRect(-5, -12, 10, 9, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(232, 253, 247, .8)';
    ctx.fillRect(-3, -10, 6, 2);

    ctx.fillStyle = 'rgba(6, 36, 48, .82)';
    ctx.fillRect(-11, -42, 22, 11);
    ctx.fillStyle = '#f7f4e7';
    ctx.font = '6px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opponent.code, 0, -36.5);
    ctx.restore();
  }

  function drawParticles() {
    for (const particle of game.particles) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife) * 0.55;
      ctx.fillStyle = particle.color || '#dcf4e4';
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    ctx.clearRect(0, 0, game.width, game.height);
    drawRiver();
    drawFinishLine();
    for (const obstacle of game.obstacles) drawObstacle(obstacle);
    drawParticles();
    for (const opponent of game.opponents) drawOpponentBoat(opponent);
    drawBoat();
  }

  function frame(timestamp) {
    const delta = Math.min((timestamp - (game.lastFrame || timestamp)) / 1000, 0.04);
    game.lastFrame = timestamp;
    game.visualTime += delta;
    update(delta);
    updateEngineSound(game.speed, game.state === 'running');
    render();
    requestAnimationFrame(frame);
  }

  function setSteering(key, pressed) {
    if (key === 'ArrowLeft' || key.toLowerCase() === 'a') game.keys.left = pressed;
    if (key === 'ArrowRight' || key.toLowerCase() === 'd') game.keys.right = pressed;
  }

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (['ArrowLeft', 'ArrowRight', ' '].includes(key)) event.preventDefault();
    setSteering(key, true);
    if ((key === ' ' || key === 'Enter') && game.state !== 'running') startRun();
  });
  window.addEventListener('keyup', (event) => setSteering(event.key, false));
  window.addEventListener('blur', () => { game.keys.left = false; game.keys.right = false; });
  window.addEventListener('resize', resizeCanvas);
  startButton.addEventListener('click', () => {
    if (game.state === 'complete' && game.level < 5) startRun(game.level + 1);
    else startRun(game.level);
  });
  titleStartButton.addEventListener('click', () => startRun(1));
  soundToggle.addEventListener('click', toggleSound);

  function bindTouchButton(button, direction) {
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      game.keys[direction] = true;
      button.setPointerCapture(event.pointerId);
    });
    const release = () => { game.keys[direction] = false; };
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
  }

  bindTouchButton(steerLeftButton, 'left');
  bindTouchButton(steerRightButton, 'right');

  updateSoundButton();
  resizeCanvas();
  requestAnimationFrame(frame);
})();