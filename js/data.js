// =============================
// data.js – Kaggle-style Dataset Simulation
// =============================

// Transaction types, locations, UPI handles
const TXN_TYPES = ['UPI','NEFT','RTGS','CARD','WALLET'];
const LOCATIONS = ['Mumbai','Delhi','Bengaluru','Hyderabad','Chennai','Kolkata','Pune','Ahmedabad','Jaipur','Lucknow'];
const UPI_HANDLES = ['@ybl','@oksbi','@okaxis','@paytm','@upi','@icici','@hdfcbank'];
const DEVICES = ['Mobile','Desktop','POS Terminal','ATM','Tablet'];
const FRAUD_TYPES = ['Card Cloning','Account Takeover','Phishing','SIM Swap','Identity Theft','Fake UPI','Money Mule'];

// Seeded random for reproducibility
function seededRand(seed){
  const x = Math.sin(seed+1)*10000;
  return x - Math.floor(x);
}

// Generate realistic transaction from Kaggle fraud detection dataset schema
function generateTransaction(id, seed){
  const r = (n) => seededRand(seed * 37 + n);
  const amount = Math.round(r(1) * 98000 + 500);
  const type = TXN_TYPES[Math.floor(r(2) * TXN_TYPES.length)];
  const location = LOCATIONS[Math.floor(r(3) * LOCATIONS.length)];
  const device = DEVICES[Math.floor(r(4) * DEVICES.length)];
  const hour = Math.floor(r(5) * 24);
  const isNight = hour >= 22 || hour <= 5;
  const upi = 'user'+ Math.floor(r(6)*9000+1000) + UPI_HANDLES[Math.floor(r(7)*UPI_HANDLES.length)];

  // ML fraud probability (ABA + Random Forest simulation)
  let fraudScore = 0;
  if (amount > 50000) fraudScore += 25;
  else if (amount > 20000) fraudScore += 10;
  if (isNight) fraudScore += 20;
  if (device === 'ATM') fraudScore += 15;
  if (r(8) < 0.12) fraudScore += 30; // anomaly
  if (r(9) < 0.08) fraudScore += 25; // velocity flag
  fraudScore = Math.min(Math.round(fraudScore + r(10)*15), 99);

  const isFraud = fraudScore >= 70;
  const fraudType = isFraud ? FRAUD_TYPES[Math.floor(r(11)*FRAUD_TYPES.length)] : null;

  // Timestamp in last 7 days
  const msAgo = r(12) * 7 * 24 * 60 * 60 * 1000;
  const time = new Date(Date.now() - msAgo);

  return {
    id: 'TXN' + String(id).padStart(6,'0'),
    amount, type, upi, device, location, hour, isNight,
    fraudScore, isFraud, fraudType,
    time: time.toLocaleString('en-IN', {hour12:false, month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'}),
    status: isFraud ? 'fraud' : 'legit',
    blocked: isFraud && r(13) > 0.3
  };
}

// Generate 500 records (Kaggle dataset size simulation)
function generateDataset(count=500){
  const data = [];
  for(let i=1; i<=count; i++) data.push(generateTransaction(i, i * 13 + 7));
  return data;
}

// Global dataset
window.DATASET = generateDataset(500);
window.FILTERED = [...window.DATASET];

// Stats
window.STATS = {
  total: window.DATASET.length,
  fraud: window.DATASET.filter(t=>t.isFraud).length,
  blocked: window.DATASET.filter(t=>t.blocked).length,
  fraudRate: ((window.DATASET.filter(t=>t.isFraud).length / window.DATASET.length)*100).toFixed(2),
  amountSaved: window.DATASET.filter(t=>t.blocked).reduce((s,t)=>s+t.amount,0)
};

// ── ABA Algorithm (Adaptive Behavior Analysis) ─────────
window.ABA = {
  analyze(txn){
    let score = 0; const flags = [];
    // Velocity check
    const sameUPI = window.DATASET.filter(t=>t.upi===txn.upi).length;
    if(sameUPI > 5){ score += 20; flags.push({label:'High velocity UPI', level:'high'}); }
    // Amount anomaly
    const avgAmt = window.DATASET.reduce((s,t)=>s+t.amount,0)/window.DATASET.length;
    if(txn.amount > avgAmt * 4){ score += 25; flags.push({label:'Unusual amount', level:'high'}); }
    // Night transaction
    if(txn.isNight){ score += 15; flags.push({label:'Late night txn', level:'med'}); }
    // Location mismatch (simulated)
    if(Math.random() < 0.2){ score += 20; flags.push({label:'Location anomaly', level:'high'}); }
    else flags.push({label:'Normal location', level:'low'});
    // Device trust
    if(txn.device==='ATM'){ score += 10; flags.push({label:'ATM device risk', level:'med'}); }
    else flags.push({label:'Trusted device', level:'low'});
    return { score: Math.min(score, 99), flags };
  }
};

// ── ML Algorithms Simulation ───────────────────────────
window.ML = {
  randomForest(txn){
    let s = 0;
    if(txn.amount > 50000) s += 30;
    if(txn.isNight) s += 20;
    if(txn.device === 'ATM') s += 15;
    if(txn.type === 'UPI' && txn.amount > 20000) s += 10;
    return Math.min(Math.round(s + Math.random()*15), 99);
  },
  xgboost(txn){
    let s = txn.fraudScore * 0.85 + Math.random()*15;
    return Math.min(Math.round(s), 99);
  },
  neuralNet(txn){
    let s = txn.fraudScore * 0.92 + Math.random()*10;
    return Math.min(Math.round(s), 99);
  },
  logisticRegression(txn){
    let s = 0;
    if(txn.amount > 30000) s += 20;
    if(txn.isNight) s += 25;
    s += Math.random()*20;
    return Math.min(Math.round(s), 99);
  },
  ensemble(txn){
    const rf = window.ML.randomForest(txn);
    const xgb = window.ML.xgboost(txn);
    const nn = window.ML.neuralNet(txn);
    const lr = window.ML.logisticRegression(txn);
    const aba = window.ABA.analyze(txn).score;
    return Math.round((rf*0.3 + xgb*0.25 + nn*0.25 + lr*0.1 + aba*0.1));
  }
};

// ── Pagination helper ──────────────────────────────────
window.PAGE_SIZE = 15;
window.CURRENT_PAGE = 1;

function getPage(data, page, size){
  const start = (page-1)*size;
  return data.slice(start, start+size);
}

// Export as CSV
window.exportData = function(){
  const header = 'TxnID,Amount,Type,UPI,Location,Device,Time,MLScore,Status\n';
  const rows = window.FILTERED.map(t=>
    `${t.id},${t.amount},${t.type},${t.upi},${t.location},${t.device},${t.time},${t.fraudScore},${t.status}`
  ).join('\n');
  const blob = new Blob([header+rows], {type:'text/csv'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'fraudshield_dataset.csv';
  a.click();
  showToast('Dataset exported!','success');
};

// Filter
window.filterData = function(){
  const status = document.getElementById('filterStatus').value;
  const type = document.getElementById('filterType').value;
  window.FILTERED = window.DATASET.filter(t=>{
    const statusMatch = status==='all' || t.status===status;
    const typeMatch = type==='all' || t.type===type;
    return statusMatch && typeMatch;
  });
  window.CURRENT_PAGE = 1;
  renderTable();
  document.getElementById('dataCount').textContent = window.FILTERED.length + ' records';
};

// Search
window.searchTransactions = function(q){
  if(!q){ window.FILTERED=[...window.DATASET]; }
  else {
    const s=q.toLowerCase();
    window.FILTERED = window.DATASET.filter(t=>
      t.id.toLowerCase().includes(s)||t.upi.toLowerCase().includes(s)||
      t.location.toLowerCase().includes(s)||t.type.toLowerCase().includes(s)
    );
  }
  window.CURRENT_PAGE=1;
  if(document.getElementById('page-data').classList.contains('active')) renderTable();
};

// Render table
function renderTable(){
  const tbody = document.getElementById('dataTableBody');
  const page = getPage(window.FILTERED, window.CURRENT_PAGE, window.PAGE_SIZE);
  tbody.innerHTML = page.map(t=>{
    const scoreColor = t.fraudScore>70?'#ef4444':t.fraudScore>40?'#f59e0b':'#10b981';
    return `<tr>
      <td style="font-family:monospace;color:var(--accent)">${t.id}</td>
      <td style="font-weight:600">₹${t.amount.toLocaleString('en-IN')}</td>
      <td><span class="status-badge ${t.type==='UPI'?'legit':''}" style="background:rgba(124,58,237,0.15);color:#a78bfa">${t.type}</span></td>
      <td style="color:var(--text-secondary);font-size:0.8rem">${t.upi}</td>
      <td style="color:var(--text-secondary);font-size:0.8rem">${t.time}</td>
      <td>${t.location}</td>
      <td>
        <div class="flex items-center gap-1">
          <div class="score-bar"><div class="score-fill" style="width:${t.fraudScore}%;background:${scoreColor}"></div></div>
          <span style="font-size:0.8rem;font-weight:600;color:${scoreColor}">${t.fraudScore}%</span>
        </div>
      </td>
      <td><span class="status-badge ${t.status}">${t.isFraud?'FRAUD':'LEGIT'}</span></td>
      <td>
        ${t.isFraud?`<button class="alert-btn block" onclick="blockTransaction('${t.id}')">Block</button>`
        :`<button class="alert-btn review" onclick="reviewTransaction('${t.id}')">Review</button>`}
      </td>
    </tr>`;
  }).join('');
  renderPagination();
}

function renderPagination(){
  const total = Math.ceil(window.FILTERED.length / window.PAGE_SIZE);
  const pg = document.getElementById('pagination');
  let html = '';
  for(let i=1;i<=Math.min(total,10);i++){
    html+=`<button class="page-btn ${i===window.CURRENT_PAGE?'active':''}" onclick="goPage(${i})">${i}</button>`;
  }
  if(total>10) html+=`<span style="color:var(--text-secondary);padding:8px">...${total} pages</span>`;
  pg.innerHTML=html;
}

window.goPage = function(n){ window.CURRENT_PAGE=n; renderTable(); };
window.blockTransaction = function(id){ showToast(`Transaction ${id} blocked!`,'success'); };
window.reviewTransaction = function(id){ showToast(`Reviewing ${id}...`,'info'); };
