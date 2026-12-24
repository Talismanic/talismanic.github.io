// An illustrative loss landscape, projected onto a fixed-size canvas.
(() => {
  const canvas = document.querySelector('.landscape');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.hidden = false;
  ctx.scale(2, 2);

  function project(u, v) {
    const hill = (x, y, w, d) => Math.exp(-(((x-u)/w)**2 + ((y-v)/d)**2));
    const z = 122 * hill(.18,.36,.19,.24) + 174 * hill(.78,.4,.22,.22)
            + 66 * hill(.6,.89,.22,.16) - 39 * hill(.41,.62,.21,.24)
            + 7 * Math.sin(u*10 + v*9);
    return [26 + u*339 + v*211, 247 - u*103 + v*161 - z];
  }

  function line(points, color, width = 1) {
    ctx.beginPath();
    points.forEach(([x,y]) => ctx.lineTo(x,y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  // Faint guide points and registration marks behind the wireframe.
  for (let x=30; x<600; x+=18) {
    for (let y=27; y<440; y+=18) {
      ctx.fillStyle = 'rgba(147,237,188,.29)';
      ctx.fillRect(x, y, 1.2, 1.2);
    }
  }
  for (const [x,y] of [[48,99],[552,45],[516,369],[84,351]]) {
    line([[x-5,y],[x+5,y]], '#83cda9');
    line([[x,y-5],[x,y+5]], '#83cda9');
  }

  // Paint each strip from back to front so the nearer hills occlude the grid.
  const rows = 44, cols = 58;
  const shade = ctx.createLinearGradient(0, 50, 0, 410);
  shade.addColorStop(0, '#36976f');
  shade.addColorStop(.56, '#0c4f41');
  shade.addColorStop(1, '#07362f');
  const ink = ctx.createLinearGradient(0, 50, 0, 410);
  ink.addColorStop(0, '#a5ffd1');
  ink.addColorStop(.5, '#78dbab');
  ink.addColorStop(1, '#439478');
  const row = j => Array.from({length: cols + 1}, (_,i) => project(i/cols, j/rows));
  let prev = row(0);
  for (let j=1; j<=rows; j++) {
    const next = row(j);
    ctx.beginPath();
    prev.forEach(([x,y]) => ctx.lineTo(x,y));
    for (let i=cols; i>=0; i--) ctx.lineTo(...next[i]);
    ctx.fillStyle = shade;
    ctx.fill();
    line(prev, ink, .84);
    for (let i=0; i<=cols; i++) line([prev[i],next[i]], ink, .68);
    prev = next;
  }
  line(prev, ink);

  const path = Array.from({length: 101}, (_,i) => {
    const t = i / 100;
    return project(.78 - .37*t, .4 + .22*t + .065*Math.sin(t*6.28));
  });
  line(path, '#103d35', 5);
  line(path, '#ff9f8c', 3);
  for (const i of [0,18,34,48,65,82,100]) {
    const [x,y] = path[i];
    const end = i===0 || i===100;
    ctx.beginPath();
    ctx.arc(x,y,end ? 6 : 3.8,0,Math.PI*2);
    ctx.fillStyle = '#ffac97';
    ctx.fill();
    ctx.strokeStyle = '#07362f';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (end) {
      ctx.beginPath();
      ctx.arc(x,y,11,0,Math.PI*2);
      ctx.strokeStyle = '#ffac97';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
})();
