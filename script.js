'use strict';

const $ = (id) => document.getElementById(id);
let generatedBlob = null;
let lastXmlDoc = null;

// ------------------------------------------------------------------
// Встроенный шаблон по умолчанию
// ------------------------------------------------------------------
const DEFAULT_TEMPLATE = `<?xml version='1.0' encoding='UTF-8' ?>
<scene title="Шаблон" width="1440" height="1080" exportWidth="1920" exportHeight="1080" bgcolor="#FF000000" totalTime="14233" fps="30" modifiedTime="1795638324506" amver="871" ffver="107" am="com.alightcreative.motion/6.2.61" amplatform="ios" precompose="dynamicResolution" retime="freeze">
  <media uri="am-internal:///32FAA49D17E945F64998CA7EE36570884FCC9BD2.MP4" type="video/mp4" duration="18273" size="743292" fps="30" infoUpdated="1795269468790" width="768" height="576"/>
  <audio id="1" startTime="0" endTime="14233" src="am-internal:///32FAA49D17E945F64998CA7EE36570884FCC9BD2.MP4"/>
  <text id="2" label="Слой текста" startTime="0" endTime="14233" fillType="color" size="24.000000" font="imported?name=arialnarrow.ttf" wrapWidth="1182" align="center">
    <transform>
      <location value="718.173706,533.973694,0.000000"/>
      <scale value="0.612521,0.662536"/>
    </transform>
  </text>
</scene>`;

// ------------------------------------------------------------------
// События
// ------------------------------------------------------------------
$('generateBtn').addEventListener('click', generate);
$('downloadBtn').addEventListener('click', download);
$('lowercaseBtn').addEventListener('click', toLowercase);
$('downloadTemplateBtn').addEventListener('click', downloadTemplate);
$('applyNameBtn').addEventListener('click', applyProjectName);
$('xmlFile').addEventListener('change', handleTemplateChange);
$('resetFileBtn').addEventListener('click', () => {
  $('xmlFile').value = '';
  handleTemplateChange();
});
$('speedMinus').addEventListener('click', () => nudgeSpeed(-0.05));
$('speedPlus').addEventListener('click', () => nudgeSpeed(0.05));

function nudgeSpeed(delta) {
  const inp = $('speedFactor');
  const cur = parseFloat(inp.value) || 1.0;
  const next = Math.round((cur + delta) * 100) / 100;
  inp.value = Math.min(4, Math.max(0.25, next)).toFixed(2);
}

// ------------------------------------------------------------------
// Детект шаблона
// ------------------------------------------------------------------
async function handleTemplateChange() {
  const fi = $('xmlFile');
  try {
    const text = fi.files.length ? await fi.files[0].text() : DEFAULT_TEMPLATE;
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('битый XML');

    const t = doc.querySelector('scene')?.getAttribute('title');
    if (t) $('projectName').value = t;

    const textLayers = [...doc.querySelectorAll('scene > text')];
    const prefilled = textLayers.length >= 2;

    $('resetFileBtn').hidden = !fi.files.length;
    
    // Блокируем скорость, если слоев 2 и более (в любом случае)
    $('speedFactor').disabled = prefilled;
    $('speedMinus').disabled = prefilled;
    $('speedPlus').disabled = prefilled;
    $('lowercaseToggleWrap').hidden = !prefilled;

    // Проверяем, есть ли уже текст в слоях
    const hasTextInXml = textLayers.some(l => {
      const content = l.querySelector('content');
      return content && content.textContent.trim().length > 0;
    });

    if (prefilled) {
      if (hasTextInXml) {
        // РЕЖИМ: Текст уже в XML
        $('lyrics').value = '';
        $('lyrics').disabled = true;
        $('lyrics').placeholder = 'В шаблоне уже есть текст. Генерация возьмет его из XML.';
        showStatus(`Режим текста из XML: найдено ${textLayers.length} слоев с текстом. Тайминги строго из XML.`, 'info');
      } else {
        // РЕЖИМ: Пустые слои в XML, текст вводим в поле
        $('lyrics').disabled = false;
        $('lyrics').placeholder = 'Введите текст. Каждая пустая строка создаст новый слой в рамках таймингов из XML.';
        showStatus(`Режим пустых слоев: ${textLayers.length} слоев. Текст берется из поля ввода.`, 'info');
      }
    } else {
      // Ручной режим (дефолтный шаблон)
      $('lyrics').disabled = false;
      $('lyrics').placeholder = 'потому что любовь повсюду...';
      showStatus('', '');
    }
  } catch (err) {
    $('lyrics').disabled = false;
    $('resetFileBtn').hidden = !fi.files.length;
    showStatus('Не удалось прочитать файл: ' + err.message, 'error');
  }
}

// ------------------------------------------------------------------
// Вспомогательные функции
// ------------------------------------------------------------------
function setTextToNode(node, text) {
  if (!node) return;
  const contentEl = node.querySelector('content');
  const safeText = text.replace(/\n/g, '&#10;');

  if (contentEl) {
    contentEl.innerHTML = safeText;
    return;
  }
  const newEl = node.ownerDocument.createElement('content');
  newEl.innerHTML = safeText;
  node.appendChild(newEl);
}

function getTextFromNode(node) {
  if (!node) return '';
  const contentEl = node.querySelector('content');
  if (contentEl) return contentEl.textContent.trim();
  return '';
}

function toLowercase() {
  const ta = $('lyrics');
  if (ta.disabled) {
    $('lowercaseTemplate').checked = true;
    return;
  }
  if (!ta.value) return;
  ta.value = ta.value.toLowerCase();
  ta.focus();
  ta.setSelectionRange(ta.value.length, ta.value.length);
}

function downloadTemplate() {
  triggerDownload(new Blob([DEFAULT_TEMPLATE], { type: 'application/xml' }), 'template-default.xml');
}

function applyProjectName() {
  const name = ($('projectName').value || '').trim();
  if (!name) return showStatus('Введите имя проекта', 'error');
  if (!lastXmlDoc) return showStatus('Сначала сгенерируйте XML', 'info');
  const scene = lastXmlDoc.querySelector('scene');
  if (!scene) return showStatus('В документе нет <scene>', 'error');
  scene.setAttribute('title', name);
  generatedBlob = serializeToBlob(lastXmlDoc);
  $('downloadBtn').disabled = false;
  showStatus(`Имя проекта изменено на «${name}»`, 'success');
}

function getSpeed() {
  const v = parseFloat($('speedFactor').value);
  if (isNaN(v)) return 1.0;
  return Math.max(0.25, Math.min(4, v));
}

function baseFramesForWord(text) {
  const n = text.replace(/[^а-яёa-z]/gi, '').length;
  if (n <= 2) return 6;
  if (n <= 5) return 10;
  return 2 * n + 1;
}

function framesForWord(text) {
  return Math.max(1, Math.round(baseFramesForWord(text) * getSpeed()));
}

// ------------------------------------------------------------------
// Генерация
// ------------------------------------------------------------------
async function generate() {
  generatedBlob = null;
  lastXmlDoc = null;
  $('downloadBtn').disabled = true;

  try {
    const fileInput = $('xmlFile');
    const xmlText = fileInput.files.length ? await fileInput.files[0].text() : DEFAULT_TEMPLATE;

    const projectName = ($('projectName').value || '').trim() || 'Lyrics Animation';
    const syllableMode = $('syllableMode').checked;
    const lowercaseTemplate = $('lowercaseTemplate').checked;

    const xmlDoc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (xmlDoc.querySelector('parsererror'))
      throw new Error('Ошибка парсинга XML: ' + xmlDoc.querySelector('parsererror').textContent.slice(0, 200));

    const scene = xmlDoc.querySelector('scene');
    if (!scene) throw new Error('Не найден элемент <scene>');
    scene.setAttribute('title', projectName);

    const fps = parseInt(scene.getAttribute('fps'), 10) || 30;
    const frameMs = 1000 / fps;
    const originalTotal = parseInt(scene.getAttribute('totalTime'), 10) || 0;

    const textLayers = [...scene.querySelectorAll('text')];
    if (!textLayers.length) throw new Error('В шаблоне нет ни одного <text>-слоя');

    const templateLayer = textLayers[0];
    const prefilledMode = textLayers.length >= 2;
    
    const hasTextInXml = textLayers.some(l => getTextFromNode(l).length > 0);

    const layers = [];
    let currentMs = 0;
    let layerId = nextLayerId(scene);

    // -------- РЕЖИМ А: Слои из шаблона (строгий тайминг из XML) --------
    if (prefilledMode) {
      // Получаем блоки текста либо из XML, либо из поля ввода
      let blocks = [];
      
      if (hasTextInXml) {
        // Текст из XML
        blocks = textLayers.map(l => {
          let txt = getTextFromNode(l);
          if (lowercaseTemplate) txt = txt.toLowerCase();
          return txt;
        }).filter(Boolean);
      } else {
        // Текст из поля ввода (разбиваем по пустым строкам)
        const lyricsText = $('lyrics').value.trim();
        if (!lyricsText) throw new Error('Введите текст песни');
        blocks = lyricsText.replace(/\r/g, '').split(/\n\s*\n+/).map(b => b.trim()).filter(Boolean);
        if (lowercaseTemplate) blocks = blocks.map(b => b.toLowerCase());
      }

      if (!blocks.length) throw new Error('Нет текста для генерации');

      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];

        // Берем точное время из XML-слоя (если блоков больше, добавляем по 3000мс)
        let st = 0;
        let et = 0;
        if (i < textLayers.length) {
          st = parseInt(textLayers[i].getAttribute('startTime'), 10) || 0;
          et = parseInt(textLayers[i].getAttribute('endTime'), 10) || (st + 1000);
        } else {
          st = currentMs;
          et = st + 3000; 
        }

        const durationMs = Math.max(1, et - st);
        const steps = lineStepsFromBlock(block, syllableMode);
        const weights = steps.map(s => baseFramesForWord(s.delta));
        const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
        
        let cumMs = st;
        
        for (let j = 0; j < steps.length; j++) {
          const stepSt = Math.round(cumMs);
          cumMs += (weights[j] / totalWeight) * durationMs;
          let stepEt = Math.round(cumMs) - 1;
          
          // Последнее слово блока строго заканчивается на endTime из XML
          if (j === steps.length - 1) {
            stepEt = et;
          }
          
          layers.push({ id: layerId++, text: steps[j].text, startTime: stepSt, endTime: stepEt });
        }
        currentMs = et + 1;
      }

      const maxEnd = Math.max(...layers.map(l => l.endTime)) + 1;
      scene.setAttribute('totalTime', String(Math.max(originalTotal, maxEnd)));
    }
    // -------- РЕЖИМ Б: Ручной ввод --------
    else {
      const lyricsText = $('lyrics').value.trim();
      if (!lyricsText) throw new Error('Введите текст песни');

      const blocks = lyricsText.replace(/\r/g, '').split(/\n\s*\n+/).map(b => b.trim()).filter(Boolean);
      
      for (const block of blocks) {
        const steps = lineStepsFromBlock(block, syllableMode);
        for (let i = 0; i < steps.length; i++) {
          const isLast = i === steps.length - 1;
          const st = Math.round(currentMs);
          let frames = framesForWord(steps[i].delta);
          if (isLast) frames += 12; 
          currentMs += frames * frameMs;
          const et = Math.round(currentMs) - 1;
          layers.push({ id: layerId++, text: steps[i].text, startTime: st, endTime: et });
        }
      }

      const totalTime = layers.length ? layers[layers.length - 1].endTime + 1 : 0;
      scene.setAttribute('totalTime', String(totalTime));
      
      const audio = scene.querySelector('audio');
      if (audio) {
        const audioEnd = parseInt(audio.getAttribute('endTime'), 10) || totalTime;
        audio.setAttribute('endTime', String(Math.min(audioEnd, totalTime)));
      }
    }

    textLayers.forEach(t => t.remove());

    for (const layer of layers) {
      const node = templateLayer.cloneNode(true);
      node.setAttribute('id', String(layer.id));
      node.setAttribute('startTime', String(layer.startTime));
      node.setAttribute('endTime', String(layer.endTime));
      node.setAttribute('label', layer.text.length > 60 ? layer.text.slice(0, 60) + '…' : layer.text);
      
      setTextToNode(node, layer.text);
      scene.appendChild(node);
    }

    generatedBlob = serializeToBlob(xmlDoc);
    lastXmlDoc = xmlDoc;

    renderPreview(layers);
    $('previewCard').hidden = false;
    $('downloadBtn').disabled = false;

    const statusParts = [];
    if (prefilledMode) {
      statusParts.push(hasTextInXml ? 'Текст из XML' : 'Текст из поля (пустые слои)');
    }
    statusParts.push(`${layers.length} слоёв`);
    if (syllableMode) statusParts.push('слоги');
    
    showStatus(statusParts.join(' · '), 'success');
  } catch (err) {
    console.error(err);
    showStatus('Ошибка: ' + err.message, 'error');
  }
}

// ------------------------------------------------------------------
// Логика разбиения блока на шаги
// ------------------------------------------------------------------
// ------------------------------------------------------------------
// Логика разбиения блока на шаги
// ------------------------------------------------------------------
// ------------------------------------------------------------------
// Логика разбиения блока на шаги (ИСПРАВЛЕНО)
// ------------------------------------------------------------------
function lineStepsFromBlock(block, syllableMode) {
  const lines = block.split('\n');
  const steps = [];
  
  // Массив для хранения уже завершенных слов/строк
  let accumulatedWords = []; 
  let currentLineWords = [];

  for (let l = 0; l < lines.length; l++) {
    let words = lines[l].trim().split(/\s+/).filter(Boolean);
    words = processWords(words);
    
    for (let w = 0; w < words.length; w++) {
      const word = words[w];
      const parts = syllableMode ? syllabify(word) : [word];
      let wordAccumulated = '';

      for (let p = 0; p < parts.length; p++) {
        wordAccumulated += parts[p];
        
        // Собираем текущее слово
        let currentWordText = wordAccumulated;
        
        // Если это конец слова (последний слог или нет слогов)
        if (p === parts.length - 1) {
          currentLineWords.push(currentWordText);
        }

        // Формируем текст для отображения на этом шаге
        let displayLines = [...accumulatedWords];
        let tempLine = [...currentLineWords];
        
        // Если слово еще не завершено, добавляем его кусочек в конец
        if (p < parts.length - 1) {
          tempLine.push(wordAccumulated);
        } else {
          // Если слово завершено, оно уже есть в currentLineWords, просто берем его
          // Но чтобы не дублировать, если мы только что добавили, убираем
          tempLine.pop(); 
          tempLine.push(wordAccumulated);
        }

        // Склеиваем завершенные строки и текущую
        let displayText = displayLines.join('\n');
        if (displayText) displayText += '\n';
        displayText += tempLine.join(' ');

        steps.push({ text: displayText, delta: parts[p] });
      }
      
      // Когда слово полностью отработано, обновляем массив
      if (w === words.length - 1 && l < lines.length - 1) {
        // Это конец строки, переносим текущие слова в завершенные с добавлением \n
        accumulatedWords.push(currentLineWords.join(' '));
        currentLineWords = [];
      } else if (w === words.length - 1) {
        // Это конец блока, просто добавляем в текущую (хотя это будет последний шаг)
        accumulatedWords.push(currentLineWords.join(' '));
        currentLineWords = [];
      }
    }
    
    // Если строка была пустой, но не последняя, сохраняем пустую строку
    if (words.length === 0 && l < lines.length - 1) {
      accumulatedWords.push(currentLineWords.join(' '));
      currentLineWords = [];
    }
  }
  
  return steps;
}

// Безопасная обработка слов
function processWords(words) {
  let result = [];
  let prefix = "";

  for (let i = 0; i < words.length; i++) {
    let w = words[i];
    
    // 1. Приклеиваем "в" и "к" к следующему слову через префикс
    if (/^(в|к)$/i.test(w) && i + 1 < words.length) {
      prefix += w + " ";
      continue;
    }

    // 2. Приклеиваем знаки препинания к предыдущему слову
    const isOnlyPunct = /^[^\wа-яёА-ЯЁ]+$/i.test(w);
    if (isOnlyPunct && result.length > 0 && !prefix) {
      const isDash = ['-', '—', '–'].includes(w);
      result[result.length - 1] += (isDash ? ' ' : '') + w;
      continue;
    }

    // 3. Обычное слово (с учетом накопленного префикса)
    result.push(prefix + w);
    prefix = "";
  }

  if (prefix) result.push(prefix.trim());
  
  return result;
}

// ------------------------------------------------------------------
// Упрощённое слогоделение (кириллица)
// ------------------------------------------------------------------
function syllabify(word) {
  if (!word) return [word];
  const vowels = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ';
  const lower = word.toLowerCase();
  if (![...lower].some(c => vowels.includes(c))) return [word];
  const positions = [];
  for (let i = 0; i < lower.length; i++) {
    if (vowels.includes(lower[i])) positions.push(i);
  }
  if (positions.length <= 1) return [word];
  const syllables = [];
  let start = 0;
  for (let i = 0; i < positions.length - 1; i++) {
    const v1 = positions[i];
    const v2 = positions[i + 1];
    const clusterUnits = [];
    let j = v1 + 1;
    while (j < v2) {
      clusterUnits.push(j);
      j++;
      while (j < v2 && 'ьъйЬЪЙ'.includes(word[j])) j++;
    }
    const n = clusterUnits.length;
    let splitPos;
    if (n === 0) splitPos = v2;
    else if (n === 1) splitPos = v1 + 1;
    else splitPos = clusterUnits[1];
    syllables.push(word.slice(start, splitPos));
    start = splitPos;
  }
  syllables.push(word.slice(start));
  return syllables;
}

// ------------------------------------------------------------------
// Утилиты
// ------------------------------------------------------------------
function nextLayerId(scene) {
  let maxId = 0;
  scene.querySelectorAll('[id]').forEach(el => {
    const n = parseInt(el.getAttribute('id'), 10);
    if (!isNaN(n) && n > maxId) maxId = n;
  });
  return maxId + 1;
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function serializeToBlob(doc) {
  const serializer = new XMLSerializer();
  let out = serializer.serializeToString(doc);
  if (!/^<\?xml/.test(out)) out = "<?xml version='1.0' encoding='UTF-8' ?>\n" + out;
  return new Blob([out], { type: 'application/xml' });
}

function showStatus(msg, type = 'info') {
  const s = $('status');
  s.textContent = msg;
  s.className = msg ? 'status ' + type : 'status';
}

function renderPreview(layers) {
  const box = $('preview');
  let i = 0;
  const tick = () => {
    if (i >= layers.length) {
      box.innerHTML = '<span style="color:#555;font-size:0.9rem">— конец предпросмотра —</span>';
      return;
    }
    const l = layers[i++];
    const dur = l.endTime - l.startTime + 1;
    box.innerHTML = `
      <div>
        <div class="layer-text">${escapeHtml(l.text)}</div>
        <div class="layer-meta">id=${l.id} · ${l.startTime}–${l.endTime} мс (${dur} мс)</div>
      </div>`;
    setTimeout(tick, Math.min(dur, 600));
  };
  tick();
}

function download() {
  if (!generatedBlob) return;
  triggerDownload(generatedBlob, 'lyrics_animation.xml');
}

// ------------------------------------------------------------------
// Старт
// ------------------------------------------------------------------
handleTemplateChange();
