// =============================
// auth.js – Advanced Auth Controller
// =============================

// ── Toast ─────────────────────────────────────────────
const ICONS = { success:'✅', error:'🚨', warn:'⚠️', info:'ℹ️' };
const TITLES = { success:'Success', error:'Alert', warn:'Warning', info:'Info' };

function showToast(msg, type='info', title=''){
  const t = document.getElementById('toast');
  document.getElementById('toastIcon').textContent = ICONS[type]||ICONS.info;
  document.getElementById('toastTitle').textContent = title || TITLES[type];
  document.getElementById('toastMsg').textContent = msg;
  t.className = 'toast show ' + type;
  // reset progress bar
  const p = document.getElementById('toastProgress');
  p.style.animation='none'; p.offsetHeight; p.style.animation='';
  p.style.background = type==='success'?'var(--accent3)':type==='error'?'var(--danger)':type==='warn'?'var(--warning)':'var(--accent)';
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>t.classList.remove('show'), 3500);
}

// ── Tab Switch ────────────────────────────────────────
function switchTab(tab){
  ['login','signup'].forEach(t=>{
    document.getElementById(t+'Tab').classList.toggle('active', t===tab);
    document.getElementById(t+'Form').classList.toggle('active', t===tab);
  });
  if(tab==='login') document.getElementById('otpSection').style.display='none';
}

// ── Password Toggle ───────────────────────────────────
function togglePass(id, icon){
  const inp = document.getElementById(id);
  if(inp.type==='password'){ inp.type='text'; icon.className=icon.className.replace('fa-eye','fa-eye-slash'); }
  else { inp.type='password'; icon.className=icon.className.replace('fa-eye-slash','fa-eye'); }
}

// ── Field Validation ──────────────────────────────────
function validateField(input, type){
  const iconId = input.id + 'Icon';
  const icon = document.getElementById(iconId);
  let valid = false;
  if(type==='email') valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
  if(type==='name') valid = input.value.trim().length >= 2;
  input.className = input.className.replace(/input-error|input-success/g,'').trim();
  input.classList.add(valid ? 'input-success' : (input.value ? 'input-error' : ''));
  if(icon){ icon.textContent = valid?'✓':''; icon.style.color = valid?'var(--accent3)':'var(--danger)'; icon.classList.toggle('show', !!input.value); }
  return valid;
}

// ── Password Strength ─────────────────────────────────
function checkStrength(val){
  const fill = document.getElementById('strengthFill');
  const text = document.getElementById('strengthText');
  let score=0;
  if(val.length>=8) score++;
  if(val.length>=12) score++;
  if(/[A-Z]/.test(val)) score++;
  if(/[0-9]/.test(val)) score++;
  if(/[^A-Za-z0-9]/.test(val)) score++;
  const levels=[
    {pct:0,color:'transparent',label:'Enter password'},
    {pct:20,color:'#ff3d3d',label:'Very weak'},
    {pct:40,color:'#ff6b35',label:'Weak'},
    {pct:60,color:'#ffb800',label:'Fair'},
    {pct:80,color:'#00d4ff',label:'Good'},
    {pct:100,color:'#00ffa3',label:'Strong 💪'}
  ];
  const lvl = levels[Math.min(score, levels.length-1)];
  fill.style.width=lvl.pct+'%';
  fill.style.background=lvl.color;
  text.textContent=lvl.label;
  text.style.color=lvl.color;
}

// ── OTP Input Handler ─────────────────────────────────
function otpInput(el, prevId, nextId){
  el.value = el.value.replace(/\D/,'');
  if(el.value){ el.classList.add('filled'); if(nextId) document.getElementById(nextId)?.focus(); }
  else el.classList.remove('filled');
}
function otpKeydown(e, el, prevId, nextId){
  if(e.key==='Backspace'&&!el.value&&prevId) document.getElementById(prevId)?.focus();
  if(e.key==='ArrowLeft'&&prevId) document.getElementById(prevId)?.focus();
  if(e.key==='ArrowRight'&&nextId) document.getElementById(nextId)?.focus();
}

// ── OTP Countdown ─────────────────────────────────────
let countdownTimer;
function startCountdown(sec=30){
  const circle = document.getElementById('countdownCircle');
  const numEl = document.getElementById('countdownNum');
  const resendBtn = document.getElementById('resendBtn');
  const circumference = 113;
  if(resendBtn) resendBtn.disabled=true;
  clearInterval(countdownTimer);
  let remaining = sec;
  countdownTimer = setInterval(()=>{
    remaining--;
    if(numEl) numEl.textContent = remaining;
    if(circle) circle.style.strokeDashoffset = circumference*(1-remaining/sec);
    if(remaining<=0){
      clearInterval(countdownTimer);
      if(numEl) numEl.textContent = '↺';
      if(circle) circle.style.stroke='rgba(255,255,255,0.2)';
      if(resendBtn){ resendBtn.disabled=false; }
    }
  }, 1000);
}

function resendOTP(){
  showToast('New OTP sent to your registered number','success','OTP Resent');
  document.querySelectorAll('.otp-box').forEach(b=>{ b.value=''; b.classList.remove('filled'); });
  document.getElementById('otp1')?.focus();
  const circle = document.getElementById('countdownCircle');
  if(circle){ circle.style.stroke='var(--accent)'; circle.style.strokeDashoffset='0'; }
  startCountdown(30);
}

// ── Login Handler ─────────────────────────────────────
function handleLogin(){
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPassword').value;
  if(!email||!pass){ showToast('Please enter your email and password','error','Missing Fields'); return; }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ showToast('Enter a valid email address','error','Invalid Email'); return; }

  const btn = document.getElementById('loginBtn');
  btn.innerHTML='<i class="fas fa-circle-notch fa-spin"></i> Verifying credentials...';
  btn.disabled=true;

  setTimeout(()=>{
    btn.innerHTML='<i class="fas fa-shield-check"></i> Sign In Securely';
    btn.disabled=false;

    const name = email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1);
    sessionStorage.setItem('pendingEmail', email);
    sessionStorage.setItem('pendingName', name);

    // Show OTP
    document.getElementById('otpSection').style.display='block';
    document.getElementById('otpSection').scrollIntoView({behavior:'smooth'});
    document.getElementById('otp1')?.focus();
    showToast('OTP sent to your registered mobile','success','Authentication Step 2');
    startCountdown(30);
  }, 1400);
}

// ── Verify OTP ────────────────────────────────────────
function verifyOTP(){
  const otp = ['otp1','otp2','otp3','otp4','otp5','otp6'].map(id=>document.getElementById(id)?.value||'').join('');
  if(otp.length<6){ showToast('Please enter all 6 digits','error','Incomplete OTP'); return; }

  // Animate boxes
  document.querySelectorAll('.otp-box').forEach(b=>{ b.style.borderColor='var(--accent3)'; b.style.color='var(--accent3)'; });

  showToast('Verifying OTP...','info','Please wait');
  setTimeout(()=>{
    const name = sessionStorage.getItem('pendingName') || 'User';
    const email = sessionStorage.getItem('pendingEmail') || 'user@demo.com';
    localStorage.setItem('fsUser', JSON.stringify({ name, email, loggedIn:true, loginTime:Date.now() }));
    showToast('Welcome back, '+name+'!','success','Login Successful');
    setTimeout(()=>window.location.href='dashboard.html', 900);
  }, 1000);
}

// ── Signup Handler ────────────────────────────────────
function handleSignup(){
  const first   = document.getElementById('signupFirst').value.trim();
  const last    = document.getElementById('signupLast').value.trim();
  const email   = document.getElementById('signupEmail').value.trim();
  const phone   = document.getElementById('signupPhone').value.trim();
  const pass    = document.getElementById('signupPassword').value;
  const confirm = document.getElementById('signupConfirm').value;
  const terms   = document.getElementById('termsAccept').checked;

  if(!first||!last||!email||!phone||!pass){ showToast('Please fill in all fields','error','Incomplete Form'); return; }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ showToast('Enter a valid email address','error','Invalid Email'); return; }
  if(pass.length<8){ showToast('Password must be at least 8 characters','error','Weak Password'); return; }
  if(pass!==confirm){ showToast('Passwords do not match','error','Mismatch'); return; }
  if(!terms){ showToast('Please accept the terms to continue','warn','Terms Required'); return; }

  showToast('Creating your secure account...','info','Setting up');
  setTimeout(()=>{
    const name = first+' '+last;
    localStorage.setItem('fsUser', JSON.stringify({ name, email, loggedIn:true, loginTime:Date.now() }));
    showToast('Account created successfully!','success','Welcome '+first);
    setTimeout(()=>window.location.href='dashboard.html', 900);
  }, 1600);
}

// ── Biometric ─────────────────────────────────────────
function biometricLogin(type){
  const modal = document.getElementById('bioModal');
  const icon  = document.getElementById('bioIcon');
  const title = document.getElementById('bioTitle');
  const text  = document.getElementById('bioText');
  const fill  = document.getElementById('bioFill');
  const status= document.getElementById('bioStatus');

  if(type==='fingerprint'){
    icon.textContent='🔐'; title.textContent='Fingerprint Authentication';
    text.textContent='Place your finger on the sensor';
  } else {
    icon.textContent='😐'; title.textContent='Face ID Authentication';
    text.textContent='Look directly at your camera';
  }

  fill.style.width='0%'; fill.style.background='linear-gradient(90deg,var(--accent),var(--accent2))';
  modal.style.display='flex'; let p=0;

  const msgs = type==='fingerprint'
    ? ['Detecting fingerprint...','Analyzing ridges...','Matching pattern...','Verified ✓']
    : ['Detecting face...','Mapping facial points...','Comparing biometrics...','Identity confirmed ✓'];

  let step=0;
  const iv = setInterval(()=>{
    p += 3; fill.style.width=p+'%';
    if(p===25||p===50||p===75) { step++; if(status) status.textContent=msgs[step]||msgs[3]; }
    if(p>=100){
      clearInterval(iv);
      fill.style.background='linear-gradient(90deg,var(--accent3),var(--accent))';
      title.textContent='✓ Authenticated!';
      text.textContent='';
      if(status) status.textContent=msgs[3];
      localStorage.setItem('fsUser', JSON.stringify({ name:'Demo User', email:'demo@fraudshield.com', loggedIn:true }));
      setTimeout(()=>{ closeBioModal(); window.location.href='dashboard.html'; }, 700);
    }
  }, 70);
}
function closeBioModal(){ document.getElementById('bioModal').style.display='none'; }

// ── Auto-redirect ─────────────────────────────────────
window.addEventListener('DOMContentLoaded',()=>{
  const u = JSON.parse(localStorage.getItem('fsUser')||'{}');
  if(u.loggedIn) window.location.href='dashboard.html';
});
