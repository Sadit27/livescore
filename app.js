const API_KEY = 'e7df329f7dc5482cba51011780282b2f';
const BASE_URL = 'https://api.football-data.org/v4';

let currentLeague = 'PL';
let currentSection = 'matches';

const content = document.getElementById('content');
const loading = document.getElementById('loading');

async function fetchData(endpoint) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'X-Auth-Token': API_KEY }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

async function loadMatches() {
  content.innerHTML = '<p class="loading">memuat data...</p>';
  try {
    const data = await fetchData(`/competitions/${currentLeague}/matches?status=SCHEDULED,LIVE,FINISHED&limit=20`);
    const matches = data.matches.slice(0, 20);

    if (!matches.length) {
      content.innerHTML = '<p class="loading">tidak ada pertandingan.</p>';
      return;
    }

    content.innerHTML = matches.map(m => {
      const isLive = m.status === 'IN_PLAY' || m.status === 'PAUSED';
      const isFinished = m.status === 'FINISHED';
      const scoreHome = m.score.fullTime.home ?? '-';
      const scoreAway = m.score.fullTime.away ?? '-';
      const statusText = isLive ? 'LIVE' : isFinished ? 'Selesai' : formatTime(m.utcDate);

      return `
        <div class="match-card">
          <div class="match-date">${formatDate(m.utcDate)}</div>
          <div class="match-teams">
            <div class="teams">${m.homeTeam.shortName} vs ${m.awayTeam.shortName}</div>
            ${isFinished || isLive ? `<div class="score">${scoreHome} - ${scoreAway}</div>` : ''}
            <div class="status ${isLive ? 'live' : ''}">${statusText}</div>
          </div>
        </div>
      `;
    }).join('');
  } catch (e) {
    content.innerHTML = `<p class="error-msg">Gagal memuat data. Cek API key atau koneksi.<br><small>${e.message}</small></p>`;
  }
}

async function loadStandings() {
  content.innerHTML = '<p class="loading">memuat data...</p>';
  try {
    const data = await fetchData(`/competitions/${currentLeague}/standings`);
    const table = data.standings[0].table;

    content.innerHTML = `
      <table class="standings-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Tim</th>
            <th>M</th>
            <th>M</th>
            <th>S</th>
            <th>K</th>
            <th class="pts">Pts</th>
          </tr>
        </thead>
        <tbody>
          ${table.map(t => `
            <tr>
              <td class="pos">${t.position}</td>
              <td class="team-name">${t.team.shortName}</td>
              <td>${t.playedGames}</td>
              <td>${t.won}</td>
              <td>${t.draw}</td>
              <td>${t.lost}</td>
              <td class="pts">${t.points}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (e) {
    content.innerHTML = `<p class="error-msg">Gagal memuat data. Cek API key atau koneksi.<br><small>${e.message}</small></p>`;
  }
}

function loadContent() {
  if (currentSection === 'matches') loadMatches();
  else loadStandings();
}

document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    currentLeague = btn.dataset.league;
    loadContent();
  });
});

document.querySelectorAll('.sec-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sec-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    currentSection = btn.dataset.section;
    loadContent();
  });
});

loadContent();
