// NİKTA 2.0 PWA - tarayıcı tabanlı araştırma prototipi
"use strict";

const CFG = {
  min: 0.02, max: 1.0, start: 0.80,
  maxTrials: 100, targetReversals: 12,
  firstStep: 0.15, laterStep: 0.075,
  stimulusMs: 500, background: 64
};

const $ = id => document.getElementById(id);
const screens = ["homeScreen","testScreen","resultsScreen","simulationScreen"];
let staircase, rows, currentDigit, currentContrast, responseStartedAt;
let stimulusTimer = null, sessionCode = "";

function showScreen(id) {
  screens.forEach(s => $(s).classList.toggle("active", s === id));
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

class AdaptiveStaircase {
  constructor() {
    this.x = Math.log10(CFG.start);
    this.low = Math.log10(CFG.min);
    this.high = Math.log10(CFG.max);
    this.correctStreak = 0;
    this.previousDirection = 0;
    this.reversals = [];
    this.trials = 0;
  }
  get contrast() { return 10 ** this.x; }
  update(correct) {
    this.trials++;
    let direction = 0;
    if (correct) {
      this.correctStreak++;
      if (this.correctStreak === 2) {
        direction = -1;
        this.correctStreak = 0;
      }
    } else {
      direction = 1;
      this.correctStreak = 0;
    }
    if (direction) {
      const step = this.reversals.length < 4 ? CFG.firstStep : CFG.laterStep;
      const nextX = clamp(this.x + direction * step, this.low, this.high);
      if (nextX !== this.x) {
        if (this.previousDirection !== 0 && direction !== this.previousDirection) {
          this.reversals.push(this.x);
        }
        this.previousDirection = direction;
        this.x = nextX;
      }
    }
    const finished = this.reversals.length >= CFG.targetReversals ||
                     this.trials >= CFG.maxTrials;
    const threshold = this.reversals.length >= CFG.targetReversals
      ? 10 ** mean(this.reversals.slice(-8)) : null;
    return {finished, threshold, reversalCount:this.reversals.length};
  }
}
function mean(a) { return a.reduce((s,v)=>s+v,0)/a.length; }

function drawDigit(digit, contrast) {
  const canvas = $("stimulus");
  const ctx = canvas.getContext("2d");
  const bg = CFG.background;
  const fg = Math.round(bg + 191 * clamp(contrast, CFG.min, CFG.max));
  ctx.fillStyle = `rgb(${bg},${bg},${bg})`;
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = `rgb(${fg},${fg},${fg})`;
  ctx.font = "bold 170px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(digit), canvas.width/2, canvas.height/2 + 5);
}
function clearStimulus() {
  const ctx = $("stimulus").getContext("2d");
  ctx.clearRect(0,0,$("stimulus").width,$("stimulus").height);
  ctx.fillStyle = "#404040";
  ctx.fillRect(0,0,$("stimulus").width,$("stimulus").height);
}

function startTest() {
  staircase = new AdaptiveStaircase();
  rows = [];
  sessionCode = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())).slice(0,12);
  $("feedback").textContent = "";
  $("thresholdResult").textContent = "";
  showScreen("testScreen");
  nextTrial();
}
function nextTrial() {
  if (staircase.trials >= CFG.maxTrials) return finishTest(null);
  currentDigit = Math.floor(Math.random()*10);
  currentContrast = staircase.contrast;
  $("answerArea").classList.add("hidden");
  $("stimulusHint").textContent = "Rakamı inceleyin…";
  $("trialLabel").textContent = `Deneme ${staircase.trials+1} / ${CFG.maxTrials}`;
  $("reversalLabel").textContent = `Yön değişimi: ${staircase.reversals.length} / ${CFG.targetReversals}`;
  $("progressFill").style.width = `${100*staircase.trials/CFG.maxTrials}%`;
  drawDigit(currentDigit,currentContrast);
  if (stimulusTimer) clearTimeout(stimulusTimer);
  stimulusTimer = setTimeout(() => {
    clearStimulus();
    $("stimulusHint").textContent = "Rakam kaldırıldı. Cevabınızı girin.";
    $("answerArea").classList.remove("hidden");
    $("answerInput").value = "";
    $("answerInput").focus();
    // Tepki süresi, rakam kaldırıldıktan ve cevap alanı açıldıktan sonra başlar.
    responseStartedAt = performance.now();
  }, CFG.stimulusMs);
}
function submitAnswer() {
  if ($("answerArea").classList.contains("hidden")) return;
  const raw = $("answerInput").value.trim();
  if (!/^[0-9]$/.test(raw)) {
    $("feedback").textContent = "Lütfen 0 ile 9 arasında tek bir rakam girin.";
    return;
  }
  const answer = Number(raw);
  const rt = (performance.now()-responseStartedAt)/1000;
  const correct = answer === currentDigit;
  const result = staircase.update(correct);
  rows.push({
    trial: staircase.trials, digit: currentDigit, contrast: currentContrast,
    answer, correct, reactionTime: rt, reversals: result.reversalCount
  });
  $("answerArea").classList.add("hidden");
  $("feedback").textContent = correct ? "Yanıt kaydedildi." : "Yanıt kaydedildi.";
  $("reversalLabel").textContent = `Yön değişimi: ${result.reversalCount} / ${CFG.targetReversals}`;
  if (result.finished) setTimeout(()=>finishTest(result.threshold),350);
  else setTimeout(nextTrial,350);
}
function finishTest(threshold) {
  if (stimulusTimer) clearTimeout(stimulusTimer);
  clearStimulus();
  if (!rows.length) { showScreen("homeScreen"); return; }
  const correctN = rows.filter(r=>r.correct).length;
  const avgRt = mean(rows.map(r=>r.reactionTime));
  $("accuracyMetric").textContent = `${(100*correctN/rows.length).toFixed(1)}%`;
  $("trialsMetric").textContent = rows.length;
  $("timeMetric").textContent = `${avgRt.toFixed(2)} sn`;
  $("reversalMetric").textContent = `${staircase.reversals.length}`;
  $("thresholdResult").textContent = threshold === null
    ? "12 yön değişimine ulaşılamadığı için eşik tahmini hesaplanmadı. 100 deneme sınırına ulaşılmış olabilir."
    : `Son 8 yön değişimine dayalı sayısal eşik tahmini: ${threshold.toFixed(4)} (fiziksel/klinik kontrast ölçümü değildir).`;
  drawResultsChart();
  showScreen("resultsScreen");
}
function drawResultsChart() {
  const c=$("resultChart"), ctx=c.getContext("2d");
  const w=c.width,h=c.height,pad=48;
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle="#dce5eb";ctx.lineWidth=1;
  for(let i=0;i<=4;i++){
    const y=pad+(h-2*pad)*i/4;
    ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(w-pad,y);ctx.stroke();
  }
  ctx.fillStyle="#667583";ctx.font="14px Arial";
  ctx.fillText("Kontrast",w/2-20,h-10);
  ctx.fillText("1.0",8,pad+4);ctx.fillText("0.0",8,h-pad+4);
  const maxTrial=Math.max(1,rows.length-1);
  rows.forEach((r,i)=>{
    const x=pad+(w-2*pad)*i/maxTrial;
    const y=h-pad-(h-2*pad)*((r.contrast-CFG.min)/(CFG.max-CFG.min));
    ctx.fillStyle=r.correct?"#246b91":"#d28b36";
    ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
  });
  ctx.fillStyle="#667583";ctx.fillText("Denemeler →",w-pad-85,h-10);
}
function downloadCsv() {
  const header=["session_code","trial","shown_digit","contrast_numeric","user_answer","correct","response_time_seconds","reversal_count"];
  const lines=[header.join(",")];
  rows.forEach(r=>lines.push([
    sessionCode,r.trial,r.digit,r.contrast.toFixed(6),r.answer,
    r.correct?1:0,r.reactionTime.toFixed(4),r.reversals
  ].join(",")));
  const blob=new Blob(["\ufeff"+lines.join("\n")],{type:"text/csv;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");a.href=url;a.download=`nikta_${sessionCode}.csv`;a.click();
  URL.revokeObjectURL(url);
}

// Sentetik yanıt modeli: insan verisi değildir.
function simulateOne(theta,seed) {
  let s=seed>>>0;
  const rand=()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296;};
  let x=Math.log10(CFG.start), streak=0, prev=0, rev=[];
  const q=1/Math.sqrt(2);
  const b=Math.log((q-.10)/(.98-q));
  for(let n=1;n<=CFG.maxTrials;n++){
    const p=.10+.88/(1+Math.exp(-(b+8*(x-Math.log10(theta)))));
    const correct=rand()<p;
    let dir=0;
    if(correct){streak++;if(streak===2){dir=-1;streak=0;}}
    else{dir=1;streak=0;}
    if(dir){
      const step=rev.length<4?CFG.firstStep:CFG.laterStep;
      const nx=clamp(x+dir*step,Math.log10(CFG.min),Math.log10(CFG.max));
      if(nx!==x){if(prev!==0&&dir!==prev)rev.push(x);prev=dir;x=nx;}
    }
    if(rev.length>=CFG.targetReversals)return {estimate:10**mean(rev.slice(-8)),trials:n};
  }
  return {estimate:null,trials:CFG.maxTrials};
}
function runSimulation() {
  showScreen("simulationScreen");
  $("simulationStatus").textContent="3 eşik düzeyi için 100'er sentetik oturum hesaplanıyor…";
  $("simulationRows").innerHTML="";
  const levels=[.08,.20,.45];
  const output=[];
  levels.forEach((theta,g)=>{
    const estimates=[],trialCounts=[];
    for(let i=0;i<100;i++){
      const r=simulateOne(theta,20261208+g*1000+i);
      trialCounts.push(r.trials);if(r.estimate!==null)estimates.push(r.estimate);
    }
    const avg=estimates.length?mean(estimates):NaN;
    const mae=estimates.length?mean(estimates.map(v=>Math.abs(v-theta))):NaN;
    output.push({theta,done:estimates.length,avg,mae,trials:mean(trialCounts)});
  });
  output.forEach(r=>{
    const tr=document.createElement("tr");
    [r.theta.toFixed(2),`${r.done}/100`,Number.isFinite(r.avg)?r.avg.toFixed(4):"—",
     Number.isFinite(r.mae)?r.mae.toFixed(4):"—",r.trials.toFixed(1)]
      .forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.appendChild(td);});
    $("simulationRows").appendChild(tr);
  });
  $("simulationStatus").textContent="Simülasyon tamamlandı. Sonuçlar yalnızca belirtilen sentetik modele aittir.";
}

$("startBtn").addEventListener("click",startTest);
$("understood").addEventListener("change",e=>$("startBtn").disabled=!e.target.checked);
$("answerBtn").addEventListener("click",submitAnswer);
$("answerInput").addEventListener("keydown",e=>{if(e.key==="Enter")submitAnswer();});
$("cancelBtn").addEventListener("click",()=>{if(stimulusTimer)clearTimeout(stimulusTimer);showScreen("homeScreen");});
$("downloadBtn").addEventListener("click",downloadCsv);
$("againBtn").addEventListener("click",startTest);
$("homeBtn").addEventListener("click",()=>showScreen("homeScreen"));
$("brandHome").addEventListener("click",e=>{e.preventDefault();showScreen("homeScreen");});
$("simulationBtn").addEventListener("click",runSimulation);
$("simulationBack").addEventListener("click",()=>showScreen("homeScreen"));

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
