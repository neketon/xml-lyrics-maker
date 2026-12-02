'use strict';

const $ = (id) => document.getElementById(id);
let generatedBlob = null;
let lastXmlDoc = null;

// ------------------------------------------------------------------
// Встроенный шаблон по умолчанию
// ------------------------------------------------------------------
const DEFAULT_TEMPLATE = `<?xml version='1.0' encoding='UTF-8' ?>
<!--
Created by Alight Motion (http://alightmotion.com)
Exported: 2026-11-25 11:25 PM
6.2.61 (871)
-->
<scene title="Шаблон" width="1440" height="1080" exportWidth="1920" exportHeight="1080" bgcolor="#FF000000" totalTime="14233" fps="30" modifiedTime="1795638324506" amver="871" ffver="107" am="com.alightcreative.motion/6.2.61" amplatform="ios" precompose="dynamicResolution" retime="freeze">
  <media uri="am-internal:///32FAA49D17E945F64998CA7EE36570884FCC9BD2.MP4" type="video/mp4" duration="18273" size="743292" fps="30" infoUpdated="1795269468790" width="768" height="576"/>
  <audio id="1" startTime="0" endTime="14233" src="am-internal:///32FAA49D17E945F64998CA7EE36570884FCC9BD2.MP4"/>
  <text id="2" label="Слой текста" startTime="0" endTime="14233" fillType="color" size="24.000000" font="imported?name=arialnarrow.ttf" wrapWidth="1182" align="center">
    <transform>
      <location value="718.173706,533.973694,0.000000"/>
      <scale value="0.612521,0.662536"/>
    </transform>
    <effect id="com.alightcreative.effects.textspacing" locallyApplied="true">
      <property name="linespacing" type="float" value="0.950000"/>
    </effect>
    <effect id="com.alightcreative.effects.pinchbulge2" locallyApplied="true">
      <property name="radius" type="float" value="2.500000"/>
      <property name="strength" type="float" value="0.350000"/>
    </effect>
    <effect id="com.alightcreative.effects.stretch2" locallyApplied="true">
      <property name="scale" type="float" value="0.970000"/>
    </effect>
    <effect id="com.alightcreative.effects.stretch2" locallyApplied="true">
      <property name="angle" type="float" value="90.000000"/>
      <property name="scale" type="float" value="0.910000"/>
    </effect>
    <path-stroke direction="centered" end-size="1.5">
      <color value="#FFFFFFFF"/>
      <size value="0.000000"/>
    </path-stroke>
    <shadow direction="outside">
      <opacity value="0.800000"/>
      <size value="1.000000"/>
      <hardness value="1.000000"/>
      <offset value="-3.000000,-3.000000"/>
    </shadow>
    <content>мы</content>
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
$('speedPlus').addEventListener('click', () => nudgeSpeed(+0.05));

function nudgeSpeed(delta) {
  const inp = $('speedFactor');
  const cur = parseFloat(inp.value) || 1.0;
  const next = Math.round((cur + delta) * 100) / 100;
  inp.value = Math.min(4, Math.max(0.25, next)).toFixed(2);
}

// ------------------------------------------------------------------
// Детект режима при загрузке / сбросе файла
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
    const withContent = textLayers.filter(l =>
      (l.querySelector('content')?.textContent || '').trim().length > 0
    );

    const prefilled = withContent.length >= 2;

    $('resetFileBtn').hidden = !fi.files.length;
    $('lyrics').disabled = prefilled;

    if (prefilled) {
      $('lyrics').value = '';
      $('lyrics').placeholder =
        `Не требуется — в шаблоне найдено ${withContent.length} строк текста.`;
      $('lowercaseToggleWrap').hidden = false;
      showStatus(
        `Режим «слои из шаблона»: ${withContent.length} строк. ` +
        `Тайминг строки делится по весу слов. +12 кадров к последнему слову сдвигает следующую строку.`,
        'info'
      );
    } else {
      $('lyrics').placeholder =
        'потому что любовь повсюду:\nв каждой клетке, в каждом звуке\n' +
        'в истошном крике, в водосточном\nлюбви нет только в фильмах про\n' +
        'любовь, твою любовь';
      $('lowercaseToggleWrap').hidden = true;
      $('lowercaseTemplate').checked = false;
      showStatus('', '');
    }
  } catch (err) {
    $('lyrics').disabled = false;
    $('resetFileBtn').hidden = !fi.files.length;
    $('lowercaseToggleWrap').hidden = true;
    showStatus('Не удалось прочитать файл: ' + err.message, 'error');
  }
}

// ------------------------------------------------------------------
// Кнопки
// ------------------------------------------------------------------
function toLowercase() {
  const ta = $('lyrics');
  if (ta.disabled) {
    $('lowercaseTemplate').checked = true;
    showStatus('Нижний регистр будет применён к слоям при генерации.', 'info');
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

// ------------------------------------------------------------------
// Коэффициент скорости + базовая формула кадров
// ------------------------------------------------------------------
function getSpeed() {
  const v = parseFloat($('speedFactor').value);
  if (isNaN(v)) return 1.0;
  return Math.max(0.25, Math.min(4, v));
}

function baseFramesForWord(text) {
  const n = countLetters(text);
  if (n <= 2) return 6;
  if (n <= 5) return 10;
  return 2 * n + 1;
}

function framesForWord(text) {
  return Math.max(1, Math.round(baseFramesForWord(text) * getSpeed()));
}

function countLetters(text) {
  return text.replace(/[^а-яёa-z]/gi, '').length;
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
    const xmlText = fileInput.files.length
      ? await fileInput.files[0].text()
      : DEFAULT_TEMPLATE;

    const projectName = ($('projectName').value || '').trim() || 'Lyrics Animation';
    const syllableMode = $('syllableMode').checked;
    const lowercaseTemplate = $('lowercaseTemplate').checked;

    const xmlDoc = new DOMParser().parseFromString(xmlText, 'application/xml');
    const perr = xmlDoc.querySelector('parsererror');
    if (perr) throw new Error('Ошибка парсинга XML: ' + perr.textContent.slice(0, 200));

    const scene = xmlDoc.querySelector('scene');
    if (!scene) throw new Error('Не найден элемент <scene>');
    scene.setAttribute('title', projectName);

    const fps = parseInt(scene.getAttribute('fps'), 10) || 30;
    const frameMs = 1000 / fps;

    const textLayers = [...scene.querySelectorAll('text')];
    const withContent = textLayers.filter(l =>
      (l.querySelector('content')?.textContent || '').trim().length > 0
    );
    if (!withContent.length)
      throw new Error('В шаблоне нет <text>-слоя с содержимым');

    const prefilledMode = withContent.length >= 2;
    const layers = [];
    let layerId = nextLayerId(scene);

    // -------- РЕЖИМ А: слои из шаблона --------
    if (prefilledMode) {
      const originalTotal = parseInt(scene.getAttribute('totalTime'), 10) || 0;
      let lastOutputEnd = 0;
      let shiftMs = 0; // накапливаемый сдвиг в мс

      for (const src of withContent) {
        let content = src.querySelector('content').textContent.trim();
        if (!content) continue;
        if (lowercaseTemplate) content = content.toLowerCase();

        const originalStart = parseInt(src.getAttribute('startTime'), 10) || 0;
        const endTime = parseInt(src.getAttribute('endTime'), 10) || (originalStart + 1000);

        // Строка сдвигается на уже накопленный сдвиг
        const lineStart = originalStart + shiftMs;

        const steps = lineSteps(content, syllableMode);
        if (!steps.length) continue;

        // Длительность строки — «сколько весит один шаг» определяется по
        // распределению весов относительно исходной длительности
        const originalDuration = Math.max(1, endTime - originalStart);
        const weights = steps.map(s => baseFramesForWord(s.delta));
        const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
        // Важно: speed влияет только на +12 сдвиг? Нет — speed меняет темп.
        // Поэтому каждая строка фактически длится (originalDuration / speed),
        // но раз мы хотим сохранить «пропорциональность по весам»,
        // раскладываем: суммарная длительность = originalDuration * speed.
        const lineDuration = originalDuration * getSpeed();

        let cumMs = lineStart;
        for (let i = 0; i < steps.length; i++) {
          const st = Math.round(cumMs);
          cumMs += (weights[i] / totalWeight) * lineDuration;
          let et = Math.round(cumMs) - 1;
          if (i === steps.length - 1) {
            // +12 кадров к последнему слову → уходит в сдвиг следующей строки
            const extra = Math.round(12 * frameMs);
            et += extra;
            shiftMs += extra;
          }

          const node = src.cloneNode(true);
          node.setAttribute('id', String(layerId++));
          node.setAttribute('startTime', String(st));
          node.setAttribute('endTime', String(et));
          node.setAttribute('label', steps[i].text.length > 60 ? steps[i].text.slice(0, 60) + '…' : steps[i].text);
          node.querySelector('content').textContent = steps[i].text;
          scene.appendChild(node);
          layers.push({ id: layerId - 1, text: steps[i].text, startTime: st, endTime: et });
          lastOutputEnd = Math.max(lastOutputEnd, et + 1);
        }
      }

      withContent.forEach(l => l.remove());
      scene.setAttribute('totalTime', String(Math.max(originalTotal, lastOutputEnd)));
    }
    // -------- РЕЖИМ Б: ручной ввод --------
    else {
      const lyricsText = $('lyrics').value.trim();
      if (!lyricsText)
        throw new Error('Введите текст песни (или загрузите шаблон с несколькими слоями)');

      const lines = lyricsText.split('\n').map(l => l.trim()).filter(Boolean);
      if (!lines.length) throw new Error('Текст пуст');

      const templateLayer = withContent[0];
      let currentMs = 0;

      for (const line of lines) {
        const steps = lineSteps(line, syllableMode);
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

      scene.querySelectorAll('text').forEach(t => t.remove());
      for (const layer of layers) {
        const node = templateLayer.cloneNode(true);
        node.setAttribute('id', String(layer.id));
        node.setAttribute('startTime', String(layer.startTime));
        node.setAttribute('endTime', String(layer.endTime));
        node.setAttribute('label', layer.text.length > 60 ? layer.text.slice(0, 60) + '…' : layer.text);
        node.querySelector('content').textContent = layer.text;
        scene.appendChild(node);
      }

      const totalTime = layers.length ? layers[layers.length - 1].endTime + 1 : 0;
      scene.setAttribute('totalTime', String(totalTime));
      const audio = scene.querySelector('audio');
      if (audio) {
        const audioEnd = parseInt(audio.getAttribute('endTime'), 10) || totalTime;
        audio.setAttribute('endTime', String(Math.min(audioEnd, totalTime)));
      }
    }

    // -------- Сериализация --------
    generatedBlob = serializeToBlob(xmlDoc);
    lastXmlDoc = xmlDoc;

    renderPreview(layers);
    $('previewCard').hidden = false;
    $('downloadBtn').disabled = false;

    const parts = [];
    if (prefilledMode) parts.push('Режим: слои из шаблона');
    parts.push(`Готово: ${layers.length} слоёв`);
    parts.push(`проект «${projectName}»`);
    parts.push(`speed ×${getSpeed().toFixed(2)}`);
    if (syllableMode) parts.push('слоги');
    if (prefilledMode && lowercaseTemplate) parts.push('нижний регистр');
    showStatus(parts.join(' · ') + '.', 'success');
  } catch (err) {
    console.error(err);
    showStatus('Ошибка: ' + err.message, 'error');
  }
}

// ------------------------------------------------------------------
// Шаги для строки: [{text, delta}]
// ------------------------------------------------------------------
function lineSteps(line, syllableMode) {
  const words = line.split(/\s+/).filter(Boolean);
  const steps = [];
  let accumulated = '';

  for (const word of words) {
    const parts = syllableMode ? syllabify(word) : [word];
    let wordAccumulated = '';

    for (let i = 0; i < parts.length; i++) {
      wordAccumulated += parts[i];
      const display = accumulated ? accumulated + ' ' + wordAccumulated : wordAccumulated;
      steps.push({ text: display, delta: parts[i] });
    }
    accumulated = accumulated ? accumulated + ' ' + word : word;
  }
  return steps;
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
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
          .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
