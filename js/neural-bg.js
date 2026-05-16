// =============================
// neural-bg.js – Animated Neural Network Canvas
// =============================
(function(){
  const canvas = document.getElementById('neuralCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, nodes = [], mouse = {x:0, y:0};
  const NODE_COUNT = 60;
  const MAX_DIST = 160;
  const COLORS = ['#00e5ff','#7c3aed','#00ffa3'];

  function resize(){
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function Node(){
    this.x = Math.random()*W;
    this.y = Math.random()*H;
    this.vx = (Math.random()-0.5)*0.5;
    this.vy = (Math.random()-0.5)*0.5;
    this.r = Math.random()*2.5+1;
    this.color = COLORS[Math.floor(Math.random()*COLORS.length)];
    this.pulse = Math.random()*Math.PI*2;
    this.pulseSpeed = 0.02 + Math.random()*0.03;
  }

  function initNodes(){
    nodes = Array.from({length:NODE_COUNT}, ()=> new Node());
  }

  function dist(a,b){ return Math.hypot(a.x-b.x, a.y-b.y); }

  function draw(){
    ctx.clearRect(0,0,W,H);

    // Update nodes
    nodes.forEach(n=>{
      n.x += n.vx; n.y += n.vy;
      n.pulse += n.pulseSpeed;
      if(n.x<0||n.x>W) n.vx*=-1;
      if(n.y<0||n.y>H) n.vy*=-1;

      // Mouse repel
      const md = dist(n, mouse);
      if(md < 120){
        const angle = Math.atan2(n.y-mouse.y, n.x-mouse.x);
        n.x += Math.cos(angle)*1.2;
        n.y += Math.sin(angle)*1.2;
      }
    });

    // Draw connections
    for(let i=0;i<nodes.length;i++){
      for(let j=i+1;j<nodes.length;j++){
        const d = dist(nodes[i], nodes[j]);
        if(d < MAX_DIST){
          const alpha = (1-d/MAX_DIST)*0.5;
          const grad = ctx.createLinearGradient(nodes[i].x,nodes[i].y,nodes[j].x,nodes[j].y);
          grad.addColorStop(0, nodes[i].color.replace(')',' ,'+alpha+')').replace('rgb','rgba').replace('#00e5ff',`rgba(0,229,255,${alpha})`).replace('#7c3aed',`rgba(124,58,237,${alpha})`).replace('#00ffa3',`rgba(0,255,163,${alpha})`));
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(0,229,255,${alpha*0.6})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    nodes.forEach(n=>{
      const pulse = Math.sin(n.pulse)*0.4+0.6;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r*pulse, 0, Math.PI*2);
      const col = n.color==='#00e5ff'?`rgba(0,229,255,${pulse})`
                : n.color==='#7c3aed'?`rgba(124,58,237,${pulse})`
                : `rgba(0,255,163,${pulse})`;
      ctx.fillStyle = col;
      ctx.fill();

      // Glow
      const glow = ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,n.r*4);
      glow.addColorStop(0, col.replace(/[\d.]+\)$/, '0.3)'));
      glow.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(n.x,n.y,n.r*4,0,Math.PI*2);
      ctx.fillStyle = glow;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', ()=>{ resize(); initNodes(); });
  window.addEventListener('mousemove', e=>{ mouse.x=e.clientX; mouse.y=e.clientY; });
  resize(); initNodes(); draw();
})();
