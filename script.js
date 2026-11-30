const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ==========================================
// 1. SCROLL PROGRESS BAR, TIMELINE LINE & ACTIVE NAV
// ==========================================
const scrollProgress = document.getElementById('scroll-progress');
const timelineContainer = document.getElementById('timeline-container');
const timelineProgressLine = document.getElementById('timeline-progress-line');
const timelineDots = document.querySelectorAll('.timeline-dot');
const navLinks = document.querySelectorAll('.nav-link');
const sections = ['philosophy', 'projects', 'timeline', 'toolkit', 'contact'];

function handleScrollEffects() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progressPercent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
  if (scrollProgress) {
    scrollProgress.style.width = `${progressPercent}%`;
  }

  // Active Section Spy
  let currentSection = '';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.42 && rect.bottom >= 140) {
        currentSection = id;
      }
    }
  });

  navLinks.forEach(link => {
    if (link.dataset.section === currentSection) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Scroll-Driven Timeline Progress Line
  if (timelineContainer && timelineProgressLine) {
    const rect = timelineContainer.getBoundingClientRect();
    const triggerPoint = window.innerHeight * 0.65;
    const filledPx = Math.min(rect.height, Math.max(0, triggerPoint - rect.top));
    timelineProgressLine.style.height = `${filledPx}px`;

    timelineDots.forEach(dot => {
      const dotRect = dot.getBoundingClientRect();
      if (dotRect.top <= triggerPoint) {
        dot.classList.remove('bg-zinc-700');
        dot.classList.add('bg-crimson-bright', 'shadow-[0_0_15px_#FF2A5F]');
      } else {
        dot.classList.add('bg-zinc-700');
        dot.classList.remove('bg-crimson-bright', 'shadow-[0_0_15px_#FF2A5F]');
      }
    });
  }
}

window.addEventListener('scroll', handleScrollEffects, { passive: true });
window.addEventListener('load', handleScrollEffects);

// ==========================================
// 2. INTERACTIVE CONSTELLATION PARTICLE CANVAS IN HERO
// ==========================================
(function initHeroCanvas() {
  if (prefersReducedMotion) return;
  const canvas = document.getElementById('hero-canvas');
  const heroSection = document.getElementById('hero');
  if (!canvas || !heroSection) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let particles = [];
  const mouse = { x: -9999, y: -9999, radius: 135 };

  function resizeCanvas() {
    const rect = heroSection.getBoundingClientRect();
    width = canvas.width = rect.width;
    height = canvas.height = rect.height;
    createParticles();
  }

  function createParticles() {
    const count = Math.min(68, Math.max(28, Math.floor((width * height) / 16500)));
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        size: Math.random() * 1.8 + 1,
        isCrimson: Math.random() < 0.32
      });
    }
  }

  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  }, { passive: true });

  heroSection.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  function animateParticles() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Subtle Mouse Repulsion
      const dxMouse = p.x - mouse.x;
      const dyMouse = p.y - mouse.y;
      const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
      if (distMouse < mouse.radius && distMouse > 0) {
        const force = (mouse.radius - distMouse) / mouse.radius;
        p.x += (dxMouse / distMouse) * force * 2.2;
        p.y += (dyMouse / distMouse) * force * 2.2;
      }

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      // Draw Node
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.isCrimson ? 'rgba(255, 42, 95, 0.75)' : 'rgba(161, 161, 170, 0.35)';
      ctx.fill();

      // Draw Connection Lines
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const alpha = (1 - dist / 120) * 0.22;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = (p.isCrimson || p2.isCrimson)
            ? `rgba(225, 29, 72, ${alpha * 1.35})`
            : `rgba(113, 113, 122, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // Draw Mouse Cursor Constellation Link
      if (distMouse < 160) {
        const alpha = (1 - distMouse / 160) * 0.45;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(255, 42, 95, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    requestAnimationFrame(animateParticles);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  animateParticles();
})();

// ==========================================
// 3. DYNAMIC CYCLING ENGINEERING FOCUS SUBTITLE
// ==========================================
(function initDynamicRole() {
  const roleEl = document.getElementById('dynamic-role');
  if (!roleEl || prefersReducedMotion) return;

  const phrases = [
    "Full-Stack Web Systems",
    "SSLCommerz Payment Flows",
    "Interactive Frontend UI",
    "Secure Auth & MySQL APIs",
    "Autonomous Robotics Logic"
  ];
  let phraseIdx = 0;
  let charIdx = phrases[0].length;
  let isDeleting = true;

  function tick() {
    const current = phrases[phraseIdx];
    if (isDeleting) {
      charIdx--;
      roleEl.textContent = current.substring(0, charIdx);
      if (charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 32);
    } else {
      charIdx++;
      roleEl.textContent = current.substring(0, charIdx);
      if (charIdx === current.length) {
        isDeleting = true;
        setTimeout(tick, 2200);
        return;
      }
      setTimeout(tick, 55);
    }
  }
  setTimeout(tick, 2400);
})();

// ==========================================
// 4. MAGNETIC BUTTONS, SPOTLIGHT BORDER & 3D TILT CARDS
// ==========================================
if (!prefersReducedMotion) {
  document.querySelectorAll('.magnetic-btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate3d(${x * 0.22}px, ${y * 0.25}px, 0)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate3d(0, 0, 0)';
    });
  });

  document.querySelectorAll('.spotlight-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      if (card.classList.contains('tilt-card') && window.innerWidth >= 768) {
        const rotateX = ((y / rect.height) - 0.5) * -6;
        const rotateY = ((x / rect.width) - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, -3px, 0)`;
      }
    });
    card.addEventListener('mouseleave', () => {
      if (card.classList.contains('tilt-card')) {
        card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
      }
    });
  });
}

// ==========================================
// 5. LIVE EXECUTABLE TERMINAL IN HERO
// ==========================================
const terminalOutput = document.getElementById('terminal-output');
const terminalForm = document.getElementById('terminal-form');
const terminalInput = document.getElementById('terminal-input');

const terminalResponses = {
  whoami: [
    `<span class="text-white font-semibold">Galib Hasan Rafe</span> — 4th-Year CSE Student @ University of Scholars`,
    `<span class="text-zinc-400">Location: Dhaka, Bangladesh | Role: Full-Stack &amp; Frontend Developer</span>`
  ],
  projects: [
    `<span class="text-crimson-bright">[01] HAMBA.com</span> — Full-Stack E-Commerce + bcryptjs + SSLCommerz Sandbox`,
    `<span class="text-crimson-bright">[02] Line Following Robot</span> — Embedded C/C++ + IR Sensor Array + PWM`,
    `<span class="text-crimson-bright">[03] 3D Racing Prototype</span> — WebGL/Three.js Arcade Physics`,
    `<span class="text-crimson-bright">[04] Academic Research</span> — JSP/MySQL Systems &amp; LaTeX Publications`
  ],
  skills: [
    `<span class="text-emerald-400">Frontend:</span> HTML5, CSS3, Tailwind, JavaScript, React, Figma`,
    `<span class="text-emerald-400">Backend:</span> Node.js, JSP, REST APIs, bcryptjs, SSLCommerz`,
    `<span class="text-emerald-400">Data &amp; Core:</span> MySQL, MongoDB, Python, C/C++, LaTeX`
  ],
  contact: [
    `<span class="text-amber-300">Email:</span> galib.hasan.rafe@example.com <span class="text-zinc-500">(copied to clipboard!)</span>`,
    `<span class="text-zinc-400">Status: Available for internships, junior roles &amp; freelance builds.</span>`
  ],
  help: [
    `<span class="text-zinc-300">Available commands:</span> <span class="text-crimson-bright">whoami</span>, <span class="text-crimson-bright">projects</span>, <span class="text-crimson-bright">skills</span>, <span class="text-crimson-bright">contact</span>, <span class="text-crimson-bright">clear</span>`
  ]
};

function executeTerminalCommand(rawCmd) {
  const cmd = rawCmd.trim().toLowerCase();
  if (!cmd) return;

  if (cmd === 'clear') {
    terminalOutput.innerHTML = '<div class="text-zinc-500">// Terminal cleared. Type <span class="text-zinc-300">help</span> or click a command chip.</div>';
    return;
  }

  if (cmd === 'contact') {
    copyEmail();
  }

  const cmdLine = document.createElement('div');
  cmdLine.className = 'text-zinc-300 pt-1';
  cmdLine.innerHTML = `<span class="text-crimson-bright">galib@dev:~$</span> ${escapeHtml(rawCmd)}`;
  terminalOutput.appendChild(cmdLine);

  const responseBlock = document.createElement('div');
  responseBlock.className = 'pl-2 border-l-2 border-crimson/50 space-y-1 text-zinc-300';
  terminalOutput.appendChild(responseBlock);

  const lines = terminalResponses[cmd] || [
    `<span class="text-rose-400">Command not found:</span> ${escapeHtml(cmd)}. Try <span class="text-white">whoami</span>, <span class="text-white">projects</span>, <span class="text-white">skills</span>, <span class="text-white">contact</span>, or <span class="text-white">clear</span>.`
  ];

  lines.forEach((lineHtml, idx) => {
    setTimeout(() => {
      const lineEl = document.createElement('div');
      lineEl.innerHTML = lineHtml;
      responseBlock.appendChild(lineEl);
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
    }, idx * 95);
  });

  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

if (terminalForm) {
  terminalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = terminalInput.value;
    terminalInput.value = '';
    executeTerminalCommand(val);
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>'"]/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

// ==========================================
// 6. INTERSECTION OBSERVER: REVEALS, COUNTERS & SKILL BARS
// ==========================================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.width || '80%';
      });
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal-section').forEach(sec => revealObserver.observe(sec));

function animateStatCounters() {
  document.querySelectorAll('.stat-counter').forEach(counter => {
    const target = parseInt(counter.dataset.target, 10);
    const suffix = counter.dataset.suffix || '';
    if (isNaN(target)) return;

    let current = 0;
    const duration = 1200;
    const stepTime = 24;
    const steps = Math.max(1, Math.floor(duration / stepTime));
    const increment = target / steps;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        counter.textContent = `${target}${suffix}`;
        clearInterval(timer);
      } else {
        counter.textContent = `${Math.floor(current)}${suffix}`;
      }
    }, stepTime);
  });
}

window.addEventListener('load', () => setTimeout(animateStatCounters, 450));

// ==========================================
// 7. PROJECT & TOOLKIT FILTERING
// ==========================================
function filterProjects(category) {
  const cards = document.querySelectorAll('.project-card');
  const buttons = document.querySelectorAll('.filter-btn');

  buttons.forEach(btn => {
    if (btn.dataset.filter === category) {
      btn.className = "filter-btn px-3.5 py-2 rounded-lg text-xs font-mono font-medium bg-crimson text-white shadow-md shadow-crimson/25 transition-all cursor-pointer";
    } else {
      btn.className = "filter-btn px-3.5 py-2 rounded-lg text-xs font-mono font-medium bg-surface border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer";
    }
  });

  cards.forEach(card => {
    const cats = card.dataset.category || '';
    if (category === 'all' || cats.includes(category)) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });
}

function filterToolkit(category) {
  const cards = document.querySelectorAll('.toolkit-card');
  const buttons = document.querySelectorAll('.tk-filter-btn');

  buttons.forEach(btn => {
    if (btn.dataset.tkFilter === category) {
      btn.className = "tk-filter-btn px-3.5 py-2 rounded-lg text-xs font-mono font-medium bg-crimson text-white shadow-md shadow-crimson/25 transition-all cursor-pointer";
    } else {
      btn.className = "tk-filter-btn px-3.5 py-2 rounded-lg text-xs font-mono font-medium bg-surface border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer";
    }
  });

  cards.forEach(card => {
    if (category === 'all' || card.dataset.tkCategory === category) {
      card.classList.remove('hidden');
      card.querySelectorAll('.skill-bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.width || '80%';
      });
    } else {
      card.classList.add('hidden');
    }
  });
}

// ==========================================
// 8. INTERACTIVE PROJECT LIVE PREVIEW MODALS
// ==========================================
const projectDetails = {
  hamba: {
    badge: "Flagship Full-Stack & Payment Build",
    title: "HAMBA.com — E-Commerce & SSLCommerz Platform",
    overview: "End-to-end e-commerce platform engineered with secure bcryptjs user authentication, dynamic cart management, and SSLCommerz sandbox checkout integration.",
    liveWidget: `
      <div class="rounded-xl bg-obsidian border border-zinc-800 p-4 font-mono text-xs space-y-3">
        <div class="flex items-center justify-between border-b border-zinc-800 pb-2">
          <span class="text-zinc-400">Interactive Checkout Sandbox Simulator</span>
          <span id="ssl-status-badge" class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">READY</span>
        </div>
        <div class="flex items-center justify-between text-zinc-300">
          <span>Order #HMB-2026 &bull; 2 Items</span>
          <span class="text-white font-bold">BDT 3,450.00</span>
        </div>
        <button onclick="simulatePayment()" class="w-full py-2 rounded-lg bg-crimson hover:bg-crimson-bright text-white font-semibold transition-colors cursor-pointer">
          Simulate SSLCommerz Sandbox Pay &rarr;
        </button>
        <div id="ssl-log" class="text-[11px] text-zinc-500">Click above to test auth token &amp; IPN callback validation.</div>
      </div>
    `,
    architecture: [
      "Authentication: Salted password hashing with bcryptjs and protected session routes.",
      "Payment Gateway: SSLCommerz sandbox session initialization, redirect handling, and IPN validation.",
      "Database & Docs: Normalized MySQL tables for users, inventory, orders, and transaction logs."
    ],
    stack: ["JavaScript", "Node.js", "bcryptjs", "SSLCommerz API", "MySQL", "HTML5/CSS3"]
  },
  robot: {
    badge: "Integrated Design Project I",
    title: "Autonomous Line Following Robot",
    overview: "Hardware-software integrated robotics build using an infrared sensor array and closed-loop PWM differential motor control to navigate sharp turns and intersections.",
    liveWidget: `
      <div class="rounded-xl bg-obsidian border border-zinc-800 p-4 font-mono text-xs space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-zinc-400">5-Channel IR Sensor Array Simulator</span>
          <span id="robot-action" class="text-crimson-bright font-bold">FORWARD (PWM 180/180)</span>
        </div>
        <div class="grid grid-cols-5 gap-2 text-center">
          <button onclick="setIrSensor(0)" class="ir-btn py-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-400 cursor-pointer">S1: 0</button>
          <button onclick="setIrSensor(1)" class="ir-btn py-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-400 cursor-pointer">S2: 0</button>
          <button onclick="setIrSensor(2)" class="ir-btn py-2 rounded bg-crimson/25 border border-crimson text-white font-bold cursor-pointer">S3: 1</button>
          <button onclick="setIrSensor(3)" class="ir-btn py-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-400 cursor-pointer">S4: 0</button>
          <button onclick="setIrSensor(4)" class="ir-btn py-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-400 cursor-pointer">S5: 0</button>
        </div>
        <div class="text-[11px] text-zinc-500">Tap any IR sensor above to simulate black-line detection &amp; PWM steering response.</div>
      </div>
    `,
    architecture: [
      "IR Calibration: Tuned analog/digital reflectance thresholds to reject ambient lighting noise.",
      "Motor Control: H-bridge L298N PWM duty-cycle adjustments for smooth pivot and curve corrections.",
      "Embedded Firmware: Deterministic C/C++ control loop running on microcontroller hardware."
    ],
    stack: ["C/C++", "Microcontrollers", "IR Sensor Array", "PWM Motor Control"]
  },
  racing: {
    badge: "WebGL & Interactive 3D Prototype",
    title: "3D Racing Game Prototype",
    overview: "Browser-based 3D racing prototype built with Three.js and HTML5 Canvas, featuring perspective track rendering, lane switching, obstacle avoidance, and real-time velocity tracking.",
    liveWidget: `
      <div class="rounded-xl bg-obsidian border border-zinc-800 p-4 font-mono text-xs space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-zinc-400">Interactive Lane Telemetry Preview</span>
          <span class="text-emerald-400">SPEED: <span id="race-speed">142</span> KM/H</span>
        </div>
        <div class="relative h-24 rounded-lg bg-zinc-950 border border-zinc-800 overflow-hidden flex items-center justify-around px-6">
          <div class="absolute inset-y-0 left-1/3 border-l border-dashed border-zinc-800"></div>
          <div class="absolute inset-y-0 left-2/3 border-l border-dashed border-zinc-800"></div>
          <div id="race-car" class="px-3 py-1.5 rounded bg-crimson text-white font-bold shadow-[0_0_15px_#FF2A5F] transition-all duration-200">
            <i class="fa-solid fa-car-side"></i> GT-R
          </div>
        </div>
        <div class="flex gap-2">
          <button onclick="steerRaceCar('left')" class="flex-1 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 cursor-pointer">&larr; Steer Left</button>
          <button onclick="steerRaceCar('boost')" class="flex-1 py-1.5 rounded bg-crimson/20 hover:bg-crimson border border-crimson/40 text-white cursor-pointer">Nitro Boost</button>
          <button onclick="steerRaceCar('right')" class="flex-1 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 cursor-pointer">Steer Right &rarr;</button>
        </div>
      </div>
    `,
    architecture: [
      "Render Pipeline: Smooth 60fps requestAnimationFrame loop with perspective road geometry.",
      "Collision & Controls: Responsive keyboard and touch lane-switching with bounding-box checks.",
      "Dynamic Feedback: Speed-scaled camera FOV and HUD telemetry."
    ],
    stack: ["JavaScript", "Three.js", "HTML5 Canvas", "Game Physics"]
  },
  research: {
    badge: "Academic Research & Coursework Systems",
    title: "Academic Research & Coursework Systems",
    overview: "Full-stack JSP & MySQL web systems designed in Figma for DBMS and Software Engineering, alongside IEEE-formatted computer science research papers typeset in LaTeX/Overleaf.",
    liveWidget: `
      <div class="rounded-xl bg-obsidian border border-zinc-800 p-4 font-mono text-xs space-y-2">
        <div class="text-crimson-bright">// Sample LaTeX IEEE Manuscript Snippet</div>
        <pre class="text-zinc-300 overflow-x-auto text-[11px]"><code>\\documentclass[conference]{IEEEtran}
\\title{Comparative Analysis of Full-Stack Web Architectures}
\\author{Galib Hasan Rafe, Dept. of CSE, University of Scholars}
\\begin{abstract}
Evaluating relational query latency, authentication security,
and payment gateway reliability in modern web applications.
\\end{abstract}</code></pre>
      </div>
    `,
    architecture: [
      "UI/UX & Backend: Figma wireframes translated into JSP views backed by normalized 3NF MySQL schemas.",
      "Technical Writing: Structured literature reviews, methodology diagrams, and BibTeX citations in Overleaf."
    ],
    stack: ["JSP", "MySQL", "Figma", "LaTeX / Overleaf", "Python"]
  }
};

function openProjectModal(key) {
  const data = projectDetails[key];
  if (!data) return;

  const modal = document.getElementById('project-modal');
  const card = document.getElementById('modal-card');
  const body = document.getElementById('modal-body');

  body.innerHTML = `
    <span class="inline-block px-3 py-1 rounded-full text-xs font-mono bg-crimson/15 text-crimson-bright border border-crimson/30">
      ${data.badge}
    </span>
    <h3 class="text-xl sm:text-2xl font-bold text-white pr-8">${data.title}</h3>
    <p class="text-sm text-zinc-400 leading-relaxed">${data.overview}</p>
    ${data.liveWidget || ''}
    <div class="pt-1">
      <h4 class="text-xs font-mono uppercase tracking-wider text-zinc-300 mb-2">Key Implementation Highlights</h4>
      <ul class="space-y-1.5 text-xs sm:text-sm text-zinc-300">
        ${data.architecture.map(item => `<li class="flex items-start gap-2.5"><i class="fa-solid fa-angle-right text-crimson-bright mt-1"></i><span>${item}</span></li>`).join('')}
      </ul>
    </div>
    <div class="pt-2 flex flex-wrap gap-2">
      ${data.stack.map(tech => `<span class="px-2.5 py-1 rounded-md text-xs font-mono bg-obsidian border border-zinc-800 text-zinc-300">${tech}</span>`).join('')}
    </div>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  card.classList.remove('modal-animate');
  void card.offsetWidth;
  card.classList.add('modal-animate');
}

function closeProjectModal() {
  const modal = document.getElementById('project-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function simulatePayment() {
  const badge = document.getElementById('ssl-status-badge');
  const log = document.getElementById('ssl-log');
  if (!badge || !log) return;

  badge.textContent = 'PROCESSING...';
  badge.className = 'px-2 py-0.5 rounded bg-crimson/20 text-crimson-bright border border-crimson/40';
  log.textContent = '1/2 Verifying bcryptjs session & initializing SSLCommerz sandbox token...';

  setTimeout(() => {
    badge.textContent = 'VALIDATED (200 OK)';
    badge.className = 'px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
    log.innerHTML = '<span class="text-emerald-400">2/2 Sandbox IPN Verified! Transaction ID: TXN_SSL_98412A</span>';
  }, 650);
}

function setIrSensor(activeIdx) {
  const btns = document.querySelectorAll('.ir-btn');
  const actionEl = document.getElementById('robot-action');
  const actions = [
    'SHARP LEFT (PWM 40/210)',
    'SLIGHT LEFT (PWM 110/190)',
    'FORWARD (PWM 180/180)',
    'SLIGHT RIGHT (PWM 190/110)',
    'SHARP RIGHT (PWM 210/40)'
  ];

  btns.forEach((btn, idx) => {
    if (idx === activeIdx) {
      btn.className = 'ir-btn py-2 rounded bg-crimson/25 border border-crimson text-white font-bold cursor-pointer';
      btn.textContent = `S${idx + 1}: 1`;
    } else {
      btn.className = 'ir-btn py-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-400 cursor-pointer';
      btn.textContent = `S${idx + 1}: 0`;
    }
  });

  if (actionEl) actionEl.textContent = actions[activeIdx];
}

let carLane = 0;
function steerRaceCar(dir) {
  const car = document.getElementById('race-car');
  const speedEl = document.getElementById('race-speed');
  if (!car || !speedEl) return;

  if (dir === 'left') carLane = Math.max(-1, carLane - 1);
  if (dir === 'right') carLane = Math.min(1, carLane + 1);
  if (dir === 'boost') {
    speedEl.textContent = '218';
    setTimeout(() => {
      if (speedEl) speedEl.textContent = '156';
    }, 900);
  }
  car.style.transform = `translateX(${carLane * 95}px)`;
}

const projectModal = document.getElementById('project-modal');
if (projectModal) {
  projectModal.addEventListener('click', (e) => {
    if (e.target.id === 'project-modal') closeProjectModal();
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeProjectModal();
});

// ==========================================
// 9. MOBILE MENU, TOASTS, CLIPBOARD & CONTACT FORM
// ==========================================
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const menuIcon = document.getElementById('menu-icon');

if (mobileMenuBtn && mobileMenu && menuIcon) {
  mobileMenuBtn.addEventListener('click', () => {
    const isHidden = mobileMenu.classList.contains('hidden');
    mobileMenu.classList.toggle('hidden', !isHidden);
    menuIcon.classList.toggle('fa-bars', !isHidden);
    menuIcon.classList.toggle('fa-xmark', isHidden);
  });

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      menuIcon.classList.add('fa-bars');
      menuIcon.classList.remove('fa-xmark');
    });
  });
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const borderColor = type === 'success' ? 'border-crimson/60' : 'border-zinc-700';
  const iconClass = type === 'success' ? 'fa-circle-check text-crimson-bright' : 'fa-circle-info text-zinc-300';

  toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-charcoal/95 backdrop-blur-md border ${borderColor} shadow-2xl text-xs font-mono text-white transform transition-all duration-300 translate-y-2 opacity-0`;
  toast.innerHTML = `<i class="fa-solid ${iconClass} text-sm"></i><span>${message}</span>`;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.remove('translate-y-2', 'opacity-0'));

  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function copyEmail() {
  const emailText = "apurbohassan722@gmail.com` ";
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(emailText)
      .then(() => showToast(`Copied to clipboard: ${emailText}`))
      .catch(() => fallbackCopyEmail(emailText));
  } else {
    fallbackCopyEmail(emailText);
  }
}

function fallbackCopyEmail(emailText) {
  const tempInput = document.createElement('textarea');
  tempInput.value = emailText;
  tempInput.style.position = 'fixed';
  tempInput.style.opacity = '0';
  document.body.appendChild(tempInput);
  tempInput.select();
  try {
    document.execCommand('copy');
    showToast(`Copied to clipboard: ${emailText}`);
  } catch (err) {
    showToast('Unable to copy email automatically.', 'info');
  }
  document.body.removeChild(tempInput);
}

const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');

if (contactForm && formSuccess) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('sender-name');
    const emailInput = document.getElementById('sender-email');
    const messageInput = document.getElementById('sender-message');
    const errName = document.getElementById('error-name');
    const errEmail = document.getElementById('error-email');
    const errMessage = document.getElementById('error-message');

    let valid = true;
    if (nameInput.value.trim().length < 2) {
      errName.classList.remove('hidden');
      valid = false;
    } else {
      errName.classList.add('hidden');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
      errEmail.classList.remove('hidden');
      valid = false;
    } else {
      errEmail.classList.add('hidden');
    }

    if (messageInput.value.trim().length < 10) {
      errMessage.classList.remove('hidden');
      valid = false;
    } else {
      errMessage.classList.add('hidden');
    }

    if (valid) {
      document.getElementById('confirm-name').textContent = nameInput.value.trim();
      contactForm.classList.add('hidden');
      formSuccess.classList.remove('hidden');
      showToast('Message dispatched successfully!');
    }
  });
}

function resetContactForm() {
  if (!contactForm || !formSuccess) return;
  contactForm.reset();
  formSuccess.classList.add('hidden');
  contactForm.classList.remove('hidden');
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
