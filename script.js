(() => {
  const canvas = document.querySelector('#game-canvas');
  const ctx = canvas.getContext('2d');
  const titleScreen = document.querySelector('#title-screen');
  const titleStartButton = document.querySelector('#title-start-button');
  const message = document.querySelector('#game-message');
  const startButton = document.querySelector('#start-button');
  const statusLabel = document.querySelector('#status-label');
  const distanceLabel = document.querySelector('#distance');
  const speedLabel = document.querySelector('#speed');
  const bestLabel = document.querySelector('#best');
  const messageKicker = document.querySelector('#message-kicker');
  const messageTitle = document.querySelector('#message-title');
  const messageCopy = document.querySelector('#message-copy');
  const steerLeftButton = document.querySelector('#steer-left');
  const steerRightButton = document.querySelector('#steer-right');

  const game = {
    width: 0,
    height: 0,
    pixelRatio: 1,
    state: 'ready',
    lastFrame: 0,
    elapsed: 0,
    distance: 0,
    scroll: 0,
    spawnTimer: 0,
    playerX: 0.5,
    playerLean: 0,
    obstacles: [],
    particles: [],
    keys: { left: false, right: false },
    best: readBest()
  };

  const colors = {
    bank: '#38735c',
    bankLight: '#64895b',
    water: '#287d78',
    waterLight: '#38948a',
    foam: 'rgba(202, 234, 204, .22)',
    boat: '#f3e5c4',
    boatShadow: '#123e41',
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

  function saveBest() {
    try {
      localStorage.setItem('boat-sprint-best', String(game.best));
    } catch {
      // The run still works when storage is unavailable.
    }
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
    return game.width * (0.5 + Math.sin(y * 0.0033 + time * 0.0006) * 0.09 + Math.sin(y * 0.006 + time * 0.00032) * 0.035);
  }

  function riverHalfWidth(y) {
    return game.width * (0.37 + Math.sin(y * 0.0027 + game.scroll * 0.00035) * 0.035);
  }

  function makeObstacle() {
    const y = -34;
    const center = riverCenter(y);
    const halfWidth = riverHalfWidth(y) * 0.82;
    const offset = (Math.random() * 1.5 - 0.75) * halfWidth;
    const buoy = Math.random() < 0.31;
    game.obstacles.push({
      x: (center + offset) / game.width,
      y,
      radius: buoy ? 10 : 12 + Math.random() * 7,
      type: buoy ? 'buoy' : 'rock',
      phase: Math.random() * Math.PI * 2,
      collected: false
    });
  }

  function startRun() {
    game.state = 'running';
    game.elapsed = 0;
    game.distance = 0;
    game.scroll = 0;
    game.spawnTimer = 1.8;
    game.playerX = 0.5;
    game.playerLean = 0;
    game.obstacles = [];
    game.particles = [];
    titleScreen.classList.add('is-hidden');
    distanceLabel.textContent = '0';
    speedLabel.textContent = '18';
    statusLabel.textContent = 'ON THE WATER';
    message.classList.add('is-hidden');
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

  function addWake(x, y, amount = 4) {
    for (let index = 0; index < amount; index += 1) {
      game.particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + Math.random() * 8,
        vx: (Math.random() - 0.5) * 22,
        vy: 20 + Math.random() * 35,
        life: 0.3 + Math.random() * 0.35,
        maxLife: 0.65,
        size: 1 + Math.random() * 2
      });
    }
  }

  function update(delta) {
    if (game.state !== 'running') return;
    game.elapsed += delta;
    const speed = Math.min(18 + game.elapsed * 0.34, 34);
    game.distance += speed * delta * 1.8;
    game.scroll += speed * delta * 48;

    const steering = Number(game.keys.right) - Number(game.keys.left);
    game.playerLean += (steering - game.playerLean) * Math.min(delta * 9, 1);
    game.playerX += steering * delta * (0.5 + speed * 0.012);
    game.playerX = Math.max(0.08, Math.min(0.92, game.playerX));

    game.spawnTimer -= delta;
    if (game.spawnTimer <= 0) {
      makeObstacle();
      game.spawnTimer = Math.max(0.52, 0.95 - game.elapsed * 0.008) + Math.random() * 0.36;
    }

    const boatY = game.height * 0.77;
    const boatX = game.playerX * game.width;
    for (const obstacle of game.obstacles) {
      obstacle.y += speed * delta * 43;
      const obstacleX = obstacle.x * game.width;
      if (obstacle.type === 'buoy' && !obstacle.collected && Math.abs(obstacle.y - boatY) < 23 && Math.abs(obstacleX - boatX) < 23) {
        obstacle.collected = true;
        game.distance += 45;
        addWake(obstacleX, obstacle.y, 12);
      } else if (obstacle.type === 'rock' && Math.abs(obstacle.y - boatY) < obstacle.radius + 9 && Math.abs(obstacleX - boatX) < obstacle.radius + 12) {
        endRun();
        break;
      }
    }
    game.obstacles = game.obstacles.filter((obstacle) => obstacle.y < game.height + 45 && !obstacle.collected);

    if (Math.random() < delta * 20) addWake(boatX, boatY + 20, 1);
    for (const particle of game.particles) {
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.life -= delta;
    }
    game.particles = game.particles.filter((particle) => particle.life > 0);
    distanceLabel.textContent = String(Math.floor(game.distance));
    speedLabel.textContent = String(Math.round(speed));
  }

  function drawRiver() {
    const { width, height } = game;
    ctx.fillStyle = colors.bank;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = colors.bankLight;
    for (let index = 0; index < 34; index += 1) {
      const x = (index * 97 + 21) % width;
      const y = (index * 131 + game.scroll * 0.22) % height;
      ctx.globalAlpha = 0.11 + (index % 3) * 0.04;
      ctx.beginPath();
      ctx.ellipse(x, y, 2 + index % 4, 1.5, index, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.beginPath();
    for (let y = -20; y <= height + 20; y += 12) {
      const x = riverCenter(y) - riverHalfWidth(y);
      if (y === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let y = height + 20; y >= -20; y -= 12) {
      ctx.lineTo(riverCenter(y) + riverHalfWidth(y), y);
    }
    ctx.closePath();
    ctx.fillStyle = colors.water;
    ctx.fill();

    ctx.save();
    ctx.clip();
    const waterGradient = ctx.createLinearGradient(0, 0, width, height);
    waterGradient.addColorStop(0, 'rgba(81, 178, 154, .2)');
    waterGradient.addColorStop(0.5, 'rgba(12, 73, 79, .05)');
    waterGradient.addColorStop(1, 'rgba(18, 91, 82, .22)');
    ctx.fillStyle = waterGradient;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = colors.foam;
    ctx.lineWidth = 1;
    for (let row = 0; row < 18; row += 1) {
      const y = (row * 61 + game.scroll * 0.75) % height;
      const center = riverCenter(y);
      const half = riverHalfWidth(y) * 0.84;
      const drift = Math.sin(row * 8.2 + game.scroll * 0.001) * 14;
      ctx.beginPath();
      ctx.moveTo(center - half + drift, y);
      ctx.quadraticCurveTo(center + drift, y + 7, center + half + drift * 0.3, y - 1);
      ctx.stroke();
    }
    ctx.restore();

    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(207, 222, 158, .7)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let y = -20; y <= height + 20; y += 12) {
        const x = riverCenter(y) + side * riverHalfWidth(y);
        if (y === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawObstacle(obstacle) {
    const x = obstacle.x * game.width;
    const y = obstacle.y;
    const bob = Math.sin(game.elapsed * 4 + obstacle.phase) * 2;
    ctx.save();
    ctx.translate(x, y + bob);
    if (obstacle.type === 'buoy') {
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
    const y = game.height * 0.77;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(game.playerLean * 0.16);
    ctx.fillStyle = 'rgba(4, 39, 43, .35)';
    ctx.beginPath();
    ctx.ellipse(3, 12, 17, 31, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = colors.boat;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.quadraticCurveTo(13, -14, 13, 7);
    ctx.lineTo(7, 24);
    ctx.quadraticCurveTo(0, 30, -7, 24);
    ctx.lineTo(-13, 7);
    ctx.quadraticCurveTo(-13, -14, 0, -30);
    ctx.fill();

    ctx.fillStyle = '#d1ad72';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(7, -5);
    ctx.lineTo(5, 10);
    ctx.lineTo(-5, 10);
    ctx.lineTo(-7, -5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = colors.boatShadow;
    ctx.fillRect(-5, -3, 10, 8);
    ctx.fillStyle = '#d7f0cb';
    ctx.fillRect(-4, -2, 8, 2);
    ctx.restore();
  }

  function drawParticles() {
    for (const particle of game.particles) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife) * 0.55;
      ctx.fillStyle = '#dcf4e4';
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    ctx.clearRect(0, 0, game.width, game.height);
    drawRiver();
    for (const obstacle of game.obstacles) drawObstacle(obstacle);
    drawParticles();
    drawBoat();
  }

  function frame(timestamp) {
    const delta = Math.min((timestamp - (game.lastFrame || timestamp)) / 1000, 0.04);
    game.lastFrame = timestamp;
    update(delta);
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
  startButton.addEventListener('click', startRun);
  titleStartButton.addEventListener('click', startRun);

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

  resizeCanvas();
  requestAnimationFrame(frame);
})();