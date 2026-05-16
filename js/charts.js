// =============================
// charts.js – All Chart.js visualisations
// =============================

Chart.defaults.color = '#94a3b8';
Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
Chart.defaults.font.family = 'Inter';

let mainChart, donutChart, trendChart, amountChart, mlChart, hourChart, geoChart, upiChart;

// ── Gradient helper ────────────────────────────────────
function makeGradient(ctx, color1, color2){
  const g = ctx.createLinearGradient(0,0,0,300);
  g.addColorStop(0, color1);
  g.addColorStop(1, color2);
  return g;
}

// ── MAIN LINE CHART (Transactions vs Fraud real-time) ──
function initMainChart(){
  const ctx = document.getElementById('mainChart');
  if(!ctx) return;
  const labels = Array.from({length:20},(_,i)=> {
    const d = new Date(); d.setMinutes(d.getMinutes()-i*3);
    return d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
  }).reverse();

  mainChart = new Chart(ctx, {
    type:'line',
    data:{
      labels,
      datasets:[{
        label:'Transactions',
        data: Array.from({length:20},()=>Math.round(Math.random()*80+40)),
        borderColor:'#00d4ff',
        backgroundColor: function(context){
          return makeGradient(context.chart.ctx,'rgba(0,212,255,0.3)','rgba(0,212,255,0)');
        },
        fill:true, tension:0.4, pointRadius:3,
        pointBackgroundColor:'#00d4ff', borderWidth:2
      },{
        label:'Fraud',
        data: Array.from({length:20},()=>Math.round(Math.random()*8+1)),
        borderColor:'#ef4444',
        backgroundColor: function(context){
          return makeGradient(context.chart.ctx,'rgba(239,68,68,0.3)','rgba(239,68,68,0)');
        },
        fill:true, tension:0.4, pointRadius:3,
        pointBackgroundColor:'#ef4444', borderWidth:2
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:true,
      animation:{duration:800},
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,0.04)'},ticks:{font:{size:10}}},
        y:{grid:{color:'rgba(255,255,255,0.04)'},ticks:{font:{size:10}}}
      }
    }
  });
}

// ── DONUT CHART (Fraud by type) ────────────────────────
function initDonutChart(){
  const ctx = document.getElementById('donutChart');
  if(!ctx) return;
  donutChart = new Chart(ctx,{
    type:'doughnut',
    data:{
      labels:['Card Cloning','Phishing','SIM Swap','Account Takeover','Fake UPI','Identity Theft'],
      datasets:[{
        data:[28,22,18,15,10,7],
        backgroundColor:['#ef4444','#f59e0b','#7c3aed','#00d4ff','#10b981','#ec4899'],
        borderWidth:0, hoverOffset:8
      }]
    },
    options:{
      responsive:true, cutout:'68%',
      plugins:{legend:{position:'bottom',labels:{font:{size:10},padding:12}}}
    }
  });
}

// ── TREND CHART (30 days) ──────────────────────────────
function initTrendChart(){
  const ctx = document.getElementById('trendChart');
  if(!ctx) return;
  const labels = Array.from({length:30},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-29+i);
    return d.toLocaleDateString('en-IN',{month:'short',day:'numeric'});
  });
  trendChart = new Chart(ctx,{
    type:'bar',
    data:{
      labels,
      datasets:[{
        label:'Fraud Detected',
        data: Array.from({length:30},()=>Math.round(Math.random()*15+2)),
        backgroundColor: labels.map((_,i)=>i>=25?'#ef4444':'rgba(239,68,68,0.5)'),
        borderRadius:4
      }]
    },
    options:{
      responsive:true,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{display:false},ticks:{font:{size:9},maxRotation:45}},
        y:{grid:{color:'rgba(255,255,255,0.04)'}}
      }
    }
  });
}

// ── AMOUNT DISTRIBUTION ────────────────────────────────
function initAmountChart(){
  const ctx = document.getElementById('amountChart');
  if(!ctx) return;
  amountChart = new Chart(ctx,{
    type:'bar',
    data:{
      labels:['₹0-1K','₹1K-5K','₹5K-20K','₹20K-50K','₹50K-1L','>₹1L'],
      datasets:[
        {label:'Normal',data:[180,220,150,80,40,15],backgroundColor:'rgba(0,212,255,0.6)',borderRadius:4},
        {label:'Fraud',data:[5,12,18,22,30,20],backgroundColor:'rgba(239,68,68,0.7)',borderRadius:4}
      ]
    },
    options:{
      responsive:true,
      plugins:{legend:{labels:{font:{size:10}}}},
      scales:{
        x:{grid:{display:false}},
        y:{grid:{color:'rgba(255,255,255,0.04)'}}
      }
    }
  });
}

// ── ML ALGORITHM PERFORMANCE ───────────────────────────
function initMLChart(){
  const ctx = document.getElementById('mlChart');
  if(!ctx) return;
  mlChart = new Chart(ctx,{
    type:'radar',
    data:{
      labels:['Accuracy','Precision','Recall','F1 Score','AUC-ROC','Speed'],
      datasets:[
        {label:'Random Forest',data:[99,97,94,95,98,85],borderColor:'#00d4ff',backgroundColor:'rgba(0,212,255,0.1)',pointBackgroundColor:'#00d4ff',borderWidth:2},
        {label:'XGBoost',data:[98,96,96,96,99,80],borderColor:'#7c3aed',backgroundColor:'rgba(124,58,237,0.1)',pointBackgroundColor:'#7c3aed',borderWidth:2},
        {label:'ABA',data:[95,98,90,94,96,95],borderColor:'#10b981',backgroundColor:'rgba(16,185,129,0.1)',pointBackgroundColor:'#10b981',borderWidth:2}
      ]
    },
    options:{
      responsive:true,
      plugins:{legend:{labels:{font:{size:10}}}},
      scales:{r:{grid:{color:'rgba(255,255,255,0.08)'},ticks:{display:false},min:80,max:100}}
    }
  });
}

// ── HOUR OF DAY CHART ──────────────────────────────────
function initHourChart(){
  const ctx = document.getElementById('hourChart');
  if(!ctx) return;
  const hours = Array.from({length:24},(_,i)=>i+':00');
  const fraudByHour = [8,5,4,6,3,2,1,3,5,4,3,6,8,7,5,4,6,8,10,12,15,18,14,11];
  hourChart = new Chart(ctx,{
    type:'line',
    data:{
      labels:hours,
      datasets:[{
        label:'Fraud Events',
        data:fraudByHour,
        borderColor:'#f59e0b',
        backgroundColor:'rgba(245,158,11,0.1)',
        fill:true, tension:0.4, pointRadius:2,
        pointBackgroundColor:'#f59e0b'
      }]
    },
    options:{
      responsive:true,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,0.04)'},ticks:{font:{size:9}}},
        y:{grid:{color:'rgba(255,255,255,0.04)'}}
      }
    }
  });
}

// ── GEO CHART (City-wise) ──────────────────────────────
function initGeoChart(){
  const ctx = document.getElementById('geoChart');
  if(!ctx) return;
  geoChart = new Chart(ctx,{
    type:'bar',
    data:{
      labels:['Mumbai','Delhi','Bengaluru','Hyderabad','Chennai','Kolkata','Pune','Ahmedabad','Jaipur','Lucknow'],
      datasets:[
        {label:'Total Txns',data:[85,78,65,52,48,42,38,35,28,22],backgroundColor:'rgba(0,212,255,0.4)',borderRadius:4},
        {label:'Fraud',data:[12,10,8,7,6,5,4,3,2,2],backgroundColor:'rgba(239,68,68,0.7)',borderRadius:4}
      ]
    },
    options:{
      responsive:true,
      plugins:{legend:{labels:{font:{size:10}}}},
      scales:{
        x:{grid:{display:false}},
        y:{grid:{color:'rgba(255,255,255,0.04)'}}
      }
    }
  });
}

// ── UPI CHART (hourly risk) ────────────────────────────
function initUPIChart(){
  const ctx = document.getElementById('upiChart');
  if(!ctx) return;
  upiChart = new Chart(ctx,{
    type:'bar',
    data:{
      labels:['@ybl','@oksbi','@okaxis','@paytm','@upi','@icici','@hdfcbank'],
      datasets:[{
        label:'Fraud Risk Score',
        data:[42,28,35,55,22,18,15],
        backgroundColor:['#ef4444','#f59e0b','#ef4444','#ef4444','#10b981','#10b981','#10b981'],
        borderRadius:6
      }]
    },
    options:{
      responsive:true,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{display:false}},
        y:{max:100,grid:{color:'rgba(255,255,255,0.04)'}}
      }
    }
  });
}

// ── Real-time chart update ─────────────────────────────
function updateMainChart(){
  if(!mainChart) return;
  const now = new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
  mainChart.data.labels.push(now);
  mainChart.data.labels.shift();
  mainChart.data.datasets[0].data.push(Math.round(Math.random()*80+40));
  mainChart.data.datasets[0].data.shift();
  mainChart.data.datasets[1].data.push(Math.round(Math.random()*8+1));
  mainChart.data.datasets[1].data.shift();
  mainChart.update('none');
}

// Init all charts
window.initCharts = function(){
  initMainChart();
  initDonutChart();
  initTrendChart();
  initAmountChart();
  initMLChart();
  initHourChart();
  initGeoChart();
  initUPIChart();
  setInterval(updateMainChart, 4000);
};
