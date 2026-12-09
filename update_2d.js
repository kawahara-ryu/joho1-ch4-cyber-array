const fs = require('fs');

let code = fs.readFileSync('main.js', 'utf8');

// 1. toggle2DMode
code = code.replace(
    /function toggle2DMode\(\) \{[\s\S]*?\n\}/,
    `function toggle2DMode() {
  is2DMode = !is2DMode;
  const btn = document.getElementById('btn-2d');
  const floor = document.getElementById('factory-floor');
  const belt = document.querySelector('.conveyor-belt');
  
  const slider1d = document.getElementById('slider-1d');
  const slider2d = document.getElementById('slider-2d');
  const rowSelector = document.getElementById('target-row-selector');
  
  if(is2DMode) {
    // 1D -> 2D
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
    
    const sliderY = document.getElementById('searchSliderY');
    if(sliderY) sliderY.max = Math.max(0, arrayData.length - 1);
    
    playMagic();
  } else {
    // 2D -> 1D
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
  
  updateRowSelect();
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
      opt.textContent = \`Row \${y}\`;
      sel.appendChild(opt);
    });
  }
}

function getFlatLength() {
  if (is2DMode) {
    return arrayData.reduce((acc, row) => acc + row.length, 0);
  }
  return arrayData.length;
}`
);

// 2. renderArray
code = code.replace(
    /function renderArray\(animate = false\) \{[\s\S]*?updateUI\(\);\n\}/,
    `function renderArray(animate = false) {
  const floor = document.getElementById('factory-floor');
  floor.innerHTML = '';
  
  if (is2DMode) {
    arrayData.forEach((rowArr, y) => {
      const shelf = document.createElement('div');
      shelf.className = 'shelf-row';
      const label = document.createElement('div');
      label.className = 'shelf-label';
      label.textContent = \`Row \${y}\`;
      shelf.appendChild(label);
      
      rowArr.forEach((val, x) => {
        const item = document.createElement('div');
        item.className = 'array-item';
        item.id = \`item-\${y}-\${x}\`;
        item.innerHTML = \`<span>\${val}</span><div class="index-label">[\${y}][\${x}]</div>\`;
        shelf.appendChild(item);
        if(animate) gsap.from(item, {scale: 0, duration: 0.3});
      });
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
      item.id = \`item-\${i}\`;
      item.innerHTML = \`<span>\${val}</span><div class="index-label">[\${i}]</div>\`;
      floor.appendChild(item);
      if(animate) {
        gsap.from(item, {y: -200, opacity: 0, duration: 0.3, ease: "bounce.out", delay: i * 0.05});
      }
    });
  }
  updateUI();
}`
);

// 3. opPush
code = code.replace(
    /function opPush\(\) \{[\s\S]*?\n\}/,
    `function opPush() {
  if(blockIfAnimating()) return;
  const val = Math.floor(Math.random() * 90) + 10;
  
  if (is2DMode) {
    const y = parseInt(document.getElementById('targetRowSelect').value) || 0;
    if (arrayData[y]) arrayData[y].push(val);
  } else {
    arrayData.push(val);
  }
  
  highlightCode(2);
  playAdd();
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('push'); checkLimit(); }, 500);
}`
);

// 4. opPop
code = code.replace(
    /function opPop\(\) \{[\s\S]*?\n\}/,
    `function opPop() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  
  if (is2DMode) {
    const y = parseInt(document.getElementById('targetRowSelect').value) || 0;
    if (arrayData[y] && arrayData[y].length > 0) arrayData[y].pop();
  } else {
    arrayData.pop();
  }
  
  highlightCode(3);
  playDel();
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('pop'); }, 500);
}`
);

// 5. opUnshift
code = code.replace(
    /function opUnshift\(\) \{[\s\S]*?\n\}/,
    `function opUnshift() {
  if(blockIfAnimating()) return;
  const val = Math.floor(Math.random() * 90) + 10;
  
  if (is2DMode) {
    const y = parseInt(document.getElementById('targetRowSelect').value) || 0;
    if (arrayData[y]) arrayData[y].unshift(val);
  } else {
    arrayData.unshift(val);
  }
  
  highlightCode(4);
  playAdd();
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('unshift'); checkLimit(); }, 500);
}`
);

// 6. opShift
code = code.replace(
    /function opShift\(\) \{[\s\S]*?\n\}/,
    `function opShift() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  
  if (is2DMode) {
    const y = parseInt(document.getElementById('targetRowSelect').value) || 0;
    if (arrayData[y] && arrayData[y].length > 0) arrayData[y].shift();
  } else {
    arrayData.shift();
  }
  
  highlightCode(5);
  playDel();
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('shift'); }, 500);
}`
);

// 7. opSort & opReverse
code = code.replace(
    /function opSort\(\) \{[\s\S]*?\n\}/,
    `function opSort() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  highlightCode(6);
  playMagic();
  
  if (is2DMode) {
    arrayData.forEach(row => row.sort((a, b) => a - b));
  } else {
    arrayData.sort((a, b) => a - b);
  }
  
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('sort'); }, 500);
}`
);

code = code.replace(
    /function opReverse\(\) \{[\s\S]*?\n\}/,
    `function opReverse() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  highlightCode(7);
  playMagic();
  
  if (is2DMode) {
    arrayData.forEach(row => row.reverse());
  } else {
    arrayData.reverse();
  }
  
  renderArray(true);
  setTimeout(() => { isAnimating = false; checkQuest('reverse'); }, 500);
}`
);

// 8. opMap
code = code.replace(
    /function opMap\(\) \{[\s\S]*?try \{[\s\S]*?\} catch\(e\) \{[\s\S]*?\}[\s\S]*?\n\}/,
    `function opMap() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  
  const mapInput = document.getElementById('mapInput').value;
  const mapStr = 'x ' + mapInput;
  
  const codeEl = document.getElementById('code-l8');
  if(codeEl) codeEl.textContent = \`Data = Data.map(x => \${mapStr}); // カスタム処理\`;
  
  highlightCode(8);
  playMagic();
  
  const ufo = document.createElement('div');
  ufo.className = 'ufo'; ufo.innerHTML = '🛸';
  document.querySelector('.factory-panel').appendChild(ufo);
  
  gsap.set(ufo, {x: -100, y: 50});
  gsap.to(ufo, {x: window.innerWidth, duration: getFlatLength() * 0.2 + 1, ease: "linear", onComplete: () => ufo.remove()});
  
  try {
    const mapper = x => {
      const expr = mapStr.replace(/x/g, x);
      const res = Math.floor(eval(expr));
      return isNaN(res) ? x : res;
    };
    
    if (is2DMode) {
      arrayData = arrayData.map(row => row.map(mapper));
    } else {
      arrayData = arrayData.map(mapper);
    }
  } catch(e) {}
  
  setTimeout(() => {
    renderArray(true);
    setTimeout(() => { isAnimating = false; checkQuest('map'); }, 500);
  }, getFlatLength() * 200 + 1000);
}`
);

// 9. opFilter
code = code.replace(
    /function opFilter\(\) \{[\s\S]*?\n  \}\n\n/,
    `function opFilter() {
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
          const item = document.getElementById(\`item-\${y}-\${x}\`);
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
        const item = document.getElementById(\`item-\${i}\`);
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
      } else {
        arrayData = arrayData.filter(filterFunc);
      }
      renderArray(true);
      isAnimating = false;
      checkQuest('filter');
    }, 400);
  }, 500);
}

`
);

// 10. opReduce
code = code.replace(
    /function opReduce\(\) \{[\s\S]*?setTimeout\(\(\) => \{ isAnimating = false; checkQuest\('reduce'\); \}, 1500\);\n  \}, 800\);\n\}/,
    `function opReduce() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  
  highlightCode(10);
  playMagic();
  
  const items = document.querySelectorAll('.array-item');
  const cx = window.innerWidth / 2 - 100;
  const cy = window.innerHeight / 2 - 100;
  
  items.forEach((item) => {
    gsap.to(item, {x: cx - item.getBoundingClientRect().left, y: cy - item.getBoundingClientRect().top, scale: 0.5, opacity: 0.5, duration: 0.8, ease: "power2.in"});
  });
  
  setTimeout(() => {
    playExplosion();
    
    if (is2DMode) {
      const sum = arrayData.flat().reduce((a, b) => a + b, 0);
      arrayData = [[sum]];
    } else {
      const sum = arrayData.reduce((a, b) => a + b, 0);
      arrayData = [sum];
    }
    
    renderArray(true);
    
    const giantBox = is2DMode ? document.getElementById('item-0-0') : document.getElementById('item-0');
    if(giantBox) {
      gsap.fromTo(giantBox, {scale: 0}, {scale: 2, duration: 0.5, ease: "elastic.out(1, 0.3)"});
      setTimeout(() => gsap.to(giantBox, {scale: 1, duration: 0.3}), 1000);
    }
    setTimeout(() => { isAnimating = false; checkQuest('reduce'); }, 1500);
  }, 800);
}`
);

// 11. opOverwrite
code = code.replace(
    /function opOverwrite\(\) \{[\s\S]*?\}\}\);\n\}/,
    `function opOverwrite() {
  if(blockIfAnimating()) return;
  if(getFlatLength() === 0) { isAnimating = false; return; }
  
  let targetY = 0;
  let targetX = 0;
  let item = null;
  
  if (is2DMode) {
    targetY = parseInt(document.getElementById('searchSliderY').value) || 0;
    targetX = parseInt(document.getElementById('searchSliderX').value) || 0;
    if (!arrayData[targetY] || targetX >= arrayData[targetY].length) { isAnimating = false; return; }
    item = document.getElementById(\`item-\${targetY}-\${targetX}\`);
  } else {
    targetX = parseInt(document.getElementById('searchSlider').value) || 0;
    if(targetX >= arrayData.length) { isAnimating = false; return; }
    item = document.getElementById(\`item-\${targetX}\`);
  }
  
  const newVal = parseInt(document.getElementById('overwriteInput').value) || 0;
  highlightCode(11);
  
  const crane = document.createElement('div');
  crane.className = 'crane-arm';
  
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
}`
);

// 12. search logic
code = code.replace(
    /searchSlider\.addEventListener\('input', updateSearch\);\n\nfunction updateSearch\(\) \{[\s\S]*?\n\}/,
    `searchSlider.addEventListener('input', updateSearch);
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
    
    if(arrayData.length > 0 && valY < arrayData.length && valX < arrayData[valY].length) {
      const target = document.getElementById(\`item-\${valY}-\${valX}\`);
      if(target) target.classList.add('searched');
    }
    
    if (arrayData[valY]) {
       document.getElementById('searchSliderX').max = Math.max(0, arrayData[valY].length - 1);
    }
  } else {
    const val = searchSlider.value;
    searchVal.textContent = val;
    if(arrayData.length > 0 && val < arrayData.length) {
      const target = document.getElementById(\`item-\${val}\`);
      if(target) target.classList.add('searched');
    }
  }
}`
);

// 13. checkLimit and updateUI calls
code = code.replace(
    /function checkLimit\(\) \{[\s\S]*?\n\}/,
    `function checkLimit() {
  if (getFlatLength() > 15) {
    triggerPanic();
  }
}`
);

code = code.replace(
    /function updateUI\(\) \{[\s\S]*?\n\}/,
    `function updateUI() {
  document.getElementById('searchSlider').max = Math.max(0, getFlatLength() - 1);
  updateSearch();
  if (typeof updateRowSelect === 'function') updateRowSelect();
}`
);

fs.writeFileSync('main.js', code);
console.log('done');
