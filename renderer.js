(function () {
  "use strict";

  const Herbarium = (window.Herbarium = window.Herbarium || {});

  const W = 1280;
  const H = 720;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawPressedFlora(ctx, flora, x, y, scale, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha !== undefined ? alpha : 1;

    if (flora === "fern") {
      ctx.strokeStyle = "#7ff2b4";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.quadraticCurveTo(2, 0, 0, -15);
      ctx.stroke();
      for (let i = -10; i <= 8; i += 4.5) {
        const span = 11 - Math.abs(i + 2) * 0.55;
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.quadraticCurveTo(-span * 0.6, i - 2, -span, i - 4);
        ctx.moveTo(0, i);
        ctx.quadraticCurveTo(span * 0.6, i - 2, span, i - 4);
        ctx.stroke();
      }
    } else if (flora === "lotus") {
      ctx.fillStyle = "rgba(244, 198, 102, 0.38)";
      ctx.strokeStyle = "#f7cf78";
      ctx.lineWidth = 1.8;
      for (let a = -2; a <= 2; a++) {
        ctx.save();
        ctx.rotate(a * 0.34);
        ctx.beginPath();
        ctx.moveTo(0, 11);
        ctx.quadraticCurveTo(6, -1, 0, -14);
        ctx.quadraticCurveTo(-6, -1, 0, 11);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (flora === "orchid") {
      ctx.fillStyle = "rgba(212, 139, 255, 0.32)";
      ctx.strokeStyle = "#dfb0ff";
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -8, 4.2, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#ffe6a3";
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Mandrake root silhouette
      ctx.fillStyle = "rgba(255, 140, 107, 0.3)";
      ctx.strokeStyle = "#ffaa8f";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 2, 5.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3, 9);
      ctx.lineTo(-7, 15);
      ctx.moveTo(3, 9);
      ctx.lineTo(7, 15);
      ctx.moveTo(0, -6);
      ctx.lineTo(-6, -13);
      ctx.moveTo(0, -6);
      ctx.lineTo(0, -15);
      ctx.moveTo(0, -6);
      ctx.lineTo(6, -13);
      ctx.stroke();
    }

    ctx.restore();
  }

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.hudButtons = [];
      this.bgDecor = this._buildBgDecor();
    }

    _buildBgDecor() {
      const motes = [];
      for (let i = 0; i < 36; i++) {
        motes.push({
          x: ((i * 197) % (W - 80)) + 40,
          y: ((i * 131) % 560) + 70,
          r: 1 + (i % 3) * 0.7,
          speed: 6 + (i % 5) * 3,
          phase: i * 0.8
        });
      }
      return { motes };
    }

    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.clearRect(0, 0, W, H);

      this._drawConservatoryBackground(ctx, state);
      this._drawConduits(ctx, state);
      this._drawLanes(ctx, state);
      this._drawWalkway(ctx, state);
      this._drawCrossings(ctx, state);
      this._drawSpecimens(ctx, state);
      this._drawSentries(ctx, state);
      this._drawRheostats(ctx, state);
      this._drawSporeClouds(ctx, state);
      this._drawRipplesAndParticles(ctx, state);
      this._drawTopHud(ctx, state);
      this._drawBottomBar(ctx, state);

      ctx.restore();
    }

    _drawConservatoryBackground(ctx, state) {
      const grad = ctx.createLinearGradient(0, 58, 0, 652);
      grad.addColorStop(0, "#0b1a16");
      grad.addColorStop(0.5, "#10251f");
      grad.addColorStop(1, "#091512");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Glasshouse arched skylight ribs
      ctx.save();
      ctx.strokeStyle = "rgba(116, 178, 146, 0.08)";
      ctx.lineWidth = 2;
      for (let x = 80; x <= 1200; x += 140) {
        ctx.beginPath();
        ctx.moveTo(x, 58);
        ctx.lineTo(x, 652);
        ctx.stroke();
      }
      for (let y = 110; y <= 620; y += 90) {
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(1240, y);
        ctx.stroke();
      }
      // Subtle ironwork arch curve across top of bay
      ctx.strokeStyle = "rgba(224, 179, 99, 0.12)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, 360);
      ctx.quadraticCurveTo(640, 20, 1240, 360);
      ctx.stroke();
      ctx.restore();

      // Conservatory wing framing columns
      ctx.fillStyle = "#12211d";
      ctx.fillRect(0, 58, 42, 594);
      ctx.fillRect(W - 42, 58, 42, 594);
      ctx.strokeStyle = "rgba(166, 124, 55, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(42, 58, W - 84, 594);

      // Ambient botanical dust motes
      const t = state.elapsed || 0;
      ctx.fillStyle = "rgba(180, 245, 205, 0.16)";
      for (const m of this.bgDecor.motes) {
        const mx = m.x + Math.sin(t * 0.4 + m.phase) * 14;
        const my = m.y + Math.cos(t * 0.3 + m.phase) * 10;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Zone labels (subtle brass stencil)
      ctx.fillStyle = "rgba(224, 179, 99, 0.35)";
      ctx.font = "700 10px 'Segoe UI', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("NORTH CONVEYOR GALLERY", 56, 78);
      ctx.fillText("SOUTH RHEOSTAT BENCH", 56, 464);
    }

    _drawConduits(ctx, state) {
      if (!state.level) return;
      const t = state.elapsed;

      for (const r of state.rheostats) {
        const lane = state.lanes[r.laneId];
        const intake = lane.points[0];
        const isSelected = state.selectedRheostatId === r.id;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(r.x, r.y - 42);
        ctx.lineTo(r.x, 444);
        ctx.lineTo(intake.x - 18, 444);
        ctx.lineTo(intake.x - 18, intake.y);
        ctx.lineTo(intake.x, intake.y);

        ctx.strokeStyle = isSelected ? r.color : "rgba(166, 124, 55, 0.35)";
        ctx.lineWidth = isSelected ? 4 : 3;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -t * (25 + r.speed * 45);
        ctx.stroke();
        ctx.restore();
      }
    }

    _drawLanes(ctx, state) {
      if (!state.lanes) return;

      for (const lane of state.lanes) {
        const rheo = state.rheostats[lane.id];
        const speed = rheo ? rheo.speed : 1;
        const pts = lane.points;

        // Outer brass rail bed
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(18, 36, 30, 0.95)";
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();

        // Brass track border
        ctx.strokeStyle = "rgba(166, 124, 55, 0.55)";
        ctx.lineWidth = 18;
        ctx.stroke();

        // Dark belt inner groove
        ctx.strokeStyle = "#10211c";
        ctx.lineWidth = 13;
        ctx.stroke();

        // Animated directional conveyor chevrons / rollers
        ctx.strokeStyle = lane.color;
        ctx.globalAlpha = 0.55 + Math.min(0.4, speed * 0.18);
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 15]);
        ctx.lineDashOffset = -lane.beltOffset;
        ctx.stroke();
        ctx.restore();

        // Intake Port (Left)
        const start = pts[0];
        const backedUp = lane.intakeBlocked;
        ctx.save();
        ctx.translate(start.x - 12, start.y);
        roundRect(ctx, -28, -20, 38, 40, 7);
        ctx.fillStyle = backedUp ? "rgba(120, 26, 26, 0.92)" : "#152b24";
        ctx.fill();
        ctx.strokeStyle = backedUp ? "#ff5d5d" : lane.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Next spawn countdown arc
        const spawnProgress = clamp(1 - lane.spawnTimer / lane.spawnInterval, 0, 1);
        ctx.beginPath();
        ctx.arc(-9, 0, 11, -Math.PI / 2, -Math.PI / 2 + spawnProgress * Math.PI * 2);
        ctx.strokeStyle = backedUp ? "#ff8b8b" : "#eef6f0";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = "#e6efe9";
        ctx.font = "700 9px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(backedUp ? "FULL" : "IN", -9, 3.5);
        ctx.restore();

        // Exit Vault Chute (Right)
        const end = pts[pts.length - 1];
        ctx.save();
        ctx.translate(end.x + 12, end.y);
        roundRect(ctx, -10, -20, 38, 40, 7);
        ctx.fillStyle = "#163128";
        ctx.fill();
        ctx.strokeStyle = lane.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#c8f5dc";
        ctx.font = "700 9px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText("VAULT", 9, 3.5);
        ctx.restore();
      }
    }

    _drawWalkway(ctx, state) {
      if (!state.level) return;
      const wy = state.level.walkwayY;
      const top = wy - 33;
      const h = 66;

      // Stone walkway slab
      const grad = ctx.createLinearGradient(0, top, 0, top + h);
      grad.addColorStop(0, "#1c2724");
      grad.addColorStop(0.5, "#253430");
      grad.addColorStop(1, "#18221f");
      ctx.fillStyle = grad;
      ctx.fillRect(42, top, W - 84, h);

      // Mosaic tile seams
      ctx.strokeStyle = "rgba(224, 179, 99, 0.14)";
      ctx.lineWidth = 1;
      for (let x = 70; x < W - 50; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, top + 6);
        ctx.lineTo(x, top + h - 6);
        ctx.stroke();
      }

      // Brass border rails
      ctx.strokeStyle = "rgba(224, 179, 99, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(42, top);
      ctx.lineTo(W - 42, top);
      ctx.moveTo(42, top + h);
      ctx.lineTo(W - 42, top + h);
      ctx.stroke();

      ctx.fillStyle = "rgba(224, 179, 99, 0.42)";
      ctx.font = "700 10px 'Segoe UI', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("CENTRAL WALKWAY · SOUND-SENSITIVE PATROL", 56, top + 14);
    }

    _drawCrossings(ctx, state) {
      if (!state.crossings) return;
      const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 8);

      for (const c of state.crossings) {
        ctx.save();
        ctx.translate(c.x, c.y);

        if (c.riskLevel > 0.6) {
          // High collision danger halo
          ctx.beginPath();
          ctx.arc(0, 0, 32 + pulse * 7, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 72, 72, 0.22)";
          ctx.fill();
          ctx.strokeStyle = "#ff5d5d";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (c.riskLevel > 0.15) {
          ctx.beginPath();
          ctx.arc(0, 0, 29 + pulse * 4, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(244, 184, 70, 0.16)";
          ctx.fill();
          ctx.strokeStyle = "#f2b84b";
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Brass junction hub
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fillStyle = "#162d26";
        ctx.fill();
        ctx.strokeStyle = c.riskLevel > 0.6 ? "#ff7b7b" : c.riskLevel > 0.15 ? "#f5c465" : "#67d89f";
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.fillStyle = c.riskLevel > 0.6 ? "#ffd1d1" : "#d9f3e4";
        ctx.font = "700 8.5px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(c.label, 0, 3);

        if (c.riskLevel > 0.5) {
          ctx.fillStyle = "#ff8585";
          ctx.font = "700 10px Consolas, monospace";
          ctx.fillText("COLLISION RISK", 0, -28);
        }

        ctx.restore();
      }

      // Draw danger tether lines between colliding-course specimen pairs
      if (state.dangerPairs) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 95, 95, 0.75)";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        for (const pair of state.dangerPairs) {
          ctx.beginPath();
          ctx.moveTo(pair.a.x, pair.a.y);
          ctx.lineTo(pair.b.x, pair.b.y);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    _drawSpecimens(ctx, state) {
      if (!state.specimens) return;

      for (const s of state.specimens) {
        const bob = Math.sin(state.elapsed * 4 + s.id) * 1.4;
        ctx.save();
        ctx.translate(s.x, s.y + bob);

        // Soft glow
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.fillStyle = s.inDanger ? "rgba(255, 93, 93, 0.25)" : "rgba(100, 230, 165, 0.12)";
        ctx.fill();

        // Brass carriage base
        roundRect(ctx, -16, -16, 32, 32, 9);
        ctx.fillStyle = "#1a352c";
        ctx.fill();
        ctx.strokeStyle = s.inDanger ? "#ff6b6b" : s.color;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Glass dome sheen
        ctx.beginPath();
        ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(220, 255, 240, 0.08)";
        ctx.fill();

        drawPressedFlora(ctx, s.flora, 0, 0, 0.68, 0.95);

        ctx.restore();
      }
    }

    _drawSentries(ctx, state) {
      if (!state.sentries) return;

      for (const s of state.sentries) {
        const effRadius = s.effectiveRadius;
        const alertRatio = clamp(s.alert / 100, 0, 1);

        ctx.save();
        ctx.translate(s.x, s.y);

        // Hearing radius ring
        ctx.beginPath();
        ctx.arc(0, 0, effRadius, 0, Math.PI * 2);
        ctx.fillStyle = s.scanning
          ? "rgba(245, 196, 81, 0.09)"
          : alertRatio > 0.5
          ? "rgba(255, 93, 93, 0.09)"
          : "rgba(130, 220, 180, 0.045)";
        ctx.fill();
        ctx.strokeStyle = s.scanning
          ? "rgba(245, 196, 81, 0.55)"
          : alertRatio > 0.5
          ? "rgba(255, 93, 93, 0.55)"
          : "rgba(130, 220, 180, 0.24)";
        ctx.lineWidth = s.scanning ? 2 : 1.3;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Sentry chassis (clockwork acoustic warden)
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fillStyle = "#221c16";
        ctx.fill();
        ctx.strokeStyle = alertRatio > 0.65 ? "#ff5d5d" : s.scanning ? "#f5c451" : "#c49645";
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Acoustic ear-cones
        ctx.fillStyle = s.scanning ? "#ffd86b" : "#9c7230";
        ctx.beginPath();
        ctx.ellipse(-21, -5, 5, 10, -0.2, 0, Math.PI * 2);
        ctx.ellipse(21, -5, 5, 10, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Glowing eye / acoustic core
        ctx.beginPath();
        ctx.arc(s.dir * 5, -2, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = alertRatio > 0.65 ? "#ff5d5d" : s.scanning ? "#ffcf54" : "#67e0a3";
        ctx.fill();

        // Alert progress arc above sentry
        if (s.alert > 1) {
          ctx.beginPath();
          ctx.arc(0, 0, 28, -Math.PI / 2, -Math.PI / 2 + alertRatio * Math.PI * 2);
          ctx.strokeStyle = alertRatio > 0.65 ? "#ff5d5d" : "#f5c451";
          ctx.lineWidth = 3.5;
          ctx.stroke();
        }

        // Status tag
        const statusText =
          alertRatio > 0.7
            ? "WAKING!"
            : s.scanning
            ? "LISTENING"
            : alertRatio > 0.2
            ? "STIRRING"
            : s.name.toUpperCase();
        ctx.fillStyle = alertRatio > 0.7 ? "#ff9494" : s.scanning ? "#ffe082" : "#cfe3d7";
        ctx.font = "700 10px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(statusText + (s.alert >= 5 ? " " + Math.round(s.alert) + "%" : ""), 0, -34);

        ctx.restore();
      }
    }

    _drawRheostats(ctx, state) {
      if (!state.rheostats) return;
      const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 9);

      for (const r of state.rheostats) {
        const isSelected = state.selectedRheostatId === r.id;
        const isDragging = state.draggingRheostatId === r.id;
        const speedNorm = clamp((r.speed - r.minSpeed) / (r.maxSpeed - r.minSpeed), 0, 1);
        const startAng = Math.PI * 0.75;
        const endAng = Math.PI * 2.25;
        const needleAng = startAng + speedNorm * (endAng - startAng);

        ctx.save();
        ctx.translate(r.x, r.y);

        // Selected or hovered halo
        if (isSelected || isDragging) {
          ctx.beginPath();
          ctx.arc(0, 0, 56, 0, Math.PI * 2);
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = isDragging ? 0.85 : 0.45;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Spore contamination risk warning ring
        if (r.sporeCoated) {
          ctx.beginPath();
          ctx.arc(0, 0, 52 + pulse * 5, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(63, 230, 207, 0.16)";
          ctx.fill();
          ctx.strokeStyle = "#4ff5dc";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }

        // Brass pedestal housing
        ctx.beginPath();
        ctx.arc(0, 0, 46, 0, Math.PI * 2);
        ctx.fillStyle = "#1b2823";
        ctx.fill();
        ctx.strokeStyle = isSelected ? "#f3c978" : "#9c7432";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Glass dial interior
        ctx.beginPath();
        ctx.arc(0, 0, 39, 0, Math.PI * 2);
        const glassGrad = ctx.createRadialGradient(-8, -10, 4, 0, 0, 40);
        glassGrad.addColorStop(0, "rgba(42, 84, 68, 0.9)");
        glassGrad.addColorStop(1, "rgba(11, 24, 20, 0.98)");
        ctx.fillStyle = glassGrad;
        ctx.fill();

        // Pressed flora inside the rheostat glass
        drawPressedFlora(ctx, r.flora, 0, 0, 1.05, 0.65);

        // Background gauge track
        ctx.beginPath();
        ctx.arc(0, 0, 33, startAng, endAng);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.stroke();

        // Active speed gauge arc
        ctx.beginPath();
        ctx.arc(0, 0, 33, startAng, needleAng);
        ctx.strokeStyle = r.sporeCoated ? "#4ff5dc" : r.color;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.stroke();

        // Nominal 1.0x notch
        const nomNorm = clamp((1.0 - r.minSpeed) / (r.maxSpeed - r.minSpeed), 0, 1);
        const nomAng = startAng + nomNorm * (endAng - startAng);
        ctx.beginPath();
        ctx.moveTo(Math.cos(nomAng) * 26, Math.sin(nomAng) * 26);
        ctx.lineTo(Math.cos(nomAng) * 38, Math.sin(nomAng) * 38);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Brass pointer needle
        ctx.save();
        ctx.rotate(needleAng);
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(29, 0);
        ctx.strokeStyle = "#f9e0a6";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.restore();

        // Center brass cap
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = "#e0b363";
        ctx.fill();

        // Key badge [1]..[4]
        roundRect(ctx, -12, -59, 24, 18, 5);
        ctx.fillStyle = isSelected ? "#e0b363" : "#182d26";
        ctx.fill();
        ctx.strokeStyle = "#e0b363";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = isSelected ? "#140e05" : "#f5e3ba";
        ctx.font = "700 11px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(r.keyLabel, 0, -46.5);

        // Speed readout & label below dial
        ctx.fillStyle = r.sporeCoated ? "#6ffae5" : "#eef6f0";
        ctx.font = "700 13px Consolas, monospace";
        ctx.fillText(r.speed.toFixed(2) + "x", 0, 63);

        ctx.fillStyle = r.sporeCoated ? "#4ff5dc" : "#a9c2b5";
        ctx.font = "700 10.5px 'Segoe UI', sans-serif";
        ctx.fillText(r.sporeCoated ? "SPORE RISK — WAIT!" : r.name.toUpperCase(), 0, 78);

        ctx.restore();
      }
    }

    _drawSporeClouds(ctx, state) {
      if (!state.spores || !state.sporesActive) return;

      for (const sp of state.spores) {
        // Subtle wind track line
        ctx.save();
        ctx.strokeStyle = "rgba(63, 230, 207, 0.14)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.moveTo(sp.minX, sp.baseY);
        ctx.lineTo(sp.maxX, sp.baseY);
        ctx.stroke();
        ctx.restore();

        // Multi-lobed glowing spore cloud
        ctx.save();
        ctx.translate(sp.x, sp.y);
        const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, sp.radius);
        grad.addColorStop(0, "rgba(63, 230, 207, 0.36)");
        grad.addColorStop(0.55, "rgba(167, 107, 255, 0.22)");
        grad.addColorStop(1, "rgba(63, 230, 207, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, sp.radius, 0, Math.PI * 2);
        ctx.fill();

        // Swirling spore motes inside cloud
        for (let i = 0; i < 10; i++) {
          const ang = state.elapsed * 1.4 + i * 0.628;
          const dist = (0.28 + 0.52 * ((i * 37) % 10) / 10) * sp.radius;
          const mx = Math.cos(ang) * dist;
          const my = Math.sin(ang * 1.2) * dist * 0.72;
          ctx.beginPath();
          ctx.arc(mx, my, 2 + (i % 2), 0, Math.PI * 2);
          ctx.fillStyle = i % 2 === 0 ? "rgba(110, 255, 228, 0.72)" : "rgba(202, 156, 255, 0.72)";
          ctx.fill();
        }

        ctx.restore();
      }
    }

    _drawRipplesAndParticles(ctx, state) {
      for (const rp of state.ripples) {
        const progress = rp.age / rp.maxAge;
        const radius = rp.startR + (rp.endR - rp.startR) * progress;
        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = (1 - progress) * 0.7;
        ctx.lineWidth = rp.lineWidth || 2;
        ctx.stroke();
        ctx.restore();
      }

      for (const p of state.particles) {
        const alpha = clamp(1 - p.age / p.maxAge, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawTopHud(ctx, state) {
      ctx.fillStyle = "rgba(10, 21, 18, 0.94)";
      ctx.fillRect(0, 0, W, 58);
      ctx.strokeStyle = "rgba(166, 124, 55, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 58);
      ctx.lineTo(W, 58);
      ctx.stroke();

      if (!state.level) return;

      // Left: Level Title
      ctx.textAlign = "left";
      ctx.fillStyle = "#e0b363";
      ctx.font = "700 10px 'Segoe UI', sans-serif";
      ctx.fillText("WING " + state.level.id + " OF 4 · " + state.level.subtitle.toUpperCase(), 20, 20);
      ctx.fillStyle = "#f4ecda";
      ctx.font = "700 18px Georgia, serif";
      ctx.fillText(state.level.name, 20, 43);

      // Center gauges: Delivered, Contamination, Max Sentry Alert
      this._drawGauge(ctx, 340, 12, 195, 34, "SPECIMENS DELIVERED", state.delivered + " / " + state.level.targetDeliveries, state.delivered / state.level.targetDeliveries, "#57d698");

      const contamRatio = clamp(state.contamination / 100, 0, 1);
      const contamColor = contamRatio > 0.7 ? "#ff5d5d" : contamRatio > 0.35 ? "#4ff5dc" : "#38bda9";
      this._drawGauge(ctx, 555, 12, 195, 34, "SPORE CONTAMINATION", Math.round(state.contamination) + "%", contamRatio, contamColor);

      const maxAlert = state.sentries.reduce((m, s) => Math.max(m, s.alert), 0);
      const alertRatio = clamp(maxAlert / 100, 0, 1);
      const alertColor = alertRatio > 0.68 ? "#ff5d5d" : alertRatio > 0.35 ? "#f5c451" : "#67d89f";
      this._drawGauge(ctx, 770, 12, 195, 34, "SENTRY WAKEFULNESS", Math.round(maxAlert) + "%", alertRatio, alertColor);

      // Right: Interactive Canvas HUD Buttons
      this.hudButtons = [];
      const btns = [
        { id: "mute", label: Herbarium.audio.muted ? "SOUND: OFF" : "SOUND: ON", x: 992, y: 13, w: 94, h: 32 },
        { id: "restart", label: "RESTART", x: 1094, y: 13, w: 82, h: 32 },
        { id: "menu", label: "WINGS", x: 1184, y: 13, w: 76, h: 32 }
      ];

      for (const b of btns) {
        this.hudButtons.push(b);
        roundRect(ctx, b.x, b.y, b.w, b.h, 6);
        ctx.fillStyle = "rgba(25, 50, 42, 0.9)";
        ctx.fill();
        ctx.strokeStyle = "rgba(224, 179, 99, 0.55)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = "#efe7d3";
        ctx.font = "700 10.5px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(b.label, b.x + b.w / 2, b.y + 20);
      }
    }

    _drawGauge(ctx, x, y, w, h, label, valueText, ratio, barColor) {
      roundRect(ctx, x, y, w, h, 7);
      ctx.fillStyle = "rgba(18, 36, 30, 0.95)";
      ctx.fill();
      ctx.strokeStyle = "rgba(166, 124, 55, 0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#9ab5a8";
      ctx.font = "700 9.5px 'Segoe UI', sans-serif";
      ctx.fillText(label, x + 10, y + 13);

      ctx.textAlign = "right";
      ctx.fillStyle = "#f4ecda";
      ctx.font = "700 12px Consolas, monospace";
      ctx.fillText(valueText, x + w - 10, y + 14);

      // Bar track
      roundRect(ctx, x + 10, y + 21, w - 20, 7, 3.5);
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fill();

      const fillW = Math.max(0, (w - 20) * clamp(ratio, 0, 1));
      if (fillW > 0) {
        roundRect(ctx, x + 10, y + 21, fillW, 7, 3.5);
        ctx.fillStyle = barColor;
        ctx.fill();
      }
    }

    _drawBottomBar(ctx, state) {
      ctx.fillStyle = "rgba(8, 17, 14, 0.95)";
      ctx.fillRect(0, 652, W, 68);
      ctx.strokeStyle = "rgba(166, 124, 55, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 652);
      ctx.lineTo(W, 652);
      ctx.stroke();

      // Active hint / emergency banner
      let bannerText = "Controls: Drag dials, scroll wheel, or press [1-4] + [A/D] (hold Shift for silent fine-tune).";
      let bannerColor = "#cde2d6";

      if (state.bannerMessage && state.bannerTimer > 0) {
        bannerText = state.bannerMessage;
        bannerColor = "#ffe28a";
      } else if (state.level && state.level.tutorialHints) {
        for (const h of state.level.tutorialHints) {
          if (state.elapsed <= h.until) {
            bannerText = h.text;
            bannerColor = "#a8f3cb";
            break;
          }
        }
      }

      ctx.textAlign = "left";
      ctx.fillStyle = "#e0b363";
      ctx.font = "700 10px 'Segoe UI', sans-serif";
      ctx.fillText("CONSERVATORY TELEMETRY", 22, 673);

      ctx.fillStyle = bannerColor;
      ctx.font = "600 13.5px 'Segoe UI', sans-serif";
      ctx.fillText(bannerText, 22, 696);

      // Right controls summary
      ctx.textAlign = "right";
      ctx.fillStyle = "#95b2a4";
      ctx.font = "600 11.5px Consolas, monospace";
      const quietHint = state.keys.Shift ? "QUIET MODE ACTIVE" : "[Shift] Quiet Turn  ·  [Space] Pause  ·  [R] Restart";
      ctx.fillText(quietHint, W - 22, 692);
    }
  }

  Herbarium.Renderer = Renderer;
})();
