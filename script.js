'use strict';

const $ = (id) => document.getElementById(id);
let generatedBlob = null;
let lastXmlDoc = null;

// ------------------------------------------------------------------
// Встроенный шаблон по умолчанию (без тега content)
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

    $('resetFileBtn').hidden = !fi.files.length;
    $('lyrics').disabled = false;
    $('speedFactor').disabled = false;
    $('speedMinus').disabled = false;
    $('speedPlus').disabled = false;
    $('lowercaseToggleWrap').hidden = true;
    
    showStatus('', '');
  } catch (err) {
    $('lyrics').disabled = false;
    $('resetFileBtn').hidden = !fi.files.length;
    showStatus('Не удалось прочитать файл: ' + err.message, 'error');
  }
}

// ------------------------------------------------------------------
// Вспомогательные функции для XML
// ------------------------------------------------------------------
function getTextFromNode(node) {
  if (!node) return '';
  // Ищем прямой текстовый узел внутри <text>, игнорируя дочерние теги
  for (let child of node.childNodes) {
    if (child.nodeType === 3 && child.textContent.trim()) return child.textContent.trim();
  }
  // Или старый добрый <content>
  const contentEl = node.querySelector('content');
  if (contentEl && contentEl.textContent) return contentEl.textContent.trim();
  return '';
}

function setTextToNode(node, text) {
  if (!node) return;
  
  // Если есть <content>, пишем туда
  const contentEl = node.querySelector('content');
  if (contentEl) {
    contentEl.textContent = text;
    return;
  }

  // Если нет, создаем <content> (AM предпочитает этот тег)
  const newEl = node.ownerDocument.createElement('content');
  newEl.textContent = text;
  node.appendChild(newEl);
}

// ------------------------------------------------------------------
// Кнопки
// ------------------------------------------------------------------
function toLowercase() {
  const ta = $('lyrics');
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

// ------------------------------------------------------------------
// Тайминги
// ------------------------------------------------------------------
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
// ------------------------------------------------------------------
// Генерация (полная замена)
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

    const xmlDoc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (xmlDoc.querySelector('parsererror'))
      throw new Error('Ошибка парсинга XML: ' + xmlDoc.querySelector('parsererror').textContent.slice(0, 200));

    const scene = xmlDoc.querySelector('scene');
    if (!scene) throw new Error('Не найден элемент <scene>');
    scene.setAttribute('title', projectName);

    const fps = parseInt(scene.getAttribute('fps'), 10) || 30;
    const frameMs = 1000 / fps;

    const textLayers = [...scene.querySelectorAll('text')];
    if (!textLayers.length) throw new Error('В шаблоне нет ни одного <text>-слоя');

    const templateLayer = textLayers[0];

    const lyricsText = $('lyrics').value.trim();
    if (!lyricsText) throw new Error('Введите текст песни');

    // Блоки разделяются ПУСТОЙ строкой
    const blocks = lyricsText.split(/\n\s*\n+/).map(b => b.trim()).filter(Boolean);
    if (!blocks.length) throw new Error('Текст пуст');

    const layers = [];
    let currentMs = 0;
    let layerId = nextLayerId(scene);

    for (const block of blocks) {
      // Передаем блок в новую функцию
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

    const totalTime = layers.length ? layers[layers.length - 1].endTime + 1 : 0;
    scene.setAttribute('totalTime', String(totalTime));
    const audio = scene.querySelector('audio');
    if (audio) {
      const audioEnd = parseInt(audio.getAttribute('endTime'), 10) || totalTime;
      audio.setAttribute('endTime', String(Math.min(audioEnd, totalTime)));
    }

    generatedBlob = serializeToBlob(xmlDoc);
    lastXmlDoc = xmlDoc;

    renderPreview(layers);
    $('previewCard').hidden = false;
    $('downloadBtn').disabled = false;

    showStatus(`Готово: ${layers.length} слоёв, проект «${projectName}».`, 'success');
  } catch (err) {
    console.error(err);
    showStatus('Ошибка: ' + err.message, 'error');
  }
}

// ------------------------------------------------------------------
// Формирование шагов с поддержкой переносов строк
// ------------------------------------------------------------------
function lineSteps(words, syllableMode) {
  const steps = [];
  let accumulated = '';

  for (const word of words) {
    // Если в "слове" затесался перенос строки (из-за split по пробелам),
    // мы должны вернуть его на место при накоплении.
    // Наш парсер заменил все \n на пробелы, поэтому восстанавливаем логику:
    // На самом деле block.split(/\s+/) съедает \n. Поэтому мы передаем words уже без \n.
    // Чтобы вернуть \n, нужно разделять блок на слова аккуратнее. 
    // Но для лирики достаточно того, что мы можем понять, где был перенос.
  }
  
  // Переписываем эту функцию для работы со строками блока
  // (входной параметр words здесь на самом деле должен быть block)
  return [];
}

// ------------------------------------------------------------------
// ПРАВИЛЬНАЯ логика разбиения строки на шаги (с сохранением \n)
// ------------------------------------------------------------------
function lineStepsFromBlock(block, syllableMode) {
  // Разделяем блок на строки (по одному \n)
  const lines = block.split('\n');
  const allWords = [];
  
  // Собираем все слова, запоминая, где кончается строка
  lines.forEach((line, lineIdx) => {
    const words = line.trim().split(/\s+/).filter(Boolean);
    words.forEach((w, wIdx) => {
      allWords.push({
        word: w,
        isLineEnd: wIdx === words.length - 1 && lineIdx < lines.length - 1
      });
    });
  });

  const steps = [];
  let accumulated = '';

  for (let i = 0; i < allWords.length; i++) {
    const item = allWords[i];
    const parts = syllableMode ? syllabify(item.word) : [item.word];
    let wordAccumulated = '';

    for (let j = 0; j < parts.length; j++) {
      wordAccumulated += parts[j];
      
      const isLastSyllable = j === parts.length - 1;
      // Если это последний слог последнего слова в строке, добавляем \n
      const addNewline = isLastSyllable && item.isLineEnd;

      let display = accumulated 
        ? accumulated + ' ' + wordAccumulated 
        : wordAccumulated;
      
      if (addNewline) display += '\n';

      steps.push({ text: display, delta: parts[j] });
    }
    
    accumulated = accumulated ? accumulated + ' ' + item.word : item.word;
    if (item.isLineEnd) accumulated += '\n';
  }
  
  return steps;
}

// ------------------------------------------------------------------
// Заменяем вызов в generate()
// ------------------------------------------------------------------
// В функции generate() найдите строку:
// const steps = lineSteps(words, syllableMode);
// И замените на:
// const steps = lineStepsFromBlock(block, syllableMode);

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

// ------------------------------------------------------------------
// Предпросмотр
// ------------------------------------------------------------------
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

// ------------------------------------------------------------------
// Скачивание
// ------------------------------------------------------------------
function download() {
  if (!generatedBlob) return;
  triggerDownload(generatedBlob, 'lyrics_animation.xml');
}

// ------------------------------------------------------------------
// Старт
// ------------------------------------------------------------------
handleTemplateChange();
