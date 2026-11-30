export class ButterflyAnimation {
  constructor(bgCanvasId, fgCanvasId) {
    this.bgCanvas = document.getElementById(bgCanvasId);
    this.bgCtx = this.bgCanvas.getContext('2d');
    
    this.canvas = document.getElementById(fgCanvasId);
    this.ctx = this.canvas.getContext('2d');
    
    // Core physics & position
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    
    // Animation properties
    this.time = 0;
    this.particles = [];
    
    // Fairytale Neon Tree setup (Offscreen Canvas)
    this.treeCanvas = document.createElement('canvas');
    this.treeCtx = this.treeCanvas.getContext('2d');
    
    this.currentScale = 25;
    this.isAtBottom = false;

    this.init();
    this.animate();
    
    this.isFollowingMouse = false;
    // Indice discret : halo qui pulse doucement, et bulle « Cliquez-moi » seulement au survol
    this.hintOpacity = 0;
    this.isHovering = false;
    this.hintDelay = 2.5; // secondes
    this.startTime = performance.now();
    
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('scroll', () => {
      const scrollPosition = window.scrollY + window.innerHeight;
      const maxScroll = document.documentElement.scrollHeight;
      this.isAtBottom = scrollPosition >= maxScroll - 50;
    });
    window.addEventListener('mousemove', (e) => {
      if (this.isFollowingMouse) {
        this.targetX = e.clientX;
        this.targetY = e.clientY + window.scrollY; // Adjust for scroll
      }
      
      if (!this.isFollowingMouse) {
        // Evaluate distance for pointer cursor
        const bX = this.x + Math.sin(this.time * 0.5) * 20;
        const bY = this.y + Math.cos(this.time * 0.4) * 20;
        const dist = Math.hypot(e.clientX - bX, e.clientY - bY);
        this.isHovering = dist < 80;
        document.body.style.cursor = this.isHovering ? 'pointer' : '';
      } else {
        this.isHovering = false;
        document.body.style.cursor = '';
      }
    });

    window.addEventListener('click', (e) => {
      if (!this.isFollowingMouse) {
        const bX = this.x + Math.sin(this.time * 0.5) * 20;
        const bY = this.y + Math.cos(this.time * 0.4) * 20;
        const dist = Math.hypot(e.clientX - bX, e.clientY - bY);
        if (dist < 80) {
          this.isFollowingMouse = true;
          this.targetX = e.clientX;
          this.targetY = e.clientY + window.scrollY;
          document.body.style.cursor = '';
        }
      }
    });
  }
  
  init() {
    this.resize();
    this.x = this.canvas.width * 0.15 + 40;
    this.y = this.canvas.height * 0.4;
    this.targetX = this.x;
    this.targetY = this.y + window.scrollY;
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight; // Canvas covers viewport

    this.bgCanvas.width = window.innerWidth;
    this.bgCanvas.height = window.innerHeight;
    
    this.treeCanvas.width = window.innerWidth;
    this.treeCanvas.height = window.innerHeight;
    this.generateFairytaleTree();
  }
  
  generateFairytaleTree() {
    this.treeCtx.clearRect(0, 0, this.treeCanvas.width, this.treeCanvas.height);
    
    // We will place the tree dynamically on the left side
    const treeX = this.treeCanvas.width * 0.15;
    const treeY = this.treeCanvas.height + 20; // Start slightly below screen
    const initialLength = Math.min(this.treeCanvas.height * 0.25, 220); // Keep it well proportioned
    
    this.drawBranch(treeX, treeY, initialLength, 0, 12, 0);
  }
  
  drawBranch(startX, startY, len, angle, branchWidth, generation) {
    const ctx = this.treeCtx;
    ctx.save();
    
    // Neon styling for branches
    ctx.strokeStyle = 'rgba(240, 230, 255, 0.6)'; // Very light violet-white
    ctx.shadowBlur = 15;
    ctx.shadowColor = 'rgba(160, 68, 255, 0.8)'; // Lilac neon glow
    ctx.lineWidth = branchWidth;
    ctx.lineCap = 'round';
    
    ctx.translate(startX, startY);
    ctx.rotate(angle);
    
    // Draw organically curved branch
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const curveOffset = (Math.random() > 0.5 ? 1 : -1) * (len / 5);
    ctx.quadraticCurveTo(curveOffset, -len / 2, 0, -len);
    ctx.stroke();
    
    if (generation >= 7) {
      // Draw neon leaves / magic spores 
      ctx.beginPath();
      ctx.arc(0, -len, Math.random() * 3 + 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowBlur = 25;
      ctx.shadowColor = 'rgba(160, 68, 255, 1)';
      ctx.fill();
      ctx.restore();
      return;
    }
    
    // Recursive logic for fairytale tree structure
    const numBranches = generation === 0 ? 3 : (Math.random() > 0.2 ? 2 : 1);
    for (let i = 0; i < numBranches; i++) {
        // Create an organic spread
        const newAngle = (Math.random() * 0.9 - 0.45); 
        const newLen = len * (0.7 + Math.random() * 0.15); // Naturally shrinking
        this.drawBranch(0, -len, newLen, newAngle, branchWidth * 0.7, generation + 1);
    }
    
    ctx.restore();
  }
  
  drawButterfly(x, y, angle, flap) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    
    // Futuristic glowing style
    ctx.shadowBlur = 20;
    ctx.shadowColor = 'rgba(160, 68, 255, 0.8)'; // Lilac neon glow
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; // White core
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    
    const scale = this.currentScale || 25; // Dynamic Size
    
    // Draw wings using symmetrical path
    ctx.beginPath();
    
    // Right wing
    const rightWingFlap = Math.sin(flap) * 0.5 + 0.5; // Flapping multiplier
    
    ctx.moveTo(0, 0);
    // Upper right wing
    ctx.bezierCurveTo(scale * 1.5, -scale * rightWingFlap * 1.5, scale * 2, -scale * 0.5, scale * 1.2, scale * 0.2);
    // Lower right wing
    ctx.bezierCurveTo(scale * 0.8, scale * 1.2, scale * 0.2, scale * 0.8, 0, scale * 0.5);
    
    // Left wing
    const leftWingFlap = Math.sin(flap) * 0.5 + 0.5;
    
    // Lower left wing
    ctx.bezierCurveTo(-scale * 0.2, scale * 0.8, -scale * 0.8, scale * 1.2, -scale * 1.2, scale * 0.2);
    // Upper left wing
    ctx.bezierCurveTo(-scale * 2, -scale * 0.5, -scale * 1.5, -scale * leftWingFlap * 1.5, 0, 0);
    
    ctx.closePath();
    ctx.stroke();
    
    // Fill with slight glassy transparency
    ctx.fillStyle = 'rgba(230, 230, 250, 0.2)'; // Light lilac fill
    ctx.fill();
    
    // Butterfly Body
    ctx.beginPath();
    ctx.ellipse(0, 0, 3, scale * 0.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.shadowBlur = 10;
    ctx.fill();
    
    ctx.restore();
  }
  
  updateParticles() {
    // Add new particle at butterfly tail occasionally
    if (Math.random() > 0.5) {
      this.particles.push({
        x: this.x + (Math.random() - 0.5) * 10,
        y: this.y + (Math.random() - 0.5) * 10,
        life: 1.0,
        vx: (Math.random() - 0.5) * 1,
        vy: (Math.random() - 0.5) * 1
      });
    }
    
    // Update & draw particles
    const ctx = this.ctx;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.life * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(160, 68, 255, ${p.life})`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(160, 68, 255, 0.5)';
      ctx.fill();
    }
  }
  
  drawHint(bx, by) {
    const elapsed = (performance.now() - this.startTime) / 1000;
    const idle = !this.isFollowingMouse && !this.isAtBottom && elapsed > this.hintDelay;
    const ctx = this.ctx;

    // 1. Halo : une onde lumineuse s'élargit autour du papillon toutes les ~3 secondes
    if (idle) {
      const period = 3; // secondes
      const t = (elapsed % period) / period; // 0 → 1
      if (t < 0.6) {
        const p = t / 0.6;
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, this.currentScale * (1.2 + p * 1.6), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(160, 68, 255, ${0.35 * (1 - p)})`;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(160, 68, 255, 0.5)';
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Bulle « Cliquez-moi ! » uniquement quand la souris survole le papillon
    this.hintOpacity += ((idle && this.isHovering ? 1 : 0) - this.hintOpacity) * 0.15;
    if (this.hintOpacity < 0.01) return;

    const text = 'Cliquez-moi !';
    ctx.save();
    ctx.globalAlpha = this.hintOpacity;
    ctx.font = '600 13px Inter, system-ui, sans-serif';
    const padX = 12;
    const w = ctx.measureText(text).width + padX * 2;
    const h = 28;
    const x = bx - w / 2;
    const y = by - this.currentScale * 2.4 - h;

    ctx.shadowBlur = 16;
    ctx.shadowColor = 'rgba(160, 68, 255, 0.45)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.strokeStyle = 'rgba(160, 68, 255, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const r = h / 2;
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(bx - 6, y + h - 0.5);
    ctx.lineTo(bx, y + h + 7);
    ctx.lineTo(bx + 6, y + h - 0.5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fill();

    ctx.fillStyle = '#7b2cbf';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx, y + h / 2 + 0.5);
    ctx.restore();
  }

  animate() {
    this.time += 0.1;
    
    // Clear both canvases
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.bgCtx.clearRect(0, 0, this.bgCanvas.width, this.bgCanvas.height);
    
    // Draw the static fairytale neon tree in the background canvas
    this.bgCtx.drawImage(this.treeCanvas, 0, 0);
    
    let currentTargetX = this.targetX;
    let currentTargetY = this.targetY - window.scrollY;
    
    let targetScale = 25;
    let floatMultiplier = 1;

    if (this.isAtBottom) {
      // Rest on top right of contact card
      targetScale = 30; // Slightly bigger but resting size
      floatMultiplier = 0.3; // Very little movement when landed

      const contactPanel = document.getElementById('contact-panel');
      if (contactPanel) {
        const rect = contactPanel.getBoundingClientRect();
        // Placed exactly on the top edge, avoiding text completely
        currentTargetX = rect.right - 40;
        currentTargetY = rect.top;
      } else {
        currentTargetX = this.canvas.width * 0.8;
        currentTargetY = this.canvas.height * 0.6;
      }
    } else if (!this.isFollowingMouse) {
      currentTargetX = this.canvas.width * 0.15 + 40; // Resting on tree branch
      currentTargetY = this.canvas.height * 0.4;
    }

    this.currentScale += (targetScale - this.currentScale) * 0.05;

    // Butterfly seeks target with easing
    const dx = currentTargetX - this.x;
    const dy = currentTargetY - this.y;
    
    this.x += dx * 0.02;
    this.y += dy * 0.02;
    
    // Add floating organic movement
    const floatX = Math.sin(this.time * 0.5) * 20 * floatMultiplier;
    const floatY = Math.cos(this.time * 0.4) * 20 * floatMultiplier;
    
    // Calculate angle based on movement direction
    let angle = Math.atan2(dy, dx) + Math.PI / 2;
    
    // Logic for resting (either on tree or on contact panel)
    const isRestingMode = (!this.isFollowingMouse || this.isAtBottom);
    const hasLanded = isRestingMode && Math.abs(dx) < 2 && Math.abs(dy) < 2;

    if (hasLanded) {
      angle = Math.PI / 4; // Slight tilt when cleanly landed
    }
    
    // Z-index management: background when flying over the site (to not hide texts), 
    // foreground only when at the bottom of the page resting on the contact container.
    if (this.isAtBottom) {
      this.canvas.style.zIndex = '10';
    } else {
      this.canvas.style.zIndex = '-1';
    }
    
    // Fast flap when flying to target, slow flap when landed
    const flapSpeed = hasLanded ? this.time * 0.5 : this.time * 2;

    this.updateParticles();
    this.drawButterfly(this.x + floatX, this.y + floatY, angle, flapSpeed);
    this.drawHint(this.x + floatX, this.y + floatY);
    
    requestAnimationFrame(() => this.animate());
  }
}
