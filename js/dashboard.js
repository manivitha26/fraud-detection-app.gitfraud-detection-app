// =============================
// dashboard.js – Main controller
// =============================

// ── Auth Guard ─────────────────────────────────────────
const fsUser = JSON.parse(localStorage.getItem('fsUser') || '{}');
if(!fsUser.loggedIn) window.location.href = 'index.html';

// ── Toast ─────────────────────────────────────────────
const ICONS = { success:'✅', error:'🚨', warn:'⚠️', info:'ℹ️' };
const TITLES = { success:'Success', error:'Alert', warn:'Warning', info:'Info' };

window.showToast = function(msg, type='info', title=''){
  const t = document.getElementById('toast');
  if(!t) return;
  document.getElementById('toastIcon').textContent = ICONS[type]||ICONS.info;
  document.getElementById('toastTitle').textContent = title || TITLES[type];
  document.getElementById('toastMsg').textContent = msg;
  t.className = 'toast show ' + type;
  const p = document.getElementById('toastProgress');
  if(p) {
    p.style.animation='none'; p.offsetHeight; p.style.animation='';
    p.style.background = type==='success'?'var(--accent3)':type==='error'?'var(--danger)':type==='warn'?'var(--warning)':'var(--accent)';
  }
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>t.classList.remove('show'), 3500);
};

// ── Clock ─────────────────────────────────────────────
function updateClock(){
  const el = document.getElementById('topbarTime');
  if(el) el.textContent = new Date().toLocaleTimeString('en-IN',{hour12:false});
}
setInterval(updateClock, 1000); updateClock();

// ── Sidebar ────────────────────────────────────────────
window.toggleSidebar = function(){
  document.getElementById('sidebar').classList.toggle('open');
};

// ── User info ─────────────────────────────────────────
function setUserInfo(){
  const initial = (fsUser.name||'A')[0].toUpperCase();
  ['sidebarAvatar','topbarAvatar'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.textContent = initial;
  });
  const sn = document.getElementById('sidebarName');
  if(sn) sn.textContent = fsUser.name || 'Admin';
}

// ── Logout ────────────────────────────────────────────
window.logout = function(){
  localStorage.removeItem('fsUser');
  window.location.href = 'index.html';
};

// ── Page navigation ────────────────────────────────────
const PAGE_TITLES = {
  dashboard:'Dashboard', fraud:'Fraud Detection',
  data:'Transaction Data', upi:'UPI Monitor',
  charts:'Analytics', alerts:'Alerts', settings:'Settings'
};

window.showPage = function(name, el){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const pg = document.getElementById('page-'+name);
  if(pg) pg.classList.add('active');
  if(el) el.classList.add('active');
  document.getElementById('pageTitle').textContent = PAGE_TITLES[name]||name;

  // Lazy init
  if(name==='data'){ renderTable(); document.getElementById('dataCount').textContent = window.DATASET.length+' records'; }
  if(name==='charts') window.initCharts();
  if(name==='alerts') renderAlerts();
  if(name==='upi') renderUPILog();

  // Close sidebar on mobile
  if(window.innerWidth<768) document.getElementById('sidebar').classList.remove('open');
};

// ── KPI Counter Animation ──────────────────────────────
function animateCount(id, target, prefix='', suffix=''){
  const el = document.getElementById(id);
  if(!el) return;
  let count = 0;
  const step = Math.ceil(target/60);
  const timer = setInterval(()=>{
    count = Math.min(count+step, target);
    el.textContent = prefix + count.toLocaleString('en-IN') + suffix;
    if(count>=target) clearInterval(timer);
  }, 25);
}

function initKPIs(){
  const s = window.STATS;
  animateCount('kpiTotal', s.total);
  animateCount('kpiFraud', s.fraud);
  animateCount('kpiBlocked', s.blocked);
  setTimeout(()=>{ const el=document.getElementById('kpiRate'); if(el) el.textContent=s.fraudRate+'%'; }, 1000);
  animateCount('kpiSaved', Math.round(s.amountSaved/1000), '₹', 'K');
}

// ── Recent Alerts ──────────────────────────────────────
const LIVE_ALERTS = [];

function generateAlert(txn){
  return {
    id: txn.id,
    title: txn.fraudType || 'Suspicious Transaction',
    meta: `${txn.type} • ${txn.location} • ${txn.time}`,
    amount: '₹'+txn.amount.toLocaleString('en-IN'),
    score: txn.fraudScore,
    upi: txn.upi,
    time: txn.time
  };
}

function initAlerts(){
  const fraudTxns = window.DATASET.filter(t=>t.isFraud).slice(0,20);
  LIVE_ALERTS.push(...fraudTxns.map(generateAlert));
  renderRecentAlerts();
  renderAlerts();
}

function renderRecentAlerts(){
  const container = document.getElementById('recentAlerts');
  if(!container) return;
  container.innerHTML = LIVE_ALERTS.slice(0,5).map(a=>`
    <div class="alert-item" id="alert-${a.id}">
      <div class="alert-icon"><i class="fas fa-triangle-exclamation"></i></div>
      <div class="alert-body">
        <div class="alert-title">${a.title}</div>
        <div class="alert-meta">${a.meta}</div>
      </div>
      <div class="alert-amount">${a.amount}</div>
      <div class="alert-actions">
        <button class="alert-btn block" onclick="blockAlert('${a.id}')">Block</button>
        <button class="alert-btn review" onclick="reviewAlert('${a.id}')">Review</button>
      </div>
    </div>`).join('');
}

window.renderAlerts = function(){
  const c = document.getElementById('alertsContainer');
  if(!c) return;
  c.innerHTML = LIVE_ALERTS.map(a=>`
    <div class="alert-item" id="full-${a.id}">
      <div class="alert-icon"><i class="fas fa-triangle-exclamation"></i></div>
      <div class="alert-body">
        <div class="alert-title">${a.title} — ${a.upi}</div>
        <div class="alert-meta">${a.meta} • Risk Score: ${a.score}%</div>
      </div>
      <div class="alert-amount">${a.amount}</div>
      <div class="alert-actions">
        <button class="alert-btn block" onclick="blockAlert('${a.id}')">Block</button>
        <button class="alert-btn review" onclick="reviewAlert('${a.id}')">Review</button>
      </div>
    </div>`).join('') || '<p style="color:var(--text-secondary);text-align:center;padding:40px">No active alerts</p>';
};

window.clearAlerts = function(){
  LIVE_ALERTS.length=0;
  renderAlerts();
  document.getElementById('alertBadge').textContent='0';
  document.getElementById('notifCount').textContent='0';
  showToast('All alerts cleared','success');
};

window.blockAlert = function(id){
  const idx = LIVE_ALERTS.findIndex(a=>a.id===id);
  if(idx>-1) LIVE_ALERTS.splice(idx,1);
  document.getElementById('alert-'+id)?.remove();
  document.getElementById('full-'+id)?.remove();
  showToast('Transaction blocked!','success');
  updateBadge();
};

window.reviewAlert = function(id){ showToast('Opening review for '+id,'info'); };

function updateBadge(){
  const n = LIVE_ALERTS.length;
  document.getElementById('alertBadge').textContent = n;
  document.getElementById('notifCount').textContent = n;
}

// ── Fraud Scanner ──────────────────────────────────────
window.runFraudScan = function(){
  const amount = parseFloat(document.getElementById('scanAmount').value)||0;
  const upi = document.getElementById('scanUPI').value||'unknown@upi';
  const type = document.getElementById('scanType').value;
  const location = document.getElementById('scanLocation').value||'Unknown';
  const device = document.getElementById('scanDevice').value;
  const timeOfDay = document.getElementById('scanTime').value;

  if(!amount){ showToast('Please enter transaction amount','error'); return; }

  const txn = {
    amount, upi, type, location, device,
    isNight: timeOfDay==='night',
    fraudScore: 0
  };

  // Show result panel
  const panel = document.getElementById('scanResult');
  panel.style.display='block';
  panel.scrollIntoView({behavior:'smooth'});
  document.getElementById('verdictBadge').className='verdict-badge';
  document.getElementById('verdictBadge').textContent='ANALYZING...';
  document.getElementById('verdictText').textContent='Running ML & ABA algorithms...';
  document.getElementById('riskFactors').innerHTML='';
  document.getElementById('algoBreakdown').innerHTML='';

  // Animate score ring
  const circle = document.getElementById('scoreCircle');
  circle.style.stroke='#94a3b8';
  document.getElementById('scoreNum').textContent='...';

  setTimeout(()=>{
    // Run ensemble
    const rf = window.ML.randomForest(txn);
    const xgb = window.ML.xgboost(txn);
    const nn = window.ML.neuralNet(txn);
    const lr = window.ML.logisticRegression(txn);
    const aba = window.ABA.analyze(txn);
    const ensemble = Math.round(rf*0.3+xgb*0.25+nn*0.25+lr*0.1+aba.score*0.1);

    // Update ring
    const circumference = 339;
    const offset = circumference - (ensemble/100)*circumference;
    circle.style.strokeDashoffset = offset;
    const ringColor = ensemble>=70?'#ef4444':ensemble>=40?'#f59e0b':'#10b981';
    circle.style.stroke = ringColor;
    document.getElementById('scoreNum').textContent = ensemble;

    // Verdict
    const vb = document.getElementById('verdictBadge');
    const vt = document.getElementById('verdictText');
    if(ensemble>=70){
      vb.className='verdict-badge fraud'; vb.textContent='⚠ FRAUD DETECTED';
      vt.textContent='High-risk transaction detected. Auto-block recommended.';
      // Add to alerts
      LIVE_ALERTS.unshift({id:'TXN-NEW-'+Date.now(),title:'Manual Scan Alert',meta:type+' • '+location+' • Now',amount:'₹'+amount.toLocaleString('en-IN'),score:ensemble,upi,time:'Just now'});
      updateBadge();
      showToast('🚨 FRAUD DETECTED! Transaction blocked.','error');
    } else if(ensemble>=40){
      vb.className='verdict-badge review'; vb.textContent='⚡ REVIEW REQUIRED';
      vt.textContent='Moderate risk. Manual review recommended before processing.';
    } else {
      vb.className='verdict-badge safe'; vb.textContent='✓ SAFE';
      vt.textContent='Transaction appears legitimate. Low fraud probability.';
    }

    // Risk factors
    const rf_html = aba.flags.map(f=>`<span class="risk-tag ${f.level}">${f.label}</span>`).join('');
    document.getElementById('riskFactors').innerHTML=rf_html;

    // Algo breakdown
    const algos=[
      {name:'Random Forest',score:rf,color:'#00d4ff'},
      {name:'XGBoost',score:xgb,color:'#7c3aed'},
      {name:'Neural Net',score:nn,color:'#10b981'},
      {name:'ABA Score',score:aba.score,color:'#f59e0b'}
    ];
    document.getElementById('algoBreakdown').innerHTML=algos.map(a=>`
      <div class="algo-item">
        <div class="algo-name">${a.name}</div>
        <div class="algo-bar-wrap"><div class="algo-bar" style="width:${a.score}%;background:${a.color}"></div></div>
        <div class="algo-score" style="color:${a.color}">${a.score}%</div>
      </div>`).join('');

    // Add to live feed
    addToFeed({amount,type,upi,isFraud:ensemble>=70,score:ensemble});
  }, 1800);
};

// ── Live Fraud Feed ────────────────────────────────────
let feedCount = 0;
function addToFeed(txn){
  const feed = document.getElementById('fraudFeed');
  if(!feed) return;
  feedCount++;
  const cls = txn.isFraud?'fraud-item':'safe-item';
  const badge = txn.isFraud?'fraud':'safe';
  const label = txn.isFraud?'FRAUD':'SAFE';
  const displayScore = txn.score ?? txn.fraudScore ?? 0;
  const item = document.createElement('div');
  item.className='feed-item '+cls;
  item.innerHTML=`
    <span class="feed-badge ${badge}">${label}</span>
    <div style="flex:1">
      <div style="font-size:0.85rem;font-weight:600">${txn.type} – ₹${txn.amount.toLocaleString('en-IN')}</div>
      <div style="font-size:0.75rem;color:var(--text-secondary)">${txn.upi}</div>
    </div>
    <div style="font-size:0.8rem;font-weight:700;color:${txn.isFraud?'var(--danger)':'var(--accent3)'}">${displayScore}%</div>
    <div style="font-size:0.75rem;color:var(--text-secondary)">${new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</div>`;
  feed.insertBefore(item, feed.firstChild);
  if(feed.children.length>30) feed.removeChild(feed.lastChild);
}

// Auto-populate feed with random transactions
function startLiveFeed(){
  const fraudTxns = window.DATASET.slice(0,20);
  fraudTxns.forEach((t,i)=>{
    setTimeout(()=>addToFeed({...t, score: t.fraudScore}), i*800);
  });
  setInterval(()=>{
    const t = window.DATASET[Math.floor(Math.random()*window.DATASET.length)];
    addToFeed({...t, score: t.fraudScore});
  }, 3500);
}

// ── UPI Page ───────────────────────────────────────────
const upiTransactions = [];
let pendingUPI = null;

window.selectContact = function(upi){
  document.getElementById('upiTo').value = upi;
  showToast('Selected contact: '+upi, 'info');
};

window.initiateUPIPayment = function(){
  const to = document.getElementById('upiTo').value.trim();
  const amount = parseFloat(document.getElementById('upiAmount').value)||0;
  const note = document.getElementById('upiNote').value;
  const geotagEnabled = document.getElementById('upiGeotag').checked;
  if(!to||!amount){ showToast('Fill UPI ID and amount','error'); return; }

  // Show Radar
  const radar = document.getElementById('upiRadar');
  radar.style.display = 'flex';

  const status = document.getElementById('upiStatus');
  status.style.display='none';
  status.style.background='rgba(245,158,11,0.1)';
  status.style.border='1px solid rgba(245,158,11,0.3)';
  status.style.color='#f59e0b';
  status.textContent='🔍 Scanning with ML + ABA algorithms...';

  setTimeout(()=>{
    radar.style.display = 'none';
    status.style.display = 'block';

    const location = geotagEnabled ? "New Delhi, IN" : "Unknown";
    const txn = {amount,upi:to,type:'UPI',isNight:new Date().getHours()>=22,device:'Mobile',location,fraudScore:0};
    const score = window.ML.ensemble(txn);
    const isFraud = score >= 70;

    if(isFraud){
      status.style.background='rgba(239,68,68,0.1)';
      status.style.border='1px solid rgba(239,68,68,0.3)';
      status.style.color='var(--danger)';
      status.textContent='🚨 BLOCKED! High-risk UPI detected. Transaction prevented by AI.';
      upiTransactions.unshift({to,amount,note,score,isFraud:true,time:new Date().toLocaleTimeString()});
      LIVE_ALERTS.unshift({id:'UPI-'+Date.now(),title:'UPI Fraud Blocked',meta:'UPI • '+to+' • Now',amount:'₹'+amount.toLocaleString('en-IN'),score,upi:to,time:'Just now'});
      updateBadge();
      showToast('🚨 UPI fraud blocked by AI!','error');
      renderUPILog();
    } else {
      // Require OTP for safe transactions
      pendingUPI = {to, amount, note, score};
      status.textContent='✅ Transaction safe. OTP required to authorize payment.';
      status.style.background='rgba(0,212,255,0.05)';
      status.style.border='1px solid rgba(0,212,255,0.2)';
      status.style.color='var(--accent)';
      setTimeout(()=>{ document.getElementById('upiOtpModal').style.display='flex'; }, 500);
    }
  }, 1800);
};

// UPI OTP functions
window.moveUOtp = function(el, prevId, nextId){
  if(el.value.length===1 && nextId) document.getElementById(nextId).focus();
  if(el.value.length===0 && prevId) document.getElementById(prevId).focus();
};
window.closeUpiOtp = function(){ document.getElementById('upiOtpModal').style.display='none'; pendingUPI=null; };
window.verifyUpiOtp = function(){
  const boxes = ['uotpA','uotpB','uotpC','uotpD','uotpE','uotpF'].map(id=>document.getElementById(id).value);
  if(boxes.join('').length<6){ showToast('Enter complete 6-digit OTP','error'); return; }
  closeUpiOtp();
  if(!pendingUPI) return;
  const {to,amount,note,score} = pendingUPI;
  upiTransactions.unshift({to,amount,note,score,isFraud:false,time:new Date().toLocaleTimeString()});
  const status = document.getElementById('upiStatus');
  status.style.background='rgba(16,185,129,0.1)';
  status.style.border='1px solid rgba(16,185,129,0.3)';
  status.style.color='var(--accent3)';
  status.textContent='✅ OTP Verified! ₹'+amount.toLocaleString('en-IN')+' sent to '+to;
  showToast('UPI payment authorized & completed!','success');
  pendingUPI=null;
  renderUPILog();
};


window.renderUPILog = function(){
  const log = document.getElementById('upiLog');
  if(!log) return;
  if(!upiTransactions.length){
    log.innerHTML='<p style="color:var(--text-secondary);font-size:0.85rem;padding:20px;text-align:center">No UPI transactions yet</p>';
    return;
  }
  log.innerHTML = upiTransactions.map(t=>`
    <div class="upi-log-item">
      <i class="fas ${t.isFraud?'fa-ban':'fa-check-circle'}" style="color:${t.isFraud?'var(--danger)':'var(--accent3)'}"></i>
      <div style="flex:1">
        <div style="font-weight:600">${t.to}</div>
        <div style="font-size:0.75rem;color:var(--text-secondary)">${t.time}</div>
      </div>
      <div style="font-weight:700;color:${t.isFraud?'var(--danger)':'var(--accent3)'}">₹${t.amount.toLocaleString('en-IN')}</div>
      <span class="status-badge ${t.isFraud?'fraud':'legit'}">${t.isFraud?'BLOCKED':'SENT'}</span>
    </div>`).join('');
};

// Settings
window.updateSetting = function(key,val){ showToast(key+' '+(val?'enabled':'disabled'),'success'); };
window.updateThreshold = function(val){
  document.getElementById('thresholdValue').textContent=val;
  showToast('Threshold set to '+val+'%','info');
};

// ── Face Detection Modal ────────────────────────────────
window.openFaceModal = function(){
  document.getElementById('faceModal').style.display='flex';
  const fill = document.getElementById('faceScanFill');
  const title = document.getElementById('faceModalTitle');
  const text = document.getElementById('faceModalText');
  fill.style.width='0%';
  title.textContent='Face Detection Active';
  text.textContent='Scanning biometric data...';
  let p=0;
  const iv = setInterval(()=>{
    p+=4; fill.style.width=p+'%';
    if(p>=100){
      clearInterval(iv);
      title.textContent='✓ Identity Verified';
      text.textContent='Face authentication successful';
      setTimeout(()=>{ closeFaceModal(); showToast('Face ID verified!','success'); }, 800);
    }
  }, 60);
};
window.closeFaceModal = function(){ document.getElementById('faceModal').style.display='none'; };

// ── INIT ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', ()=>{
  setUserInfo();
  initKPIs();
  initAlerts();
  window.initCharts();
  startLiveFeed();
  updateBadge();
});
