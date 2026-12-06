import { AI_INTEGRATIONS, PROFILE, PROJECTS, STACK_GROUPS } from "./data.js";
import { SnakeGame } from "./snake.js";

const outputEl = document.getElementById("terminal-output");
const inputEl = document.getElementById("terminal-input");
const formEl = document.getElementById("terminal-form");
const liveStatusText = document.getElementById("live-status-text");
const kpiRepos = document.getElementById("kpi-repos");
const kpiFollowers = document.getElementById("kpi-followers");
const kpiTopLang = document.getElementById("kpi-top-lang");
const projectButtonsEl = document.getElementById("project-buttons");
const apiEndpointSelect = document.getElementById("api-endpoint");
const apiRunBtn = document.getElementById("api-run-btn");
const apiResponseEl = document.getElementById("api-response");
const apiLatencyEl = document.getElementById("api-latency");

const snakePanel = document.getElementById("snake-panel");
const snakeGame = new SnakeGame({
  canvas: document.getElementById("snake-canvas"),
  scoreEl: document.getElementById("snake-score"),
  bestEl: document.getElementById("snake-best"),
  onExit: () => closeSnake(),
});

const HISTORY = [];
let historyCursor = -1;
let liveGitHubUser = null;
let liveGitHubRepos = null;

const COMMAND_LIST = [
  "help",
  "whoami",
  "cv",
  "ai",
  "projects",
  "inspect",
  "arch",
  "stack",
  "curl",
  "contact",
  "snake",
  "theme",
  "guestbook",
  "clear",
];

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function appendBlock(html) {
  const div = document.createElement("div");
  div.className = "log-entry";
  div.innerHTML = html;
  outputEl.appendChild(div);
  outputEl.scrollTop = outputEl.scrollHeight;
}

function setTheme(theme) {
  const valid = ["cyber", "matrix", "amber", "light"];
  if (!valid.includes(theme)) {
    appendBlock(`<span class="log-err">Unknown theme '${escapeHtml(theme)}'. Choose: ${valid.join(", ")}</span>`);
    return;
  }
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-set-theme") === theme);
  });
  localStorage.setItem("umarov_terminal_theme", theme);
  if (!snakePanel.classList.contains("hidden")) snakeGame.draw();
}

function openSnake() {
  snakePanel.classList.remove("hidden");
  snakeGame.start();
  appendBlock(`<span class="log-accent">Launched NODE SNAKE. Use Arrow keys / WASD or the D-Pad below.</span>`);
}

function closeSnake() {
  snakeGame.stop();
  snakePanel.classList.add("hidden");
  inputEl.focus();
}

async function fetchLiveGitHub() {
  try {
    const [uRes, rRes] = await Promise.all([
      fetch(`https://api.github.com/users/${PROFILE.username}`),
      fetch(`https://api.github.com/users/${PROFILE.username}/repos?per_page=100&sort=updated`),
    ]);
    if (!uRes.ok || !rRes.ok) throw new Error(`HTTP ${uRes.status}`);
    liveGitHubUser = await uRes.json();
    liveGitHubRepos = await rRes.json();

    const nonProfile = liveGitHubRepos.filter(
      (r) => r.name !== PROFILE.username && r.name !== `${PROFILE.username}.github.io`
    );
    kpiRepos.textContent = String(nonProfile.length);
    kpiFollowers.textContent = String(liveGitHubUser.followers ?? 0);

    const langCount = {};
    nonProfile.forEach((r) => {
      if (r.language) langCount[r.language] = (langCount[r.language] || 0) + 1;
    });
    const top = Object.entries(langCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "TS";
    kpiTopLang.textContent = top === "TypeScript" ? "TS" : top === "JavaScript" ? "JS" : top;
    liveStatusText.textContent = "GITHUB API SYNCED";
  } catch {
    liveStatusText.textContent = "SNAPSHOT MODE";
  }
}

function buildApiPayload(endpoint) {
  if (endpoint === "/api/profile") {
    return {
      status: 200,
      data: {
        ...PROFILE,
        liveRepos: liveGitHubUser?.public_repos ?? 10,
      },
    };
  }
  if (endpoint === "/api/cv") {
    return {
      status: 200,
      candidate: PROFILE.name,
      education: "PDP University (Uzbekistan)",
      tracks: ["Backend Engineering", "Odoo ERP", "LLM / AI Agents", "Flutter (basics)", "Aspiring ML/AI"],
      shippedProjects: PROJECTS.map((p) => p.slug),
    };
  }
  if (endpoint === "/api/ai") {
    return { status: 200, integrations: AI_INTEGRATIONS };
  }
  if (endpoint === "/api/projects") {
    return {
      status: 200,
      count: PROJECTS.length,
      projects: PROJECTS.map((p) => ({ slug: p.slug, name: p.name, stack: p.stack, repo: p.repo })),
    };
  }
  if (endpoint === "/api/stack") {
    return { status: 200, stack: STACK_GROUPS };
  }
  if (endpoint === "/api/health") {
    return {
      status: 200,
      service: "umarov-interactive-shell",
      region: "Asia/Tashkent (UTC+5)",
      productionSite: PROFILE.website,
      timestamp: new Date().toISOString(),
    };
  }
  return null;
}

async function runApiEndpoint(endpoint) {
  const start = performance.now();
  apiLatencyEl.textContent = "fetching…";
  let payload;
  if (endpoint === "/github/live") {
    try {
      const res = await fetch(`https://api.github.com/users/${PROFILE.username}`);
      payload = await res.json();
    } catch (err) {
      payload = { error: "Network/rate-limit error", detail: String(err) };
    }
  } else {
    payload = buildApiPayload(endpoint) || { error: `404 Not Found: ${endpoint}` };
  }
  const ms = Math.max(1, Math.round(performance.now() - start));
  apiLatencyEl.textContent = `${ms}ms`;
  const formatted = JSON.stringify(payload, null, 2);
  apiResponseEl.textContent = formatted;
  return { ms, formatted };
}

function findProject(query) {
  const q = (query || "").trim().toLowerCase();
  return PROJECTS.find((p) => p.slug.toLowerCase() === q || p.name.toLowerCase() === q);
}

async function executeCommand(raw) {
  const cmdLine = raw.trim();
  if (!cmdLine) return;

  HISTORY.unshift(cmdLine);
  historyCursor = -1;
  appendBlock(`<span class="log-cmd">umarov@uz:~$ ${escapeHtml(cmdLine)}</span>`);

  const parts = cmdLine.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const arg = parts.slice(1).join(" ");

  if (cmd === "clear") {
    outputEl.innerHTML = "";
    return;
  }

  if (cmd === "help") {
    appendBlock(
      [
        `<span class="log-accent">AVAILABLE COMMANDS</span>`,
        `  whoami               Developer profile &amp; overview`,
        `  cv                   Structured engineering resume summary`,
        `  ai                   LLM, Vision AI &amp; AI Agent integrations across repos`,
        `  projects             List featured GitHub repositories`,
        `  inspect &lt;slug&gt;       Deep-dive into avto-poisk | turon | Memory2 | City--Fix- | Memory | Medbrain`,
        `  arch &lt;slug&gt;          Render system architecture diagram`,
        `  stack                Backend, Odoo, AI &amp; client tech matrix`,
        `  curl &lt;endpoint&gt;      Query /api/profile, /api/cv, /api/ai, /api/projects, /api/stack, /api/health`,
        `  contact              Links to GitHub, live deployment &amp; guestbook`,
        `  snake                Launch interactive Snake mini-game`,
        `  theme &lt;name&gt;         Switch theme: cyber | matrix | amber | light`,
        `  guestbook            Open GitHub Issue-Ops guestbook link`,
        `  clear                Clear terminal output`,
      ].join("\n")
    );
    return;
  }

  if (cmd === "cv") {
    appendBlock(
      [
        `<span class="log-accent">CURRICULUM VITAE // UMAROV (@Umarofff0303)</span>`,
        `Education  : PDP University — Software Engineering (Uzbekistan)`,
        `Target     : Backend Engineer · Odoo Developer · Aspiring ML &amp; AI Engineer`,
        `Core Stack : TypeScript, Node.js, Next.js 15, Python / Odoo ERP, PostgreSQL, MongoDB, Redis, Docker`,
        `AI / Agents: Gemini 2.5 Flash, Groq Vision (Llama 4 Scout), Gemini Live, Tool/Agent Workflows`,
        `Mobile/Bots: Grammy &amp; Telegraf Telegram Bots/TMA, Flutter / Dart (basics)`,
        `Highlights :`,
        `  • Built AvtoPoisk hybrid marketplace (Web + Telegram Mini App + Admin + Meilisearch + CBU FX)`,
        `  • Built Turon full-stack Telegram food ordering API, bot &amp; Mini App`,
        `  • Built offline-first Flutter apps (Memory, Memory2) with SQLite &amp; Gemini AI`,
        `  • Built City-Fix civic AI reporter with Groq Vision &amp; MedBrain with Express + Supabase`,
      ].join("\n")
    );
    return;
  }

  if (cmd === "ai") {
    const lines = [`<span class="log-accent">LLM, VISION AI &amp; AGENT INTEGRATIONS</span>`];
    AI_INTEGRATIONS.forEach((item) => {
      lines.push(`  • <span class="log-accent">${escapeHtml(item.project)}</span> — ${escapeHtml(item.provider)}`);
      lines.push(`    ${escapeHtml(item.useCase)}`);
    });
    lines.push(`<span class="log-muted">Next track: Odoo AI bridges, FastAPI agent services &amp; PyTorch/scikit-learn ML repos.</span>`);
    appendBlock(lines.join("\n"));
    return;
  }

  if (cmd === "contact") {
    const guestUrl = "https://github.com/Umarofff0303/Umarofff0303/issues/new?template=guestbook.yml";
    appendBlock(
      [
        `<span class="log-accent">CONTACT &amp; ENDPOINTS</span>`,
        `  GitHub    : <a class="inline-link" href="${PROFILE.github}" target="_blank" rel="noopener">${PROFILE.github}</a>`,
        `  Web Shell : <a class="inline-link" href="https://umarofff0303.github.io" target="_blank" rel="noopener">https://umarofff0303.github.io</a>`,
        `  Live App  : <a class="inline-link" href="${PROFILE.website}" target="_blank" rel="noopener">${PROFILE.website}</a>`,
        `  Guestbook : <a class="inline-link" href="${guestUrl}" target="_blank" rel="noopener">Leave a 1-click Issue-Ops ping</a>`,
      ].join("\n")
    );
    return;
  }

  if (cmd === "whoami") {
    appendBlock(
      [
        `<span class="log-accent">${escapeHtml(PROFILE.name)} (@${escapeHtml(PROFILE.username)})</span>`,
        `Role       : ${escapeHtml(PROFILE.role)}`,
        `Company    : ${escapeHtml(PROFILE.company)} · ${escapeHtml(PROFILE.location)}`,
        `Live App   : <a class="inline-link" href="${PROFILE.website}" target="_blank" rel="noopener">${PROFILE.website}</a>`,
        `GitHub     : <a class="inline-link" href="${PROFILE.github}" target="_blank" rel="noopener">${PROFILE.github}</a>`,
        `Focus      : Backend APIs, Odoo ERP, AI Agents/LLMs, Flutter (basics) · Future ML/AI Engineer`,
      ].join("\n")
    );
    return;
  }

  if (cmd === "projects") {
    const lines = [`<span class="log-accent">FEATURED REPOSITORIES</span>`];
    PROJECTS.forEach((p) => {
      const liveMeta = liveGitHubRepos?.find((r) => r.name === p.slug);
      const lang = liveMeta?.language ? ` [${liveMeta.language}]` : "";
      lines.push(
        `  • <span class="log-accent">${escapeHtml(p.slug)}</span>${escapeHtml(lang)} — ${escapeHtml(p.tagline)}`
      );
    });
    lines.push(`<span class="log-muted">Tip: run 'inspect avto-poisk' or 'arch turon'</span>`);
    appendBlock(lines.join("\n"));
    return;
  }

  if (cmd === "inspect") {
    const proj = findProject(arg);
    if (!proj) {
      appendBlock(`<span class="log-err">Project not found. Try: ${PROJECTS.map((p) => p.slug).join(", ")}</span>`);
      return;
    }
    const liveMeta = liveGitHubRepos?.find((r) => r.name === proj.slug);
    const updated = liveMeta?.updated_at ? liveMeta.updated_at.slice(0, 10) : "2026";
    const lines = [
      `<span class="log-accent">${escapeHtml(proj.name)}</span> (${escapeHtml(proj.slug)}) · updated ${escapeHtml(updated)}`,
      `Summary : ${escapeHtml(proj.tagline)}`,
      `Stack   : ${escapeHtml(proj.stack.join(" · "))}`,
      `Repo    : <a class="inline-link" href="${proj.repo}" target="_blank" rel="noopener">${proj.repo}</a>`,
    ];
    if (proj.live) {
      lines.push(`Live    : <a class="inline-link" href="${proj.live}" target="_blank" rel="noopener">${proj.live}</a>`);
    }
    proj.highlights.forEach((h) => lines.push(`  - ${escapeHtml(h)}`));
    appendBlock(lines.join("\n"));
    return;
  }

  if (cmd === "arch") {
    const proj = findProject(arg || "avto-poisk");
    if (!proj) {
      appendBlock(`<span class="log-err">Unknown architecture target. Try: avto-poisk, turon, Memory2, City--Fix-</span>`);
      return;
    }
    appendBlock(`<span class="log-accent">ARCHITECTURE // ${escapeHtml(proj.name)}</span>\n\n${escapeHtml(proj.arch)}`);
    return;
  }

  if (cmd === "stack") {
    appendBlock(
      [
        `<span class="log-accent">CORE ENGINEERING STACK</span>`,
        `  Backend &amp; ERP : ${STACK_GROUPS.backend_and_erp.join(" · ")}`,
        `  AI &amp; Data     : ${STACK_GROUPS.ai_and_data.join(" · ")}`,
        `  Bots/Clients  : ${STACK_GROUPS.bots_and_clients.join(" · ")}`,
      ].join("\n")
    );
    return;
  }

  if (cmd === "curl") {
    const ep = arg || "/api/health";
    apiEndpointSelect.value = [...apiEndpointSelect.options].some((o) => o.value === ep) ? ep : "/api/health";
    const { ms, formatted } = await runApiEndpoint(ep);
    appendBlock(`<span class="log-muted">HTTP 200 (${ms}ms) ${escapeHtml(ep)}</span>\n${escapeHtml(formatted)}`);
    return;
  }

  if (cmd === "snake") {
    openSnake();
    return;
  }

  if (cmd === "theme") {
    setTheme((arg || "").toLowerCase());
    return;
  }

  if (cmd === "guestbook") {
    const url = "https://github.com/Umarofff0303/Umarofff0303/issues/new?template=guestbook.yml";
    appendBlock(`Leave a live ping on the GitHub Profile Guestbook: <a class="inline-link" href="${url}" target="_blank" rel="noopener">${url}</a>`);
    return;
  }

  appendBlock(`<span class="log-err">Command not found: ${escapeHtml(cmd)}. Type 'help' to see available commands.</span>`);
}

function renderSidebarProjects() {
  projectButtonsEl.innerHTML = "";
  PROJECTS.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "project-btn";
    btn.innerHTML = `<span><strong>${escapeHtml(p.slug)}</strong><br/><span class="project-meta">${escapeHtml(p.stack.slice(0, 3).join(" · "))}</span></span><span class="log-accent">→</span>`;
    btn.addEventListener("click", () => executeCommand(`inspect ${p.slug}`));
    projectButtonsEl.appendChild(btn);
  });
}

formEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = inputEl.value;
  inputEl.value = "";
  executeCommand(val);
});

inputEl.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") {
    e.preventDefault();
    if (historyCursor + 1 < HISTORY.length) {
      historyCursor += 1;
      inputEl.value = HISTORY[historyCursor];
    }
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    if (historyCursor > 0) {
      historyCursor -= 1;
      inputEl.value = HISTORY[historyCursor];
    } else {
      historyCursor = -1;
      inputEl.value = "";
    }
  } else if (e.key === "Tab") {
    e.preventDefault();
    const val = inputEl.value.trim();
    if (!val) return;
    const parts = val.split(/\s+/);
    if (parts.length === 1) {
      const hit = COMMAND_LIST.find((c) => c.startsWith(parts[0].toLowerCase()));
      if (hit) inputEl.value = hit + (hit === "inspect" || hit === "arch" || hit === "theme" ? " " : "");
    } else if (parts[0] === "inspect" || parts[0] === "arch") {
      const hit = PROJECTS.find((p) => p.slug.toLowerCase().startsWith(parts[1].toLowerCase()));
      if (hit) inputEl.value = `${parts[0]} ${hit.slug}`;
    }
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
    e.preventDefault();
    outputEl.innerHTML = "";
  }
});

document.addEventListener("keydown", (e) => {
  if (snakePanel.classList.contains("hidden")) return;
  const keyMap = {
    ArrowUp: "UP",
    ArrowDown: "DOWN",
    ArrowLeft: "LEFT",
    ArrowRight: "RIGHT",
    w: "UP",
    s: "DOWN",
    a: "LEFT",
    d: "RIGHT",
  };
  if (e.key === "Escape") {
    closeSnake();
    return;
  }
  const dir = keyMap[e.key];
  if (dir && document.activeElement !== inputEl) {
    e.preventDefault();
    snakeGame.setDirection(dir);
  }
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => executeCommand(chip.getAttribute("data-cmd") || ""));
});

document.querySelectorAll("[data-set-theme]").forEach((btn) => {
  btn.addEventListener("click", () => setTheme(btn.getAttribute("data-set-theme")));
});

document.querySelectorAll("[data-dir]").forEach((btn) => {
  btn.addEventListener("click", () => snakeGame.setDirection(btn.getAttribute("data-dir")));
});

document.getElementById("snake-restart").addEventListener("click", () => snakeGame.start());
document.getElementById("snake-close").addEventListener("click", () => closeSnake());
apiRunBtn.addEventListener("click", () => runApiEndpoint(apiEndpointSelect.value));

// Initialize
const savedTheme = localStorage.getItem("umarov_terminal_theme");
if (savedTheme) setTheme(savedTheme);
renderSidebarProjects();
fetchLiveGitHub();
appendBlock(
  [
    `<span class="log-accent">WELCOME TO UMAROV'S INTERACTIVE BACKEND SHELL</span>`,
    `Type <span class="log-cmd">help</span>, click any command chip above, or inspect live endpoints on the right.`,
  ].join("\n")
);
inputEl.focus();
