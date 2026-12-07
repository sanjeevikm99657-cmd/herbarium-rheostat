(function () {
  "use strict";

  const Herbarium = (window.Herbarium = window.Herbarium || {});

  const W = 1280;
  const H = 720;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function buildLaneGeometry(laneDef) {
    const pts = laneDef.points;
    const segments = [];
    let totalLength = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      segments.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, len, startDist: totalLength });
      totalLength += len;
    }
    return {
      id: laneDef.id,
      name: laneDef.name,
      flora: laneDef.flora,
      color: laneDef.color,
      points: pts,
      segments,
      totalLength,
      spawnInterval: laneDef.spawnInterval,
      spawnTimer: laneDef.initialTimer,
      intakeBlocked: false,
      intakeBlockTimer: 0,
      beltOffset: 0
    };
  }

  function sampleLanePoint(lane, dist) {
    const d = clamp(dist, 0, lane.totalLength);
    for (const seg of lane.segments) {
      if (d <= seg.startDist + seg.len || seg === lane.segments[lane.segments.length - 1]) {
        const local = seg.len > 0 ? clamp((d - seg.startDist) / seg.len, 0, 1) : 0;
        return {
          x: seg.ax + (seg.bx - seg.ax) * local,
          y: seg.ay + (seg.by - seg.ay) * local
        };
      }
    }
    const last = lane.points[lane.points.length - 1];
    return { x: last.x, y: last.y };
  }

  function findLaneDistanceForPoint(lane, px, py) {
    let bestDistAlong = 0;
    let bestSq = Infinity;
    for (const seg of lane.segments) {
      const dx = seg.bx - seg.ax;
      const dy = seg.by - seg.ay;
      const lenSq = dx * dx + dy * dy;
      const t = lenSq > 0 ? clamp(((px - seg.ax) * dx + (py - seg.ay) * dy) / lenSq, 0, 1) : 0;
      const cx = seg.ax + dx * t;
      const cy = seg.ay + dy * t;
      const sq = (px - cx) * (px - cx) + (py - cy) * (py - cy);
      if (sq < bestSq) {
        bestSq = sq;
        bestDistAlong = seg.startDist + seg.len * t;
      }
    }
    return bestDistAlong;
  }

  class HerbariumGame {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.renderer = new Herbarium.Renderer(this.canvas);

      // Overlays & UI controls
      this.menuOverlay = document.getElementById("menu-overlay");
      this.pauseOverlay = document.getElementById("pause-overlay");
      this.resultOverlay = document.getElementById("result-overlay");
      this.levelCardsContainer = document.getElementById("level-cards");

      this.btnPlaySelected = document.getElementById("btn-play-selected");
      this.btnToggleMuteMenu = document.getElementById("btn-toggle-mute-menu");
      this.btnResume = document.getElementById("btn-resume");
      this.btnPauseRestart = document.getElementById("btn-pause-restart");
      this.btnPauseMenu = document.getElementById("btn-pause-menu");
      this.btnResultNext = document.getElementById("btn-result-next");
      this.btnResultRetry = document.getElementById("btn-result-retry");
      this.btnResultMenu = document.getElementById("btn-result-menu");

      this.selectedMenuLevelIdx = 0;
      this.clearedLevels = this._loadClearedLevels();

      this.state = {
        mode: "MENU", // MENU | PLAYING | PAUSED | LEVEL_WIN | GAME_OVER
        levelIndex: 0,
        level: null,
        elapsed: 0,
        delivered: 0,
        contamination: 0,
        peakAlert: 0,
        peakContamination: 0,
        lanes: [],
        crossings: [],
        rheostats: [],
        sentries: [],
        spores: [],
        sporesActive: false,
        specimens: [],
        nextSpecimenId: 1,
        ripples: [],
        particles: [],
        dangerPairs: [],
        selectedRheostatId: 0,
        draggingRheostatId: null,
        dragLastX: 0,
        dragLastY: 0,
        rippleCooldown: 0,
        bannerMessage: "",
        bannerTimer: 0,
        keys: {}
      };

      this._resizeCanvas();
      this._bindEvents();
      this._renderLevelCards();
      this._syncOverlays();

      this.lastFrameTime = performance.now();
      requestAnimationFrame((ts) => this._loop(ts));
    }

    _loadClearedLevels() {
      try {
        const raw = localStorage.getItem("herbarium_rheostat_cleared");
        return raw ? JSON.parse(raw) : {};
      } catch (_err) {
        return {};
      }
    }

    _saveClearedLevel(levelId) {
      this.clearedLevels[String(levelId)] = true;
      try {
        localStorage.setItem("herbarium_rheostat_cleared", JSON.stringify(this.clearedLevels));
      } catch (_err) {
        // Ignore storage unavailability.
      }
    }

    _resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(W * dpr);
      this.canvas.height = Math.round(H * dpr);
      this.renderer.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _canvasCoords(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) * W) / rect.width,
        y: ((clientY - rect.top) * H) / rect.height
      };
    }

    _bindEvents() {
      window.addEventListener("resize", () => this._resizeCanvas());

      this.btnPlaySelected.addEventListener("click", () => {
        Herbarium.audio.unlock();
        this.startLevel(this.selectedMenuLevelIdx);
      });

      this.btnToggleMuteMenu.addEventListener("click", () => {
        const muted = Herbarium.audio.toggleMute();
        this.btnToggleMuteMenu.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
      });

      this.btnResume.addEventListener("click", () => this.togglePause(false));
      this.btnPauseRestart.addEventListener("click", () => this.restartLevel());
      this.btnPauseMenu.addEventListener("click", () => this.openMenu());

      this.btnResultNext.addEventListener("click", () => {
        if (this.state.levelIndex + 1 < Herbarium.LEVELS.length) {
          this.startLevel(this.state.levelIndex + 1);
        } else {
          this.openMenu();
        }
      });
      this.btnResultRetry.addEventListener("click", () => this.restartLevel());
      this.btnResultMenu.addEventListener("click", () => this.openMenu());

      // Keyboard input
      window.addEventListener("keydown", (e) => {
        if (e.key === "Shift") this.state.keys.Shift = true;
        this.state.keys[e.code] = true;

        if (e.code === "KeyM") {
          const muted = Herbarium.audio.toggleMute();
          this.btnToggleMuteMenu.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
          return;
        }

        if (e.code === "KeyR" && this.state.mode !== "MENU") {
          e.preventDefault();
          this.restartLevel();
          return;
        }

        if (e.code === "Space" && (this.state.mode === "PLAYING" || this.state.mode === "PAUSED")) {
          e.preventDefault();
          this.togglePause();
          return;
        }

        if (e.code === "Escape" && (this.state.mode === "PLAYING" || this.state.mode === "PAUSED")) {
          this.togglePause();
          return;
        }

        if (this.state.mode !== "PLAYING") return;
        Herbarium.audio.unlock();

        // Select rheostats with keys 1-4
        const digitMap = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 };
        if (e.code in digitMap) {
          const idx = digitMap[e.code];
          if (idx < this.state.rheostats.length) {
            this.state.selectedRheostatId = idx;
          }
        }

        if (e.code === "Tab") {
          e.preventDefault();
          this.state.selectedRheostatId = (this.state.selectedRheostatId + 1) % this.state.rheostats.length;
        }
      });

      window.addEventListener("keyup", (e) => {
        if (e.key === "Shift") this.state.keys.Shift = false;
        this.state.keys[e.code] = false;
      });

      window.addEventListener("blur", () => {
        this.state.keys = {};
        this.state.draggingRheostatId = null;
      });

      // Mouse input on canvas
      this.canvas.addEventListener("mousedown", (e) => {
        Herbarium.audio.unlock();
        if (this.state.mode !== "PLAYING") return;

        const pt = this._canvasCoords(e.clientX, e.clientY);

        // Check top HUD buttons first
        for (const btn of this.renderer.hudButtons) {
          if (pt.x >= btn.x && pt.x <= btn.x + btn.w && pt.y >= btn.y && pt.y <= btn.y + btn.h) {
            if (btn.id === "mute") {
              const muted = Herbarium.audio.toggleMute();
              this.btnToggleMuteMenu.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
            } else if (btn.id === "restart") {
              this.restartLevel();
            } else if (btn.id === "menu") {
              this.openMenu();
            }
            return;
          }
        }

        // Check rheostat dials
        for (const r of this.state.rheostats) {
          if (Math.hypot(pt.x - r.x, pt.y - r.y) <= 58) {
            this.state.selectedRheostatId = r.id;
            this.state.draggingRheostatId = r.id;
            this.state.dragLastX = pt.x;
            this.state.dragLastY = pt.y;
            return;
          }
        }
      });

      window.addEventListener("mousemove", (e) => {
        if (this.state.mode !== "PLAYING" || this.state.draggingRheostatId === null) return;
        const pt = this._canvasCoords(e.clientX, e.clientY);
        const r = this.state.rheostats[this.state.draggingRheostatId];
        if (!r) return;

        const dx = pt.x - this.state.dragLastX;
        const dy = pt.y - this.state.dragLastY;
        this.state.dragLastX = pt.x;
        this.state.dragLastY = pt.y;

        // Dragging right or up increases speed; left or down decreases speed.
        const sensitivity = this.state.keys.Shift ? 0.005 : 0.011;
        const delta = (dx - dy * 0.85) * sensitivity;
        if (Math.abs(delta) > 0.0001) {
          this._adjustRheostat(r, delta, 1 / 60);
        }
      });

      window.addEventListener("mouseup", () => {
        this.state.draggingRheostatId = null;
      });

      this.canvas.addEventListener(
        "wheel",
        (e) => {
          if (this.state.mode !== "PLAYING") return;
          e.preventDefault();
          Herbarium.audio.unlock();

          const pt = this._canvasCoords(e.clientX, e.clientY);
          let target = this.state.rheostats[this.state.selectedRheostatId];
          for (const r of this.state.rheostats) {
            if (Math.hypot(pt.x - r.x, pt.y - r.y) <= 64) {
              target = r;
              this.state.selectedRheostatId = r.id;
              break;
            }
          }
          if (!target) return;

          const step = this.state.keys.Shift ? 0.06 : 0.14;
          const delta = e.deltaY < 0 ? step : -step;
          this._adjustRheostat(target, delta, 1 / 40);
        },
        { passive: false }
      );
    }

    _renderLevelCards() {
      this.levelCardsContainer.innerHTML = "";
      Herbarium.LEVELS.forEach((lvl, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "level-card" + (idx === this.selectedMenuLevelIdx ? " selected" : "");
        const cleared = Boolean(this.clearedLevels[String(lvl.id)]);
        card.innerHTML =
          (cleared ? '<span class="lvl-clear">CLEARED</span>' : "") +
          '<div class="lvl-num">WING ' +
          lvl.id +
          "</div>" +
          '<div class="lvl-name">' +
          lvl.name +
          "</div>" +
          '<div class="lvl-desc">' +
          lvl.cardDesc +
          "</div>" +
          '<div class="lvl-meta">' +
          lvl.rheostats.length +
          " Rheostats · " +
          lvl.sentries.length +
          (lvl.sentries.length === 1 ? " Sentry" : " Sentries") +
          " · Goal: " +
          lvl.targetDeliveries +
          "</div>";

        card.addEventListener("click", () => {
          this.selectedMenuLevelIdx = idx;
          this._renderLevelCards();
        });
        card.addEventListener("dblclick", () => {
          Herbarium.audio.unlock();
          this.startLevel(idx);
        });
        this.levelCardsContainer.appendChild(card);
      });
    }

    _syncOverlays() {
      const m = this.state.mode;
      this.menuOverlay.classList.toggle("visible", m === "MENU");
      this.pauseOverlay.classList.toggle("visible", m === "PAUSED");
      this.resultOverlay.classList.toggle("visible", m === "LEVEL_WIN" || m === "GAME_OVER");
    }

    openMenu() {
      this.state.mode = "MENU";
      this.state.draggingRheostatId = null;
      this._renderLevelCards();
      this._syncOverlays();
    }

    togglePause(forcePause) {
      if (this.state.mode !== "PLAYING" && this.state.mode !== "PAUSED") return;
      const nextPaused = forcePause !== undefined ? forcePause : this.state.mode === "PLAYING";
      this.state.mode = nextPaused ? "PAUSED" : "PLAYING";
      this.state.draggingRheostatId = null;
      this._syncOverlays();
    }

    restartLevel() {
      this.startLevel(this.state.levelIndex);
    }

    startLevel(levelIdx) {
      const lvl = Herbarium.LEVELS[clamp(levelIdx, 0, Herbarium.LEVELS.length - 1)];
      const lanes = lvl.lanes.map(buildLaneGeometry);

      const crossings = lvl.crossings.map((c) => {
        const laneDistances = {};
        for (const lid of c.lanes) {
          laneDistances[lid] = findLaneDistanceForPoint(lanes[lid], c.x, c.y);
        }
        return {
          id: c.id,
          label: c.label,
          x: c.x,
          y: c.y,
          lanes: c.lanes.slice(),
          laneDistances,
          riskLevel: 0
        };
      });

      const rheostats = lvl.rheostats.map((r) => ({
        ...r,
        speed: r.initialSpeed,
        sporeCoated: false
      }));

      const sentries = lvl.sentries.map((s) => ({
        ...s,
        x: s.startX,
        alert: 0,
        scanning: false,
        effectiveRadius: s.hearingRadius,
        pauseCooldown: s.pauseEvery || 0,
        pauseTimer: 0
      }));

      const spores = lvl.spores.map((sp) => ({
        ...sp,
        baseY: sp.y,
        phase: sp.startPhase,
        x: (sp.minX + sp.maxX) * 0.5,
        y: sp.y
      }));

      this.state = {
        ...this.state,
        mode: "PLAYING",
        levelIndex: levelIdx,
        level: lvl,
        elapsed: 0,
        delivered: 0,
        contamination: 0,
        peakAlert: 0,
        peakContamination: 0,
        lanes,
        crossings,
        rheostats,
        sentries,
        spores,
        sporesActive: lvl.sporeStartDelay <= 0,
        specimens: [],
        nextSpecimenId: 1,
        ripples: [],
        particles: [],
        dangerPairs: [],
        selectedRheostatId: 0,
        draggingRheostatId: null,
        rippleCooldown: 0,
        bannerMessage: "",
        bannerTimer: 0
      };

      this._syncOverlays();
    }

    _adjustRheostat(r, delta, dt) {
      const prev = r.speed;
      r.speed = clamp(r.speed + delta, r.minSpeed, r.maxSpeed);
      const actualDelta = Math.abs(r.speed - prev);
      if (actualDelta <= 0.0001) return;

      const speedNorm = (r.speed - r.minSpeed) / (r.maxSpeed - r.minSpeed);
      Herbarium.audio.playDialTurn(speedNorm, r.sporeCoated);

      // Spore contamination spike if adjusting while coated
      if (r.sporeCoated && this.state.sporesActive) {
        this.state.contamination = clamp(this.state.contamination + actualDelta * 44, 0, 100);
        this.state.bannerMessage = "SPORE STATIC! Wait for spore clouds to clear " + r.name + "!";
        this.state.bannerTimer = 2.0;
        this._spawnParticles(r.x, r.y, "#4ff5dc", 5, 65);
      }

      // Acoustic ripple emission
      const noiseAmount = actualDelta * (r.sporeCoated && this.state.sporesActive ? 68 : 26);

      if (this.state.rippleCooldown <= 0) {
        this.state.rippleCooldown = 0.11;
        this.state.ripples.push({
          x: r.x,
          y: r.y,
          startR: 38,
          endR: r.sporeCoated ? 250 : 175 + Math.min(80, (actualDelta / Math.max(dt, 0.01)) * 32),
          age: 0,
          maxAge: 0.55,
          color: r.sporeCoated ? "#4ff5dc" : r.color,
          lineWidth: r.sporeCoated ? 2.8 : 2
        });
      }

      // Check proximity to each patrolling sentry
      for (const s of this.state.sentries) {
        const dist = Math.hypot(r.x - s.x, r.y - s.y);
        if (dist <= s.effectiveRadius) {
          const proximity = 1 - (dist / s.effectiveRadius) * 0.72;
          const scanMult = s.scanning ? 1.35 : 1.0;
          const added = noiseAmount * proximity * s.sensitivity * scanMult;
          s.alert = clamp(s.alert + added, 0, 100);
          if (s.alert > 40) {
            Herbarium.audio.playSentryStir();
          }
        }
      }
    }

    _spawnParticles(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.6;
        const spd = speed * (0.4 + Math.random() * 0.8);
        this.state.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 2 + Math.random() * 2.5,
          color,
          age: 0,
          maxAge: 0.45 + Math.random() * 0.3
        });
      }
    }

    _loop(ts) {
      const dt = Math.min((ts - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = ts;

      if (this.state.mode === "PLAYING") {
        this._update(dt);
      }
      this.renderer.render(this.state);
      requestAnimationFrame((nextTs) => this._loop(nextTs));
    }

    _update(dt) {
      const st = this.state;
      const lvl = st.level;
      st.elapsed += dt;
      st.rippleCooldown = Math.max(0, st.rippleCooldown - dt);
      if (st.bannerTimer > 0) st.bannerTimer = Math.max(0, st.bannerTimer - dt);

      // Trigger spore-drift start banner in Level 1
      if (!st.sporesActive && st.elapsed >= lvl.sporeStartDelay) {
        st.sporesActive = true;
        st.bannerMessage = "SPORE-DRIFT CYCLING ACTIVE — Do not turn dials inside teal spore clouds!";
        st.bannerTimer = 4.2;
      }

      // Keyboard continuous rheostat adjustment
      const activeR = st.rheostats[st.selectedRheostatId];
      if (activeR) {
        let dir = 0;
        if (st.keys.KeyD || st.keys.ArrowRight || st.keys.KeyW || st.keys.ArrowUp || st.keys.KeyE) dir += 1;
        if (st.keys.KeyA || st.keys.ArrowLeft || st.keys.KeyS || st.keys.ArrowDown || st.keys.KeyQ) dir -= 1;
        if (dir !== 0) {
          const turnRate = st.keys.Shift ? 0.44 : 1.05;
          this._adjustRheostat(activeR, dir * turnRate * dt, dt);
        }
      }

      // Update spore clouds & dial coating
      for (const r of st.rheostats) r.sporeCoated = false;
      if (st.sporesActive) {
        for (const sp of st.spores) {
          sp.phase += sp.cycleSpeed * dt;
          const t = 0.5 + 0.5 * Math.sin(sp.phase);
          sp.x = sp.minX + (sp.maxX - sp.minX) * t;
          sp.y = sp.baseY + Math.sin(sp.phase * 2.1) * sp.driftYAmplitude;

          for (const r of st.rheostats) {
            if (Math.hypot(r.x - sp.x, r.y - sp.y) <= sp.radius + 26) {
              r.sporeCoated = true;
            }
          }
        }
      }

      // Passive contamination decay when not turning coated dials
      st.contamination = Math.max(0, st.contamination - 3.2 * dt);

      // Update patrolling sentries
      for (const s of st.sentries) {
        if (s.pauseEvery > 0) {
          if (s.scanning) {
            s.pauseTimer -= dt;
            if (s.pauseTimer <= 0) {
              s.scanning = false;
              s.pauseCooldown = s.pauseEvery;
            }
          } else {
            s.pauseCooldown -= dt;
            if (s.pauseCooldown <= 0) {
              s.scanning = true;
              s.pauseTimer = s.pauseDuration;
              Herbarium.audio.playSentryScan();
            }
          }
        }

        if (!s.scanning) {
          s.x += s.dir * s.speed * dt;
          if (s.x >= s.maxX) {
            s.x = s.maxX;
            s.dir = -1;
          } else if (s.x <= s.minX) {
            s.x = s.minX;
            s.dir = 1;
          }
        }

        s.effectiveRadius = s.hearingRadius + (s.scanning ? 45 : 0);
        const decayRate = s.scanning ? 4.2 : 11.5;
        s.alert = Math.max(0, s.alert - decayRate * dt);

        st.peakAlert = Math.max(st.peakAlert, s.alert);
        if (s.alert >= 100) {
          this._triggerLoss(s.name + " woke up from acoustic disturbance!");
          return;
        }
      }

      st.peakContamination = Math.max(st.peakContamination, st.contamination);
      if (st.contamination >= 100) {
        this._triggerLoss("Spore-drift contamination reached critical saturation!");
        return;
      }

      // Update lanes, conveyor belt animation & specimen spawns
      for (const lane of st.lanes) {
        const rheo = st.rheostats[lane.id];
        const lanePxSpeed = lvl.baseConveyorSpeed * rheo.speed;
        lane.beltOffset = (lane.beltOffset + lanePxSpeed * dt) % 22;

        // Only continue spawning if we still need specimens beyond active + delivered
        const activeOnTrack = st.specimens.length;
        const remainingNeeded = lvl.targetDeliveries - st.delivered;
        if (remainingNeeded > activeOnTrack || lane.intakeBlocked) {
          lane.spawnTimer -= dt;

          if (lane.spawnTimer <= 0) {
            const tooClose = st.specimens.some((sp) => sp.laneId === lane.id && sp.dist < 56);
            if (tooClose) {
              lane.intakeBlocked = true;
              lane.intakeBlockTimer += dt;
              if (lane.intakeBlockTimer >= 1.8) {
                this._triggerLoss("Intake backup collision on " + lane.name + "!");
                return;
              }
            } else {
              lane.intakeBlocked = false;
              lane.intakeBlockTimer = 0;
              lane.spawnTimer = lane.spawnInterval;
              const startPt = lane.points[0];
              st.specimens.push({
                id: st.nextSpecimenId++,
                laneId: lane.id,
                flora: lane.flora,
                color: lane.color,
                dist: 0,
                x: startPt.x,
                y: startPt.y,
                inDanger: false
              });
            }
          }
        } else {
          lane.intakeBlocked = false;
          lane.intakeBlockTimer = 0;
        }
      }

      // Move specimens along lanes & handle vault deliveries
      const surviving = [];
      for (const sp of st.specimens) {
        const lane = st.lanes[sp.laneId];
        const rheo = st.rheostats[sp.laneId];
        const lanePxSpeed = lvl.baseConveyorSpeed * rheo.speed;
        sp.dist += lanePxSpeed * dt;
        sp.inDanger = false;

        if (sp.dist >= lane.totalLength) {
          st.delivered += 1;
          Herbarium.audio.playDelivered();
          const exitPt = lane.points[lane.points.length - 1];
          this._spawnParticles(exitPt.x, exitPt.y, lane.color, 8, 70);
        } else {
          const pos = sampleLanePoint(lane, sp.dist);
          sp.x = pos.x;
          sp.y = pos.y;
          surviving.push(sp);
        }
      }
      st.specimens = surviving;

      // Check victory
      if (st.delivered >= lvl.targetDeliveries) {
        this._triggerWin();
        return;
      }

      // Check actual sprite collisions
      for (let i = 0; i < st.specimens.length; i++) {
        for (let j = i + 1; j < st.specimens.length; j++) {
          const a = st.specimens[i];
          const b = st.specimens[j];
          const sameLane = a.laneId === b.laneId;
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if ((sameLane && Math.abs(a.dist - b.dist) < 42) || (!sameLane && dist < 34)) {
            this._spawnParticles((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, "#ff6b6b", 18, 120);
            Herbarium.audio.playCrash();
            this._triggerLoss("Specimen glass collision between " + st.lanes[a.laneId].name + " and " + st.lanes[b.laneId].name + "!");
            return;
          }
        }
      }

      // Compute predictive crossing collision warnings
      st.dangerPairs = [];
      for (const c of st.crossings) {
        c.riskLevel = 0;
        const approaching = [];

        for (const sp of st.specimens) {
          if (!(sp.laneId in c.laneDistances)) continue;
          const crossDist = c.laneDistances[sp.laneId];
          if (sp.dist > crossDist + 24) continue;
          const remain = Math.max(0, crossDist - sp.dist);
          const speed = Math.max(10, lvl.baseConveyorSpeed * st.rheostats[sp.laneId].speed);
          const eta = remain / speed;
          if (eta <= 4.5) {
            approaching.push({ sp, eta });
          }
        }

        for (let i = 0; i < approaching.length; i++) {
          for (let j = i + 1; j < approaching.length; j++) {
            const p1 = approaching[i];
            const p2 = approaching[j];
            if (p1.sp.laneId === p2.sp.laneId) continue;
            const etaDiff = Math.abs(p1.eta - p2.eta);
            if (etaDiff < 0.85 && Math.min(p1.eta, p2.eta) < 3.6) {
              const risk = clamp(1 - etaDiff / 0.85, 0.3, 1);
              c.riskLevel = Math.max(c.riskLevel, risk);
              p1.sp.inDanger = true;
              p2.sp.inDanger = true;
              st.dangerPairs.push({ a: p1.sp, b: p2.sp });
            }
          }
        }
      }

      // Update ripples & particles
      st.ripples = st.ripples.filter((rp) => {
        rp.age += dt;
        return rp.age < rp.maxAge;
      });
      st.particles = st.particles.filter((p) => {
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        return p.age < p.maxAge;
      });
    }

    _triggerWin() {
      const st = this.state;
      st.mode = "LEVEL_WIN";
      st.draggingRheostatId = null;
      this._saveClearedLevel(st.level.id);
      Herbarium.audio.playLevelWin();

      const isFinal = st.levelIndex + 1 >= Herbarium.LEVELS.length;
      document.getElementById("result-eyebrow").textContent = isFinal ? "CAMPAIGN COMPLETE" : "WING STABILIZED";
      document.getElementById("result-title").textContent = isFinal
        ? "GRAND HERBARIUM SECURED"
        : st.level.name + " Cleared!";
      document.getElementById("result-reason").textContent = isFinal
        ? "All four conservatory wings stabilized without waking the acoustic wardens."
        : "All " + st.level.targetDeliveries + " botanical specimens routed safely into the vault.";

      this._populateStats();
      this.btnResultNext.classList.toggle("hidden", isFinal);
      this.btnResultNext.textContent = "NEXT WING";
      this._syncOverlays();
    }

    _triggerLoss(reason) {
      const st = this.state;
      st.mode = "GAME_OVER";
      st.draggingRheostatId = null;
      Herbarium.audio.playFailAlarm();

      document.getElementById("result-eyebrow").textContent = "CONSERVATORY BREACH";
      document.getElementById("result-title").textContent = "CONTAINMENT FAILED";
      document.getElementById("result-reason").textContent = reason;

      this._populateStats();
      this.btnResultNext.classList.add("hidden");
      this._syncOverlays();
    }

    _populateStats() {
      const st = this.state;
      const statsEl = document.getElementById("result-stats");
      statsEl.innerHTML =
        '<div class="stat-box"><div class="stat-label">Delivered</div><div class="stat-val">' +
        st.delivered +
        " / " +
        st.level.targetDeliveries +
        "</div></div>" +
        '<div class="stat-box"><div class="stat-label">Shift Time</div><div class="stat-val">' +
        st.elapsed.toFixed(1) +
        "s</div></div>" +
        '<div class="stat-box"><div class="stat-label">Peak Alert</div><div class="stat-val">' +
        Math.round(st.peakAlert) +
        "%</div></div>" +
        '<div class="stat-box"><div class="stat-label">Peak Spores</div><div class="stat-val">' +
        Math.round(st.peakContamination) +
        "%</div></div>";
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    Herbarium.game = new HerbariumGame();
  });
})();
