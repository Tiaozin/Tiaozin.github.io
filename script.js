// 1. Menu mobile
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// 2. Filtro de projetos
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    projectCards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.style.display = match ? 'flex' : 'none';
    });
  });
});

// 3. Efeito Spotlight nos cards
document.querySelectorAll('.spotlight-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  });
});

// 4. Animação suave ao rolar a página
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// 5. Topologia de Rede Interativa
const topoData = {
  gateway: {
    tag: 'Camada de Borda & Conectividade',
    title: '🌐 Gateway, Roteamento & Conectividade',
    desc: 'Configuração e diagnóstico de roteadores, endereçamento IPv4, DHCP, DNS, NAT, testes de latência/perda de pacotes e resolução de gargalos de rede local e internet.',
    tags: ['TCP/IP', 'DHCP & DNS', 'Roteamento', 'Diagnóstico de Rede']
  },
  switch: {
    tag: 'Infraestrutura & Rede Local',
    title: '🔀 Switching, Cabeamento & Topologia LAN',
    desc: 'Estruturação de redes locais, segmentação lógica, organização de pontos de acesso, identificação de falhas físicas/lógicas e estabilidade de comunicação interna.',
    tags: ['LAN / Ethernet', 'Segmentação', 'Infraestrutura Física', 'Troubleshooting']
  },
  estacoes: {
    tag: 'Suporte Técnico & Bancada',
    title: '🖥️ Estações de Trabalho, Hardware & Windows',
    desc: 'Montagem, diagnóstico de hardware, formatação limpa com Windows / LTSC, otimização de serviços e automação de pós-formatação com o NEXORA PC Tools.',
    tags: ['Hardware', 'Windows / LTSC', 'NEXORA PC Tools', 'Suporte N1/N2']
  },
  servidores: {
    tag: 'Aplicações Internas & Persistência',
    title: '🗄️ Serviços Web & Bancos de Dados',
    desc: 'Implantação de sistemas de apoio operacional (como o NEXORA OS para controle de chamados/OS) e administração de bancos relacionais MySQL, PostgreSQL e SQLite.',
    tags: ['MySQL / SQLite', 'PHP & APIs', 'NEXORA OS', 'Arquitetura Cliente-Servidor']
  }
};

const topoNodes = document.querySelectorAll('.topo-node');
topoNodes.forEach(node => {
  node.addEventListener('click', () => {
    topoNodes.forEach(n => n.classList.remove('active'));
    node.classList.add('active');

    const info = topoData[node.dataset.node];
    if (!info) return;

    document.getElementById('topoTag').textContent = info.tag;
    document.getElementById('topoTitle').textContent = info.title;
    document.getElementById('topoDesc').textContent = info.desc;
    document.getElementById('topoTags').innerHTML = info.tags.map(t => `<span>${t}</span>`).join('');
  });
});

// 6. Status em Tempo Real via API do GitHub
let githubSummaryText = 'Carregando dados da API do GitHub...';

async function loadGitHubLiveStatus() {
  const liveBadge = document.getElementById('ghLiveBadge');
  const summaryEl = document.getElementById('ghRepoSummary');

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch('https://api.github.com/users/Tiaozin'),
      fetch('https://api.github.com/users/Tiaozin/repos?sort=updated&per_page=30')
    ]);

    if (!userRes.ok || !reposRes.ok) throw new Error('Limite de API');

    const user = await userRes.json();
    const repos = await reposRes.json();

    const latestRepo = repos[0];
    const latestDate = latestRepo
      ? new Date(latestRepo.pushed_at).toLocaleDateString('pt-BR')
      : 'recente';

    liveBadge.innerHTML = `<span class="pulse-dot"></span> ${user.public_repos} repos públicos • ativo em ${latestDate}`;
    summaryEl.textContent = `Sincronizado ao vivo com GitHub: ${user.public_repos} repositórios públicos • Último push em "${latestRepo?.name}" (${latestDate})`;

    githubSummaryText = `<strong>GitHub (@Tiaozin) — Ao Vivo:</strong><br>• Repositórios públicos: <b>${user.public_repos}</b><br>• Último repositório atualizado: <b>${latestRepo?.name}</b> (${latestDate})`;

    // Atualiza data nos cards correspondentes
    const repoMap = new Map(repos.map(r => [r.name.toLowerCase(), r]));
    document.querySelectorAll('[data-repo]').forEach(card => {
      const repoName = card.dataset.repo.toLowerCase();
      const repoData = repoMap.get(repoName);
      const dateSpan = card.querySelector('[data-repo-date]');
      if (repoData && dateSpan) {
        const d = new Date(repoData.pushed_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
        dateSpan.textContent = `atualizado ${d}`;
      }
    });
  } catch {
    liveBadge.innerHTML = `<span class="pulse-dot"></span> GitHub @Tiaozin Online`;
    summaryEl.textContent = 'Repositórios públicos disponíveis em github.com/Tiaozin';
    githubSummaryText = 'Perfil público ativo em <b>github.com/Tiaozin</b>.';
  }
}

loadGitHubLiveStatus();

// 7. Terminal Interativo
const terminalOutput = document.getElementById('terminalOutput');
const terminalInput = document.getElementById('terminalInput');

function getCommandResponse(cmd) {
  const staticCommands = {
    help: 'Comandos disponíveis: <code>redes</code>, <code>nexora</code>, <code>github</code>, <code>sbpo</code>, <code>stack</code>, <code>clear</code>',
    redes: '<strong>Redes & Infraestrutura:</strong><br>Atuação prática com configuração de roteadores, TCP/IP, DHCP/DNS, diagnóstico de conectividade, hardware e manutenção de estações Windows/LTSC.',
    nexora: '<strong>Ecossistema NEXORA:</strong><br>• <b>NEXORA PC Tools (C# / .NET 8):</b> diagnóstico de hardware, limpeza, planos de energia e WinGet em lote.<br>• <b>NEXORA OS (PHP / SQLite / Firebase):</b> sistema web de ordens de serviço para assistência técnica.',
    sbpo: '<strong>Pesquisa Operacional (SBPO 2026):</strong><br>Modelo matemático em Programação Linear Inteira (HiGHS) e meta-heurística GRASP em Python para alocação automatizada de horários do curso de SI no IFMG-SJE.',
    stack: '<strong>Áreas & Ferramentas:</strong> Redes, Infraestrutura, Hardware, Windows/LTSC • C#, Python, PHP, SQLite, MySQL, PostgreSQL.'
  };

  if (cmd === 'github') return githubSummaryText;
  return staticCommands[cmd] || `Comando não encontrado: <code>${cmd}</code>. Digite <code>help</code> para ver as opções.`;
}

function runCommand(rawCmd) {
  const cmd = rawCmd.trim().toLowerCase();
  if (!cmd) return;

  if (cmd === 'clear') {
    terminalOutput.innerHTML = '';
    return;
  }

  const line = document.createElement('p');
  line.className = 'term-line';
  line.innerHTML = `<span class="prompt">tiaozin@portfolio:~$</span> ${cmd}`;
  terminalOutput.appendChild(line);

  const resp = document.createElement('p');
  resp.className = 'term-response';
  resp.innerHTML = getCommandResponse(cmd);
  terminalOutput.appendChild(resp);

  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

terminalInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    runCommand(terminalInput.value);
    terminalInput.value = '';
  }
});

document.querySelectorAll('.terminal-quick-cmds button').forEach(btn => {
  btn.addEventListener('click', () => runCommand(btn.dataset.cmd));
});

// 8. Mini Diagnóstico ao Vivo
const runDiagBtn = document.getElementById('runDiagBtn');

async function runLiveDiagnostics() {
  const osEl = document.getElementById('diagOS');
  const cpuEl = document.getElementById('diagCPU');
  const screenEl = document.getElementById('diagScreen');
  const netEl = document.getElementById('diagNet');

  osEl.textContent = 'Analisando...';
  cpuEl.textContent = 'Analisando...';
  screenEl.textContent = 'Analisando...';
  netEl.textContent = 'Medindo ping...';

  const ua = navigator.userAgent;
  let osName = navigator.platform || 'Desconhecido';
  if (ua.includes('Windows NT 10.0')) osName = 'Windows 10 / 11 (x64)';
  else if (ua.includes('Android')) osName = 'Android';
  else if (ua.includes('Mac')) osName = 'macOS';
  else if (ua.includes('Linux')) osName = 'Linux';

  const cores = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} Threads lógicas` : 'Não informado';
  const screenInfo = `${window.screen.width}x${window.screen.height} (${window.devicePixelRatio}x DPR)`;

  const start = performance.now();
  try {
    await fetch('https://api.github.com', { mode: 'no-cors', cache: 'no-store' });
    const ping = Math.round(performance.now() - start);
    const connType = navigator.connection?.effectiveType ? ` (${navigator.connection.effectiveType.toUpperCase()})` : '';
    netEl.textContent = `${ping} ms${connType}`;
  } catch {
    netEl.textContent = navigator.onLine ? 'Online' : 'Offline';
  }

  osEl.textContent = osName;
  cpuEl.textContent = cores;
  screenEl.textContent = screenInfo;
}

runDiagBtn.addEventListener('click', runLiveDiagnostics);
runLiveDiagnostics();

// 9. Fundo animado de Rede
const canvas = document.getElementById('networkCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouse = { x: null, y: null };

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

window.addEventListener('mousemove', e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

const particleCount = Math.min(55, Math.floor(window.innerWidth / 25));
for (let i = 0; i < particleCount; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
    size: Math.random() * 2 + 1
  });
}

function animateNetwork() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;

    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(139, 92, 246, 0.5)';
    ctx.fill();

    for (let j = i + 1; j < particles.length; j++) {
      const p2 = particles[j];
      const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
      if (dist < 130) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(139, 92, 246, ${0.18 * (1 - dist / 130)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    if (mouse.x !== null) {
      const mouseDist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (mouseDist < 160) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(192, 132, 252, ${0.32 * (1 - mouseDist / 160)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(animateNetwork);
}
animateNetwork();