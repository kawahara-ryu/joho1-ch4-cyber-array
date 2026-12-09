// === Audio & BGM ===
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let bgmOsc = null;
let bgmGain = null;
let bgmInterval = null;
let isBGMPlaying = false;

function playTone(freq, type, dur, vol=0.1) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type; osc.frequency.value = freq;
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
  osc.stop(audioCtx.currentTime + dur);
}

function playBeep() { playTone(800, 'square', 0.1, 0.1); }
function playAdd() { playTone(1200, 'sine', 0.15, 0.1); playTone(1600, 'sine', 0.1, 0.1); }
function playDel() { playTone(400, 'triangle', 0.15, 0.2); playTone(200, 'sawtooth', 0.1, 0.2); }
function playMagic() { 
  playTone(800, 'square', 0.2, 0.1);
  setTimeout(() => playTone(1200, 'square', 0.3, 0.1), 100);
}
function playExplosion() {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(100, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 1);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1);
  osc.stop(audioCtx.currentTime + 1);
}

const N = {
  A3: 220.00, B3: 246.94, C4: 261.63, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, Ds5: 622.25, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.00,
  R: 0 
};

// 某名作アクションゲームの「おっくせんまん」風（サイバーファクトリー）オマージュ
const melody = [
  N.E4, N.E4, N.E4, N.R, N.E4, N.E4, N.E4, N.R,
  N.G4, N.G4, N.G4, N.R, N.Fs4, N.Fs4, N.Fs4, N.R,
  N.E4, N.E4, N.E4, N.R, N.E4, N.E4, N.E4, N.R,
  N.D4, N.D4, N.D4, N.R, N.B3, N.B3, N.B3, N.R,
  
  N.C4, N.C4, N.C4, N.R, N.C4, N.C4, N.C4, N.R,
  N.D4, N.D4, N.D4, N.R, N.D4, N.D4, N.D4, N.R,
  N.E4, N.Fs4, N.G4, N.A4, N.B4, N.C5, N.D5, N.Ds5,
  N.E5, N.E5, N.R,  N.R, N.E5, N.R,  N.R,  N.R
];

let melIdx = 0;
function toggleBGM() {
  const btn = document.getElementById('bgm-btn');
  if (!isBGMPlaying) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    isBGMPlaying = true;
    btn.textContent = '🔈 BGM: ON';
    btn.style.color = '#00ffcc';
    
    bgmInterval = setInterval(() => {
      const f = melody[melIdx];
      if (f > 0) playTone(f, 'square', 0.1, 0.05);
      melIdx = (melIdx + 1) % melody.length;
    }, 125); // BPM約120の16分音符相当の疾走感
  } else {
    isBGMPlaying = false;
    btn.textContent = '🔈 BGM: OFF';
    btn.style.color = '#fff';
    clearInterval(bgmInterval);
  }
}

// === Screens ===
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}
function startGame() {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  playAdd();
  showScreen('screen-game');
  initArray();
}
function goToTitle() {
  playDel();
  showScreen('screen-title');
  if(isPanic) resetPanic();
}

// === Array Logic & UI ===
let arrayData = [];
const MAX_LIMIT = 15;
let isPanic = false;
let isAnimating = false;

const floor = document.getElementById('factory-floor');
const limitCount = document.getElementById('limit-count');
const searchSlider = document.getElementById('searchSlider');
const searchVal = document.getElementById('searchVal');

function logTrace(msg, type="normal") {
  const logBox = document.getElementById('log-content');
  if(!logBox) return;
  logBox.innerHTML += `<div class="log-entry ${type}">> ${msg}</div>`;
  logBox.scrollTop = logBox.scrollHeight;
}

function updateRuler() {
  const ruler = document.getElementById('array-ruler');
  if(!ruler) return;
  ruler.innerHTML = '';
  if(is2DMode || getFlatLength() === 0) {
    ruler.style.display = 'none';
    return;
  }
  ruler.style.display = 'flex';
  const len = arrayData.length;
  // .array-item は 60px 幅 + gap 15px = 75px 間隔
  // 開始位置は factory-floor の padding 等にも依存しますが、基本は 0 から 75*i の中心 (+30) です
  for(let i = 0; i <= Math.max(5, len + 1); i++) {
    const tick = document.createElement('div');
    tick.className = 'ruler-tick';
    tick.style.left = (i * 75 + 30) + 'px';
    ruler.appendChild(tick);
    
    const label = document.createElement('div');
    label.className = 'ruler-label';
    label.style.left = (i * 75 + 30) + 'px';
    label.textContent = i;
    ruler.appendChild(label);
  }
  
  const lengthText = document.createElement('div');
  lengthText.className = 'ruler-length';
  lengthText.textContent = `length: ${len}`;
  ruler.appendChild(lengthText);
}

function updateUI() {
  limitCount.textContent = getFlatLength();
  if(getFlatLength() >= MAX_LIMIT && !isPanic) {
    triggerPanic();
  }
  
  const slider1D = document.getElementById('searchSlider');
  const sliderY = document.getElementById('searchSliderY');
  const sliderX = document.getElementById('searchSliderX');
  
  // 限界突破クラッシュ体験のため、あえてmaxを配列長よりも大きく設定可能にする
  if (slider1D) slider1D.max = Math.max(20, getFlatLength() + 5);
  if (sliderY) sliderY.max = 10; // Y軸もはみ出せるように解放
  if (sliderX) sliderX.max = 10; // Xもはみ出せるようにする
  
  if (getFlatLength() === 0) {
    if(slider1D) slider1D.disabled = true;
    if(sliderY) sliderY.disabled = true;
    if(sliderX) sliderX.disabled = true;
  } else {
    if(slider1D) slider1D.disabled = false;
    if(sliderY) sliderY.disabled = false;
    if(sliderX) sliderX.disabled = false;
  }
  updateSearch();
  if (typeof updateRowSelect === 'function') updateRowSelect();
  updateRuler();
}

function makeDraggable(item, index, is2D, y, x) {
  let isDragging = false;
  let startX = 0, startY = 0;
  
  item.addEventListener('pointerdown', (e) => {
    if(isAnimating || isPanic) return;
    isDragging = true;
    item.setPointerCapture(e.pointerId);
    item.classList.add('dragging');
    startX = e.clientX;
    startY = e.clientY;
    gsap.killTweensOf(item);
    item.style.zIndex = "1000";
  });
  
  item.addEventListener('pointermove', (e) => {
    if(!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    gsap.set(item, {x: dx, y: dy});
  });
  
  item.addEventListener('pointerup', (e) => {
    if(!isDragging) return;
    isDragging = false;
    item.releasePointerCapture(e.pointerId);
    item.classList.remove('dragging');
    item.style.zIndex = "";
    
    const items = document.querySelectorAll('.array-item');
    let targetItem = null;
    let targetIndex = -1;
    let target2D = null;
    
    items.forEach((otherItem) => {
      if(otherItem === item) return;
      const rect = otherItem.getBoundingClientRect();
      if(e.clientX >= rect.left && e.clientX <= rect.right &&
         e.clientY >= rect.top && e.clientY <= rect.bottom) {
        targetItem = otherItem;
        const match2D = otherItem.id.match(/item-(\d+)-(\d+)/);
        if(match2D) {
          target2D = {y: parseInt(match2D[1]), x: parseInt(match2D[2])};
        } else {
          const match1D = otherItem.id.match(/item-(\d+)/);
          if(match1D) targetIndex = parseInt(match1D[1]);
        }
      }
    });
    
    if(targetItem) {
      playMagic();
      if(is2D) {
         if(target2D) {
           const temp = arrayData[y][x];
           arrayData[y][x] = arrayData[target2D.y][target2D.x];
           arrayData[target2D.y][target2D.x] = temp;
           logTrace(`[SYS] Data[${y}][${x}] ⇔ Data[${target2D.y}][${target2D.x}] スワップ`, 'warn');
         }
      } else {
         if(targetIndex !== -1) {
           const temp = arrayData[index];
           arrayData[index] = arrayData[targetIndex];
           arrayData[targetIndex] = temp;
           logTrace(`[SYS] Data[${index}] ⇔ Data[${targetIndex}] スワップ -> [${arrayData.join(', ')}]`, 'warn');
         }
      }
      renderArray(false);
    } else {
      gsap.to(item, {x: 0, y: 0, duration: 0.3, ease: "bounce.out"});
    }
  });
}

function renderArray(animate = false) {
  const floor = document.getElementById('factory-floor');
  floor.innerHTML = '';
  
  if (is2DMode) {
    // 列ヘッダーの追加
    const colHeaderContainer = document.createElement('div');
    colHeaderContainer.className = 'col-headers';
    // Col 0 ~ 4を作成
    for(let i=0; i<5; i++) {
       const colLabel = document.createElement('div');
       colLabel.className = 'col-label';
       colLabel.textContent = `Col ${i}`;
       colHeaderContainer.appendChild(colLabel);
    }
    floor.appendChild(colHeaderContainer);
    
    arrayData.forEach((rowArr, y) => {
      const shelf = document.createElement('div');
      shelf.className = 'shelf-row';
      const label = document.createElement('div');
      label.className = 'shelf-label';
      label.textContent = `Row ${y}`;
      shelf.appendChild(label);
      
      rowArr.forEach((val, x) => {
        const item = document.createElement('div');
        item.className = 'array-item';
        item.id = `item-${y}-${x}`;
        item.innerHTML = `<span>${val}</span><div class="index-label">[${y}][${x}]</div>`;
        shelf.appendChild(item);
        makeDraggable(item, 0, true, y, x);
        if(animate) gsap.from(item, {scale: 0, duration: 0.3});
      });
      
      // ジャグ配列の長さを表示
      const lengthLabel = document.createElement('div');
      lengthLabel.className = 'length-label';
      lengthLabel.textContent = `length: ${rowArr.length}`;
      shelf.appendChild(lengthLabel);
      
      floor.appendChild(shelf);
    });
    
    const sliderY = document.getElementById('searchSliderY');
    const sliderX = document.getElementById('searchSliderX');
    if (sliderY && sliderX) {
      sliderY.max = Math.max(0, arrayData.length - 1);
      const currentY = parseInt(sliderY.value) || 0;
      if (arrayData[currentY]) {
        sliderX.max = Math.max(0, arrayData[currentY].length - 1);
      }
    }
  } else {
    arrayData.forEach((val, i) => {
      const item = document.createElement('div');
      item.className = 'array-item';
      item.id = `item-${i}`;
      item.innerHTML = `<span>${val}</span><div class="index-label">[${i}]</div>`;
      floor.appendChild(item);
      makeDraggable(item, i, false, 0, i);
      if(animate) {
        gsap.from(item, {y: -200, opacity: 0, duration: 0.3, ease: "bounce.out", delay: i * 0.05});
      }
    });
  }
  updateUI();
}

function initArray() {
  // Quest 4 の Filter(x >= 50) で全滅しないように、かつ初期から7個にする
  arrayData = [20, 80, 10, 60, 45, 90, 30];
  logTrace(`システム起動: 初期配列 Data = [${arrayData.join(', ')}]`);
  renderArray();
  highlightCode(1);
  updateQuestUI();
}

// === Code Highlight ===
function highlightCode(lineNum) {
  document.querySelectorAll('.code-line').forEach(el => el.classList.remove('active'));
  if (lineNum > 0) {
    const el = document.getElementById(`code-l${lineNum}`);
    if(el) el.classList.add('active');
  }
}

// === Operations ===
function blockIfAnimating() {
  if(isAnimating || isPanic) return true;
  isAnimating = true;
  return false;
}

function opPush() {
  if(blockIfAnimating()) return;
  highlightCode(2);
  playAdd();
  
  const val = Math.floor(Math.random() * 99) + 1;
  
  if (is2DMode) {
    const y = parseInt(document.getElementById('targetRowSelect').value) || 0;
    if (arrayData[y]) arrayData[y].push(val);
    logTrace(`[SYS] Data[${y}].push(${val}) -> 行が更新されました`, 'warn');
  } else {
    arrayData.push(val);
    logTrace(`[SYS] Data.push(${val}) -> [${arrayData.join(', ')}]`, 'warn');
  }
  
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('push'); }, 500);
}

function opPop() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  highlightCode(3);
  playDel();
  
  if (is2DMode) {
    const y = parseInt(document.getElementById('targetRowSelect').value) || 0;
    if (arrayData[y] && arrayData[y].length > 0) arrayData[y].pop();
    logTrace(`[SYS] Data[${y}].pop() -> 末尾要素を削除しました`, 'warn');
  } else {
    arrayData.pop();
    logTrace(`[SYS] Data.pop() -> 末尾要素を削除 -> [${arrayData.join(', ')}]`, 'warn');
  }
  
  renderArray(true);
  setTimeout(() => { isAnimating = false; updateUI(); }, 500);
}

function opUnshift() {
  if(blockIfAnimating()) return;
  const val = Math.floor(Math.random() * 90) + 10;
  
  if (is2DMode) {
    const y = parseInt(document.getElementById('targetRowSelect').value) || 0;
    if (arrayData[y]) arrayData[y].unshift(val);
    logTrace(`[SYS] Data[${y}].unshift(${val}) -> 先頭に追加されました`, 'warn');
  } else {
    arrayData.unshift(val);
    logTrace(`[SYS] Data.unshift(${val}) -> [${arrayData.join(', ')}]`, 'warn');
  }
  
  highlightCode(4);
  playAdd();
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('unshift'); checkLimit(); }, 500);
}

function opShift() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  
  if (is2DMode) {
    const y = parseInt(document.getElementById('targetRowSelect').value) || 0;
    if (arrayData[y] && arrayData[y].length > 0) arrayData[y].shift();
    logTrace(`[SYS] Data[${y}].shift() -> 先頭要素を削除しました`, 'warn');
  } else {
    arrayData.shift();
    logTrace(`[SYS] Data.shift() -> 先頭要素を削除 -> [${arrayData.join(', ')}]`, 'warn');
  }
  
  highlightCode(5);
  playDel();
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('shift'); }, 500);
}

function opSort() {
  if(blockIfAnimating()) return;
  if(getFlatLength() < 2) { isAnimating = false; return; }
  highlightCode(6);
  playMagic();
  
  if (is2DMode) {
    arrayData.forEach(row => row.sort((a, b) => a - b));
    logTrace(`[SYS] Data(2D)の各行をソートしました`, 'warn');
  } else {
    arrayData.sort((a, b) => a - b);
    logTrace(`[SYS] Data.sort() -> 昇順に並び替え -> [${arrayData.join(', ')}]`, 'warn');
  }
  
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('sort'); }, 500);
}

function opReverse() {
  if(blockIfAnimating()) return;
  if(getFlatLength() < 2) { isAnimating = false; return; }
  highlightCode(7);
  playMagic();
  
  if (is2DMode) {
    arrayData.forEach(row => row.reverse());
    logTrace(`[SYS] Data(2D)の各行を逆順にしました`, 'warn');
  } else {
    arrayData.reverse();
    logTrace(`[SYS] Data.reverse() -> 逆順に並び替え -> [${arrayData.join(', ')}]`, 'warn');
  }
  
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('reverse'); }, 500);
}

function opMap() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  
  const mapInput = document.getElementById('mapInput').value;
  const mapStr = 'x ' + mapInput;
  const codeEl = document.getElementById('code-l8');
  if(codeEl) codeEl.textContent = `Data = Data.map(x => ${mapStr}); // カスタム処理`;
  
  highlightCode(8);
  playMagic();
  logTrace(`[SYS] Data.map(x => ${mapStr}) を実行開始...`, 'true');
  
  const ufo = document.createElement('div');
  ufo.className = 'ufo'; ufo.innerHTML = '🛸';
  document.querySelector('.factory-panel').appendChild(ufo);
  
  const beam = document.createElement('div');
  beam.className = 'tractor-beam';
  ufo.appendChild(beam);
  
  gsap.set(ufo, {left: -200, top: 100});
  
  const mapper = x => {
    const expr = mapStr.replace(/x/g, x);
    const res = Math.floor(eval(expr));
    return isNaN(res) ? x : res;
  };

  const tl = gsap.timeline({onComplete: () => {
    ufo.remove();
    if (is2DMode) {
      arrayData = arrayData.map(row => row.map(mapper));
    } else {
      arrayData = arrayData.map(mapper);
    }
    logTrace(`[SYS] Map処理完了 -> [${arrayData.flat().join(', ')}]`, 'warn');
    renderArray(true);
    isAnimating = false;
    checkQuest('map');
  }});

  const items = document.querySelectorAll('.array-item');
  items.forEach((item, idx) => {
    const itemRect = item.getBoundingClientRect();
    const panelRect = document.querySelector('.factory-panel').getBoundingClientRect();
    const targetLeft = itemRect.left - panelRect.left + itemRect.width/2 - 30; // UFO幅考慮
    const targetTop = itemRect.top - panelRect.top - 120;
    
    tl.to(ufo, {left: targetLeft, top: targetTop, duration: 0.5, ease: "power2.out"});
    tl.to(beam, {opacity: 1, duration: 0.2});
    tl.to(item, {y: -80, scale: 0.5, rotation: 360, duration: 0.5, ease: "power1.inOut"}, "-=0.2");
    tl.call(() => {
      playMagic();
      const oldVal = parseInt(item.querySelector('span').textContent);
      const newVal = mapper(oldVal);
      item.querySelector('span').textContent = newVal;
      gsap.fromTo(item.querySelector('span'), {scale: 2, color: "#ff55ff"}, {scale: 1, color: "#fff", duration: 0.5});
      logTrace(`[SYS] Map適用: ${oldVal} -> ${newVal}`, 'normal');
    });
    tl.to(item, {y: 0, scale: 1, rotation: 0, duration: 0.5, ease: "bounce.out"}, "+=0.2");
    tl.to(beam, {opacity: 0, duration: 0.2}, "-=0.3");
  });
  
  tl.to(ufo, {left: window.innerWidth + 200, duration: 1, ease: "power2.in"});
}

function opFilter() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  highlightCode(9);
  playDel();
  
  const lasers = [];
  const filterFunc = x => x >= 50;
  
  if (is2DMode) {
    arrayData.forEach((row, y) => {
      row.forEach((val, x) => {
        if (!filterFunc(val)) {
          const item = document.getElementById(`item-${y}-${x}`);
          if(item) {
            const laser = document.createElement('div');
            laser.className = 'laser-beam';
            item.appendChild(laser);
            lasers.push({item, laser});
          }
        }
      });
    });
  } else {
    arrayData.forEach((val, i) => {
      if(!filterFunc(val)) {
        const item = document.getElementById(`item-${i}`);
        if(item) {
          const laser = document.createElement('div');
          laser.className = 'laser-beam';
          item.appendChild(laser);
          lasers.push({item, laser});
        }
      }
    });
  }
  
  setTimeout(() => {
    lasers.forEach(({item, laser}) => {
      laser.remove();
      gsap.to(item, {scale: 0, opacity: 0, duration: 0.3, ease: "power1.in"});
    });
    
    setTimeout(() => {
      if (is2DMode) {
        arrayData = arrayData.map(row => row.filter(filterFunc));
        logTrace(`[SYS] 2D Data.filter(x >= 50) を適用`, 'warn');
      } else {
        arrayData = arrayData.filter(filterFunc);
        logTrace(`[SYS] Data.filter(x >= 50) -> [${arrayData.join(', ')}]`, 'warn');
      }
      renderArray(true);
      isAnimating = false;
      checkQuest('filter');
    }, 400);
  }, 500);
}

function opReduce() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  
  highlightCode(10);
  playMagic();
  logTrace(`[SYS] Data.reduce((a, b) => a + b) 圧縮を開始...`, 'true');
  
  const blackhole = document.createElement('div');
  blackhole.className = 'black-hole';
  blackhole.textContent = '0';
  document.querySelector('.factory-panel').appendChild(blackhole);
  
  const cx = document.querySelector('.factory-panel').clientWidth / 2 - 75;
  const cy = document.querySelector('.factory-panel').clientHeight / 2 - 75;
  gsap.set(blackhole, {left: cx, top: cy, scale: 0});
  
  const tl = gsap.timeline();
  tl.to(blackhole, {scale: 1, duration: 1, ease: "elastic.out(1, 0.3)"});
  
  let currentSum = 0;
  const items = document.querySelectorAll('.array-item');
  items.forEach((item, i) => {
    const val = parseInt(item.querySelector('span').textContent);
    const itemRect = item.getBoundingClientRect();
    const bhRect = blackhole.getBoundingClientRect();
    const targetX = bhRect.left - itemRect.left + 50;
    const targetY = bhRect.top - itemRect.top + 50;
    
    // 吸い込みアニメーション
    tl.to(item, {
      x: targetX,
      y: targetY,
      scale: 0,
      rotation: 720,
      opacity: 0,
      duration: 0.5,
      ease: "power2.in"
    }, "-=0.3");
    
    tl.call(() => {
      currentSum += val;
      blackhole.textContent = currentSum;
      playBeep();
      gsap.fromTo(blackhole, {scale: 1.2}, {scale: 1, duration: 0.2});
      logTrace(`[SYS] 要素 ${val} を圧縮。現在のアキュムレータ: ${currentSum}`);
    });
  });
  
  tl.call(() => {
    playExplosion();
    if (is2DMode) {
      arrayData = [[currentSum]];
    } else {
      arrayData = [currentSum];
    }
    logTrace(`[SYS] Reduce完了 -> [${currentSum}]`, 'warn');
    renderArray(true);
    
    // 新しく生成された要素を強調
    setTimeout(() => {
      const giantBox = is2DMode ? document.getElementById('item-0-0') : document.getElementById('item-0');
      if(giantBox) {
        gsap.fromTo(giantBox, {scale: 0}, {scale: 2, duration: 0.5, ease: "elastic.out(1, 0.3)"});
        setTimeout(() => gsap.to(giantBox, {scale: 1, duration: 0.3}), 1000);
      }
    }, 100);
  });
  
  tl.to(blackhole, {scale: 0, duration: 0.5, ease: "power2.in", delay: 1, onComplete: () => {
    blackhole.remove();
    isAnimating = false;
    checkQuest('reduce');
  }});
}

function opOverwrite() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  
  let targetY = 0;
  let targetX = 0;
  let item = null;
  let isOutOfBounds = false;
  let errorMsg = "";
  
  if (is2DMode) {
    targetY = parseInt(document.getElementById('searchSliderY').value) || 0;
    targetX = parseInt(document.getElementById('searchSliderX').value) || 0;
    
    if (!arrayData[targetY]) {
      isOutOfBounds = true;
      errorMsg = `原因：Data[${targetY}][${targetX}] にアクセスしようとしましたが、<br>Row ${targetY}（棚そのもの）が存在しません！<br>（現在の最大行インデックスは ${arrayData.length - 1} です）`;
    } else if (targetX >= arrayData[targetY].length) {
      isOutOfBounds = true;
      errorMsg = `原因：Data[${targetY}][${targetX}] にアクセスしようとしましたが、<br>Row ${targetY} には箱が ${arrayData[targetY].length} 個（インデックス 0〜${arrayData[targetY].length - 1}）しかありません！`;
    } else {
      item = document.getElementById(`item-${targetY}-${targetX}`);
    }
  } else {
    targetX = parseInt(document.getElementById('searchSlider').value) || 0;
    if(targetX >= arrayData.length) {
      isOutOfBounds = true;
      errorMsg = `原因：Data[${targetX}] にアクセスしようとしましたが、<br>配列には箱が ${arrayData.length} 個（インデックス 0〜${arrayData.length - 1}）しかありません！`;
    } else {
      item = document.getElementById(`item-${targetX}`);
    }
  }
  
  const newVal = parseInt(document.getElementById('overwriteInput').value) || 0;
  highlightCode(11);
  
  const crane = document.createElement('div');
  crane.className = 'crane-arm';
  
  if (isOutOfBounds) {
    document.querySelector('.factory-panel').appendChild(crane);
    gsap.set(crane, {left: window.innerWidth / 2, top: -200});
    gsap.to(crane, {top: 100, duration: 0.5, ease: "power2.in", onComplete: () => {
      triggerOutOfBounds(errorMsg);
    }});
    return;
  }
  
  if (is2DMode && item) {
    document.querySelector('.factory-panel').appendChild(crane);
    const itemRect = item.getBoundingClientRect();
    const panelRect = document.querySelector('.factory-panel').getBoundingClientRect();
    
    const targetLeft = itemRect.left - panelRect.left + itemRect.width/2 - 10;
    const targetTop = itemRect.top - panelRect.top - 80;
    
    gsap.set(crane, {left: targetLeft, top: -200});
    
    const tl = gsap.timeline();
    tl.to(crane, {left: targetLeft, duration: 0})
      .to(crane, {top: targetTop, duration: 0.6, ease: "power2.out", onComplete: () => {
         playDel();
         gsap.to(item.querySelector('span'), {opacity: 0, duration: 0.2});
      }})
      .to({}, {duration: 0.2})
      .call(() => {
        playAdd();
        arrayData[targetY][targetX] = newVal;
        item.querySelector('span').textContent = newVal;
        gsap.to(item.querySelector('span'), {opacity: 1, duration: 0.2});
      })
      .to(crane, {top: -300, duration: 0.6, delay: 0.3, ease: "power2.in", onComplete: () => {
        crane.remove();
        isAnimating = false;
        checkQuest('overwrite');
      }});
      
  } else if (item) {
    item.appendChild(crane);
    gsap.to(crane, {top: -80, duration: 0.5, ease: "power2.out", onComplete: () => {
      playDel();
      gsap.to(item.querySelector('span'), {opacity: 0, duration: 0.2});
      setTimeout(() => {
        playAdd();
        arrayData[targetX] = newVal;
        logTrace(`[SYS] Data[${targetX}] = ${newVal} -> [${arrayData.join(', ')}]`, 'warn');
        item.querySelector('span').textContent = newVal;
        gsap.to(item.querySelector('span'), {opacity: 1, duration: 0.2});
        gsap.to(crane, {top: -200, duration: 0.5, delay: 0.3, ease: "power2.in", onComplete: () => {
          crane.remove();
          isAnimating = false;
          checkQuest('overwrite');
        }});
      }, 400);
    }});
  } else {
    isAnimating = false;
  }
}

let is2DMode = false;
function toggle2DMode() {
  is2DMode = !is2DMode;
  const btn = document.getElementById('btn-2d');
  const floor = document.getElementById('factory-floor');
  const belt = document.querySelector('.conveyor-belt');
  
  const slider1d = document.getElementById('slider-1d');
  const slider2d = document.getElementById('slider-2d');
  const rowSelector = document.getElementById('target-row-selector');
  
  if(is2DMode) {
    const cols = 5;
    const newArr = [];
    for(let i=0; i<arrayData.length; i+=cols) {
      newArr.push(arrayData.slice(i, i+cols));
    }
    if (newArr.length === 0) newArr.push([]);
    arrayData = newArr;
    
    btn.classList.add('active');
    btn.textContent = '🟩 1Dに戻す (1D Mode)';
    floor.classList.add('mode-2d');
    belt.classList.add('hidden');
    if(slider1d) slider1d.style.display = 'none';
    if(slider2d) slider2d.style.display = 'block';
    if(rowSelector) rowSelector.style.display = 'block';
    
    playMagic();
  } else {
    arrayData = arrayData.flat();
    
    btn.classList.remove('active');
    btn.textContent = '🔲 次元上昇 (2D Array Mode)';
    floor.classList.remove('mode-2d');
    belt.classList.remove('hidden');
    if(slider1d) slider1d.style.display = 'block';
    if(slider2d) slider2d.style.display = 'none';
    if(rowSelector) rowSelector.style.display = 'none';
    
    playDel();
  }
  
  if(typeof updateRowSelect === 'function') updateRowSelect();
  renderArray(false);
  checkQuest('2d');
}

function updateRowSelect() {
  const sel = document.getElementById('targetRowSelect');
  if(!sel) return;
  sel.innerHTML = '';
  if(is2DMode) {
    arrayData.forEach((_, y) => {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = `Row ${y}`;
      sel.appendChild(opt);
    });
  }
}

function getFlatLength() {
  return is2DMode ? arrayData.reduce((acc, row) => acc + row.length, 0) : arrayData.length;
}

// === Index Search ===
searchSlider.addEventListener('input', updateSearch);
const searchY = document.getElementById('searchSliderY');
const searchX = document.getElementById('searchSliderX');
if(searchY) searchY.addEventListener('input', updateSearch);
if(searchX) searchX.addEventListener('input', updateSearch);

function updateSearch() {
  document.querySelectorAll('.array-item').forEach(item => item.classList.remove('searched'));
  
  if (is2DMode) {
    const valY = document.getElementById('searchSliderY').value;
    const valX = document.getElementById('searchSliderX').value;
    document.getElementById('searchValY').textContent = valY;
    document.getElementById('searchValX').textContent = valX;
    
    if(arrayData.length > 0 && valY < arrayData.length && arrayData[valY] && valX < arrayData[valY].length) {
      const target = document.getElementById(`item-${valY}-${valX}`);
      if(target) target.classList.add('searched');
    }
  } else {
    const val = searchSlider.value;
    searchVal.textContent = val;
    if(arrayData.length > 0 && val < arrayData.length) {
      const target = document.getElementById(`item-${val}`);
      if(target) target.classList.add('searched');
    }
  }
}

function checkLimit() {
  if (getFlatLength() > 15 && !isPanic) {
    triggerPanic();
  }
}

function triggerPanic() {
  isPanic = true;
  isAnimating = true;
  playExplosion();
  
  const overlay = document.createElement('div');
  overlay.className = 'panic-overlay';
  overlay.style.position = 'fixed';
  overlay.style.top = '0'; overlay.style.left = '0';
  overlay.style.width = '100vw'; overlay.style.height = '100vh';
  overlay.style.background = 'rgba(255, 0, 0, 0.9)';
  overlay.style.color = 'white';
  overlay.style.display = 'flex';
  overlay.style.flexDirection = 'column';
  overlay.style.justifyContent = 'center';
  overlay.style.alignItems = 'center';
  overlay.style.zIndex = '9999';
  overlay.innerHTML = `
    <h1 style="font-size: 4rem; text-shadow: 0 0 20px #000; margin-bottom: 20px;">⚠️ MEMORY LIMIT EXCEEDED ⚠️</h1>
    <p style="font-size: 1.5rem; text-align: center;">配列の要素数が限界（15個）を突破しました！<br>メモリ領域がクラッシュしました！</p>
    <button onclick="location.reload()" style="margin-top:30px; padding: 15px 30px; font-size: 1.2rem; cursor:pointer; background: #000; color: #ff5555; border: 2px solid #ff5555; border-radius: 8px; font-weight: bold;">システム再起動 (F5)</button>
  `;
  document.body.appendChild(overlay);
  
  document.querySelectorAll('.array-item').forEach(item => {
    gsap.to(item, {x: (Math.random()-0.5)*1500, y: (Math.random()-0.5)*1500, rotation: Math.random()*1080, duration: 2, ease: "power2.out"});
  });
}

function resetPanic() {
  isPanic = false;
  isAnimating = false;
  const overlay = document.querySelector('.panic-overlay');
  if(overlay) overlay.remove();
}

function triggerOutOfBounds(msg = "不正なインデックスです") {
  isAnimating = true;
  playExplosion();
  const overlay = document.getElementById('error-overlay');
  if(overlay) {
    const reasonEl = document.getElementById('error-reason');
    if(reasonEl) reasonEl.innerHTML = msg;
    overlay.classList.remove('hidden');
    overlay.style.display = 'flex';
  }
  
  const items = document.querySelectorAll('.array-item');
  items.forEach(item => {
    gsap.to(item, {x: (Math.random()-0.5)*800, y: (Math.random()-0.5)*800, rotation: Math.random()*1080, duration: 1.5, ease: "power2.out"});
  });
}

function opPushRow() {
  if(blockIfAnimating()) return;
  if(!is2DMode) return;
  
  isAnimating = true;
  playAdd();
  arrayData.push([]);
  renderArray(true);
  
  // スクロールを下へ
  const floor = document.getElementById('factory-floor');
  setTimeout(() => {
    floor.scrollTop = floor.scrollHeight;
    isAnimating = false;
  }, 500);
}

function opFind() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  
  const targetVal = parseInt(document.getElementById('findInput').value);
  if(isNaN(targetVal)) { isAnimating = false; return; }
  
  isAnimating = true;
  playMagic();
  
  // ソート済みか判定（簡易的に1Dとして判定）
  const flat = arrayData.flat();
  let isSorted = true;
  for(let i=0; i<flat.length-1; i++) {
    if(flat[i] > flat[i+1]) { isSorted = false; break; }
  }
  
  const items = document.querySelectorAll('.array-item');
  items.forEach(i => i.style.opacity = '0.5');
  
  const scanner = document.createElement('div');
  scanner.className = 'scanner-beam';
  document.body.appendChild(scanner);
  
  if (isSorted && flat.length > 0) {
    // 二分探索アニメーション
    document.getElementById('findTypeLabel').textContent = "二分探索 (O(log n))";
    let left = 0; let right = flat.length - 1;
    
    const tl = gsap.timeline();
    
    function stepBinarySearch() {
      if (left > right) {
        finishFind(false);
        return;
      }
      
      // 探索範囲外の要素を暗くする視覚効果
      for(let i=0; i<flat.length; i++) {
         const el = getElementByIndex(i);
         if(el) {
           if(i < left || i > right) {
             gsap.to(el, {opacity: 0.1, duration: 0.3}); // 探索範囲から外れた！
           } else {
             gsap.to(el, {opacity: 1, duration: 0.3});
           }
         }
      }
      
      const mid = Math.floor((left + right) / 2);
      const midItem = getElementByIndex(mid);
      
      if(midItem) {
        const rect = midItem.getBoundingClientRect();
        tl.to(scanner, {left: rect.left, top: rect.top, width: rect.width, height: rect.height, duration: 0.5, ease: "power2.out"});
        tl.call(() => {
          if (flat[mid] === targetVal) {
             finishFind(true, midItem);
          } else if (flat[mid] < targetVal) {
             left = mid + 1;
             stepBinarySearch();
          } else {
             right = mid - 1;
             stepBinarySearch();
          }
        });
      } else {
        finishFind(false);
      }
    }
    stepBinarySearch();
    
  } else {
    // 線形探索アニメーション
    document.getElementById('findTypeLabel').textContent = "線形探索 (O(n))";
    let curr = 0;
    const tl = gsap.timeline();
    
    function stepLinearSearch() {
      if (curr >= flat.length) { finishFind(false); return; }
      const currItem = getElementByIndex(curr);
      
      if(currItem) {
         const rect = currItem.getBoundingClientRect();
         tl.to(scanner, {left: rect.left, top: rect.top, width: rect.width, height: rect.height, duration: 0.2});
         tl.call(() => {
           currItem.style.opacity = '1';
           if (flat[curr] === targetVal) {
             finishFind(true, currItem);
           } else {
             curr++;
             stepLinearSearch();
           }
         });
      } else {
         finishFind(false);
      }
    }
    stepLinearSearch();
  }
  
  function getElementByIndex(flatIndex) {
    if(!is2DMode) return document.getElementById(`item-${flatIndex}`);
    let c = 0;
    for(let y=0; y<arrayData.length; y++) {
      for(let x=0; x<arrayData[y].length; x++) {
        if(c === flatIndex) return document.getElementById(`item-${y}-${x}`);
        c++;
      }
    }
    return null;
  }
  
  function finishFind(found, element=null) {
    scanner.remove();
    if(found && element) {
      playBeep();
      gsap.to(element, {scale: 1.5, duration: 0.2, yoyo: true, repeat: 3});
      element.style.boxShadow = "0 0 30px #ffaa00";
      setTimeout(() => { element.style.boxShadow = "0 5px 15px rgba(0,0,0,0.5)"; }, 1000);
    } else {
      playDel(); // not found
    }
    setTimeout(() => {
      document.querySelectorAll('.array-item').forEach(i => i.style.opacity = '1');
      isAnimating = false;
      document.getElementById('findTypeLabel').textContent = "値を探し出す";
    }, 1000);
  }
}

// === Panic Mode (Overflow) ===
let panicIntervals = [];

function triggerPanic() {
  isPanic = true;
  playExplosion();
  
  document.getElementById('explosion-overlay').classList.remove('hidden');
  document.querySelector('.conveyor-belt').classList.add('panic');
  
  checkQuest('panic');
  
  // Spawn Bugs
  const bugInterval = setInterval(() => {
    const bug = document.createElement('div');
    bug.className = 'bug-entity';
    document.querySelector('.app-area').appendChild(bug);
    gsap.set(bug, {x: Math.random() * window.innerWidth, y: -100});
    gsap.to(bug, {y: window.innerHeight, rotation: Math.random()*360, duration: 1 + Math.random(), ease: "linear", onComplete: () => bug.remove()});
  }, 100);
  panicIntervals.push(bugInterval);
  
  // Crazy BGM
  if(isBGMPlaying) {
    clearInterval(bgmInterval);
    bgmInterval = setInterval(() => {
      playTone(100 + Math.random()*2000, 'sawtooth', 0.1, 0.2);
    }, 50);
    panicIntervals.push(bgmInterval);
  }
  
  checkQuest('panic');
}

function resetPanic() {
  isPanic = false;
  isAnimating = false;
  document.getElementById('explosion-overlay').classList.add('hidden');
  document.querySelector('.conveyor-belt').classList.remove('panic');
  
  panicIntervals.forEach(i => clearInterval(i));
  panicIntervals = [];
  document.querySelectorAll('.bug-entity').forEach(b => b.remove());
  
  // Restart BGM cleanly if it was on
  if(isBGMPlaying) {
    isBGMPlaying = false; // toggle off
    toggleBGM(); // toggle back on
  }
}

function rebootSystem() {
  resetPanic();
  
  // 1. 2Dモードだった場合は1Dモードに戻し、UIもリセットする
  if (is2DMode) {
    is2DMode = false;
    const btn = document.getElementById('btn-2d');
    const floor = document.getElementById('factory-floor');
    const belt = document.querySelector('.conveyor-belt');
    if (btn) {
      btn.classList.remove('active');
      btn.textContent = '🔲 次元上昇 (2D Array Mode)';
    }
    if (floor) floor.classList.remove('mode-2d');
    if (belt) belt.classList.remove('hidden');
    
    const slider1d = document.getElementById('slider-1d');
    const slider2d = document.getElementById('slider-2d');
    const rowSelector = document.getElementById('target-row-selector');
    if(slider1d) slider1d.style.display = 'block';
    if(slider2d) slider2d.style.display = 'none';
    if(rowSelector) rowSelector.style.display = 'none';
  }

  // 2. エラーオーバーレイのインラインスタイルをクリアして非表示にする
  const errorOverlay = document.getElementById('error-overlay');
  if (errorOverlay) {
    errorOverlay.style.display = 'none';
    errorOverlay.classList.add('hidden');
  }

  // 配列を初期状態に戻す
  arrayData = [];
  initArray();
  // 成功音を鳴らす
  playTone(1046.50, 'sine', 0.2);
  setTimeout(() => playTone(1318.51, 'sine', 0.4), 200);
}

// === Quest System ===
const quests = [
  { id: 1, title: "Quest 1: Pushの魔法", desc: "Pushボタンを押して、列の一番後ろに新しい箱を追加しろニャ！", check: (op) => op === 'push' },
  { id: 2, title: "Quest 2: Shiftで先頭を消せ", desc: "一番前の古い荷物が邪魔ニャ。Shiftボタンで先頭の箱を削除するニャ！", check: (op) => op === 'shift' },
  { id: 3, title: "Quest 3: Sortで整列せよ", desc: "箱の数字がバラバラで気持ち悪いニャ！Sortボタンで小さい順に並び替えるニャ！", check: (op) => op === 'sort' },
  { id: 4, title: "Quest 4: Filterで破壊せよ", desc: "50未満の箱をレーザーで破壊するニャ！Filterボタンを押すニャ！", check: (op) => op === 'filter' },
  { id: 5, title: "Quest 5: カスタムMapの魔法", desc: "Mapボタンの横の数式を好きなもの（x+10など）にして、Map魔法をかけるニャ！", check: (op) => op === 'map' },
  { id: 6, title: "Quest 6: 添字で上書きしろ", desc: "下の「強制上書き」ボタンを押して、メカクレーンで指定した箱を入れ替えるニャ！", check: (op) => op === 'overwrite' },
  { id: 7, title: "Quest 7: Reduceで圧縮せよ", desc: "全ての箱を1つにまとめて合計値にするニャ！Reduceボタンを押すニャ！", check: (op) => op === 'reduce' },
  { id: 8, title: "Quest 8: 限界突破パニック", desc: "システムをハッキングするニャ！Pushを連打して箱を15個以上にし、物流センターを爆発させるニャ！", check: (op) => op === 'panic' },
  { id: 9, title: "裏クエスト: 次元上昇せよ", desc: "システム再起動後、下の「次元上昇」ボタンを押して二次元配列（グリッド）の世界を覗くニャ！", check: (op) => op === '2d' },
  { id: 10, title: "全クエストクリア！", desc: "おめでとうニャ！君はもう究極の「サイバー配列マスター」だニャ！自由に遊んでいいニャ！", check: () => false }
];
let currentQuestIdx = 0;

function updateQuestUI() {
  const q = quests[currentQuestIdx];
  document.getElementById('quest-title').textContent = q.title;
  document.getElementById('quest-desc').textContent = q.desc;
}

function checkQuest(op) {
  if (currentQuestIdx >= quests.length - 1) return;
  const q = quests[currentQuestIdx];
  if (q.check(op)) {
    currentQuestIdx++;
    showQuestClear();
  }
}

function showQuestClear() {
  const overlay = document.getElementById('quest-clear-overlay');
  const text = overlay.querySelector('.clear-text');
  overlay.classList.remove('hidden');
  
  // Happy sound
  playTone(523.25, 'square', 0.1);
  setTimeout(() => playTone(659.25, 'square', 0.1), 100);
  setTimeout(() => playTone(783.99, 'square', 0.2), 200);
  setTimeout(() => playTone(1046.50, 'square', 0.4), 300);

  gsap.fromTo(text, {scale: 0, opacity: 0, rotation: -45}, {scale: 1, opacity: 1, rotation: 0, duration: 0.5, ease: "back.out(1.5)"});
  
  setTimeout(() => {
    gsap.to(text, {scale: 1.5, opacity: 0, duration: 0.3, onComplete: () => {
      overlay.classList.add('hidden');
      updateQuestUI();
    }});
  }, 2000);
}
