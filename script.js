'use strict';

const $ = (id) => document.getElementById(id);
let generatedBlob = null;
let lastXmlDoc = null;
let previewTimeoutId = null; // Храним ID таймера, чтобы останавливать предпросмотр

// ------------------------------------------------------------------
// Встроенный шаблон по умолчанию
// ------------------------------------------------------------------
const DEFAULT_TEMPLATE = `<?xml version='1.0' encoding='UTF-8' ?>
<!--
Created by Alight Motion (http://alightmotion.com)
Exported: 2026-12-05 03:50 PM
6.2.61 (871)
-->
<scene title="шаблон pops" width="1440" height="1080" exportWidth="1920" exportHeight="1080" bgcolor="#FF000000" totalTime="27699" fps="30" modifiedTime="1796475017388" amver="871" ffver="107" am="com.alightcreative.motion/6.2.61" amplatform="ios" precompose="dynamicResolution" retime="freeze">
  <embedScene id="2" label="распаковать группу (для пользователя)" startTime="0" endTime="17033" fillType="intrinsic">
    <transform>
      <location value="1024.000000,576.000000,0.000000"/>
    </transform>
    <fillColor value="#FF000000"/>
    <scene title="" width="2050" height="1154" exportWidth="1920" exportHeight="1080" bgcolor="#00000000" totalTime="17033" fps="30" modifiedTime="0" amver="871" ffver="107" am="com.alightcreative.motion/6.2.61" amplatform="ios" precompose="dynamicResolution" retime="off">
      <shape id="100" label="колоринг старый" startTime="0" endTime="17033" fillType="color" s=".rect">
        <transform>
          <location value="1024.000000,576.000000,0.000000"/>
          <scale value="10.240000,5.760000"/>
          <opacity value="0.150000"/>
        </transform>
        <fillColor value="#FF4845B0"/>
        <effect id="com.alightcreative.effects.lift" locallyApplied="true"/>
        <effect id="com.alightcreative.effects.exposure" locallyApplied="true">
          <property name="exposure" type="float" value="-0.400000"/>
          <property name="gamma" type="float" value="0.935000"/>
        </effect>
        <effect id="com.alightcreative.effects.satvib" locallyApplied="true">
          <property name="vib" type="float" value="1.050000"/>
        </effect>
        <effect id="com.alightcreative.effects.softglow" locallyApplied="true">
          <property name="alpha" type="float" value="0.900000"/>
          <property name="blend" type="float" value="0.030000"/>
          <property name="brightness" type="float" value="1.600000"/>
          <property name="color" type="color" value="#FFFFFFFF"/>
          <property name="contrast" type="float" value="0.300000"/>
          <property name="highlights" type="float" value="1.000000"/>
          <property name="strength" type="float" value="0.700000"/>
        </effect>
        <effect id="com.alightcreative.effects.exposure" locallyApplied="true">
          <property name="exposure" type="float" value="0.330000"/>
          <property name="gamma" type="float" value="0.980000"/>
        </effect>
      </shape>
      <shape id="101" label="эффекты для фонов" hidden="true" startTime="0" endTime="999" fillType="color" s=".rect">
        <transform>
          <location value="720.000000,540.000000,0.000000"/>
        </transform>
        <fillColor value="#FFCB5583"/>
        <effect id="com.alightcreative.effects.exposure" locallyApplied="true">
          <property name="exposure" type="float" value="-0.200000"/>
          <property name="gamma" type="float" value="0.825000"/>
          <property name="offset" type="float" value="0.020000"/>
        </effect>
        <effect id="com.alightcreative.effects.highlightshadow" locallyApplied="true">
          <property name="highlights" type="float" value="1.370000"/>
          <property name="shadows" type="float" value="1.050000"/>
        </effect>
        <effect id="com.alightcreative.effects.colorbalance" locallyApplied="true">
          <property name="crLow" type="float" value="-5.000000"/>
          <property name="ybLow" type="float" value="5.000000"/>
        </effect>
        <effect id="com.alightcreative.effects.satvib" locallyApplied="true">
          <property name="saturation" type="float" value="-0.175000"/>
          <property name="vib" type="float" value="1.240000"/>
        </effect>
        <effect id="com.alightcreative.effects.tile" locallyApplied="true">
          <property name="mirror" type="bool" value="true"/>
          <property name="scale" type="float" value="1.025000"/>
        </effect>
        <effect id="com.alightcreative.effects.randomdisplace" locallyApplied="true">
          <property name="evolution" type="float">
            <kf t="0.000000" v="0.000000"/>
            <kf t="0.999042" v="15.000000"/>
          </property>
          <property name="mag" type="float" value="3.100000"/>
          <property name="scatter" type="float" value="0.740000"/>
        </effect>
        <effect id="com.alightcreative.effects.oscillate3" locallyApplied="true">
          <property name="angle" type="float" value="0.000000"/>
          <property name="freq" type="float" value="0.250000"/>
          <property name="mag" type="float" value="3.500000"/>
        </effect>
        <effect id="com.alightcreative.effects.pulsate2" locallyApplied="true">
          <property name="freq" type="float" value="4.000000"/>
          <property name="maxsize" type="float" value="1.003000"/>
          <property name="minsize" type="float" value="0.999000"/>
          <property name="type" type="int" value="1"/>
        </effect>
        <effect id="com.alightcreative.effects.swing2" locallyApplied="true">
          <property name="a1" type="float" value="-0.200000"/>
          <property name="a2" type="float" value="0.200000"/>
          <property name="freq" type="float" value="0.500000"/>
          <property name="type" type="int" value="1"/>
        </effect>
        <effect id="com.alightcreative.effects.highlightshadow" locallyApplied="true">
          <property name="highlights" type="float" value="0.000000"/>
        </effect>
        <effect id="com.alightcreative.effects.highlightshadow" locallyApplied="true">
          <property name="highlights" type="float" value="0.000000"/>
        </effect>
        <effect id="com.alightcreative.effects.highlightshadow" locallyApplied="true">
          <property name="highlights" type="float" value="1.400000"/>
        </effect>
        <effect id="com.alightcreative.effects.satvib" hidden="true" locallyApplied="true">
          <property name="saturation" type="float" value="0.040000"/>
          <property name="vib" type="float" value="1.050000"/>
        </effect>
        <effect id="com.alightcreative.effects.gaussianblur" locallyApplied="true">
          <property name="strength" type="float" value="0.010000"/>
        </effect>
        <effect id="com.alightcreative.effects.flicker2" locallyApplied="true">
          <property name="freq" type="float" value="9.800000"/>
          <property name="mag" type="float" value="0.030000"/>
        </effect>
      </shape>
    </scene>
  </embedScene>
  <text id="1" label="текст текст  текст текст" startTime="0" endTime="27699" fillType="color" size="24.000000" font="imported?name=arialnarrow.ttf" wrapWidth="1247" align="center">
    <transform>
      <location value="718.173706,533.973694,0.000000"/>
      <scale value="0.642978,0.694389"/>
    </transform>
    <effect id="com.alightcreative.effects.textspacing" locallyApplied="true">
      <property name="letterspacing" type="float" value="-0.015000"/>
      <property name="linespacing" type="float" value="0.950000"/>
    </effect>
    <effect id="com.alightcreative.effects.pinchbulge2" locallyApplied="true">
      <property name="radius" type="float" value="2.500000"/>
      <property name="strength" type="float" value="0.400000"/>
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
    <content>текст</content>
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
$('clearBtn').addEventListener('click', clearPreview);

// Взаимоисключающие режимы слогоделения
$('syllableMode')?.addEventListener('change', () => {
  if ($('syllableMode').checked && $('twoSyllableMode')) {
    $('twoSyllableMode').checked = false;
  }
});
$('twoSyllableMode')?.addEventListener('change', () => {
  if ($('twoSyllableMode').checked && $('syllableMode')) {
    $('syllableMode').checked = false;
  }
});

function nudgeSpeed(delta) {
  const inp = $('speedFactor');
  const cur = parseFloat(inp.value) || 1.0;
  const next = Math.round((cur + delta) * 100) / 100;
  inp.value = Math.min(4, Math.max(0.25, next)).toFixed(2);
}

// ------------------------------------------------------------------
// Очистка предпросмотра
// ------------------------------------------------------------------
function clearPreview() {
  clearTimeout(previewTimeoutId);
  $('preview').innerHTML = '<span style="color:#555;font-size:0.9rem">— предпросмотр очищен —</span>';
  $('downloadBtn').disabled = true;
  $('clearBtn').disabled = true;
  generatedBlob = null;
  lastXmlDoc = null;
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

    $('speedFactor').disabled = prefilled;
    $('speedMinus').disabled = prefilled;
    $('speedPlus').disabled = prefilled;
    $('lowercaseToggleWrap').hidden = !prefilled;

    const hasTextInXml = textLayers.some(l => getTextFromNode(l).length > 0);

    if (prefilled) {
      if (hasTextInXml) {
        $('lyrics').value = '';
        $('lyrics').disabled = true;
        $('lyrics').placeholder = 'В шаблоне уже есть текст. Генерация возьмет его из XML.';
        showStatus(`Режим текста из XML: найдено ${textLayers.length} слоев с текстом. Тайминги строго из XML.`, 'info');
      } else {
        $('lyrics').disabled = false;
        $('lyrics').placeholder = 'Введите текст. Каждая пустая строка создаст новый слой в рамках таймингов из XML.';
        showStatus(`Режим пустых слоев: ${textLayers.length} слоев. Текст берется из поля ввода.`, 'info');
      }
    } else {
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

  if (contentEl) {
    contentEl.textContent = text;
    return;
  }

  const newEl = node.ownerDocument.createElement('content');
  newEl.textContent = text;
  node.appendChild(newEl);
}

function getTextFromNode(node) {
  if (!node) return '';
  const contentEl = node.querySelector('content');
  if (contentEl) return contentEl.textContent.trim();
  return '';
}

// Санитизация имени файла из title
function sanitizeFilename(name) {
  return (name || 'lyrics_animation')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    || 'lyrics_animation';
}

// ------------------------------------------------------------------
// Обработка защищённых слов: /слово/ — не разбивается на слоги
// ------------------------------------------------------------------
function tokenizeProtected(line) {
  const tokens = [];
  const re = /(\/[^\/]+\/)|([^\s\/]+)/g;
  let m;
  while ((m = re.exec(line)) !== null) {
    if (m[1]) {
      tokens.push({ text: m[1].slice(1, -1), protected: true });
    } else if (m[2]) {
      tokens.push({ text: m[2], protected: false });
    }
  }
  return tokens;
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
  clearPreview(); // Сбрасываем предыдущий предпросмотр и блоб

  try {
    const fileInput = $('xmlFile');
    const xmlText = fileInput.files.length ? await fileInput.files[0].text() : DEFAULT_TEMPLATE;

    const projectName = ($('projectName').value || '').trim() || 'Lyrics Animation';
    const syllableMode = $('syllableMode').checked || !!$('twoSyllableMode')?.checked;
    const twoSyllable = !!$('twoSyllableMode')?.checked;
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

    const prefilledMode = textLayers.length >= 2;
    const hasTextInXml = textLayers.some(l => getTextFromNode(l).length > 0);

    const layers = [];
    let currentMs = 0;
    let layerId = nextLayerId(scene);

    // -------- РЕЖИМ А: Слои из шаблона --------
    if (prefilledMode) {
      let blocks = [];

      if (hasTextInXml) {
        blocks = textLayers.map(l => {
          let txt = getTextFromNode(l);
          if (lowercaseTemplate) txt = txt.toLowerCase();
          return txt;
        }).filter(Boolean);
      } else {
        const lyricsText = $('lyrics').value.trim();
        if (!lyricsText) throw new Error('Введите текст песни');
        blocks = lyricsText.replace(/\r/g, '').split(/\n\s*\n+/).map(b => b.trim()).filter(Boolean);
        if (lowercaseTemplate) blocks = blocks.map(b => b.toLowerCase());
      }

      if (!blocks.length) throw new Error('Нет текста для генерации');

      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];

        let st = 0;
        let et = 0;

        const sourceLayer = i < textLayers.length ? textLayers[i] : textLayers[textLayers.length - 1];

        if (i < textLayers.length) {
          st = parseInt(textLayers[i].getAttribute('startTime'), 10) || 0;
          et = parseInt(textLayers[i].getAttribute('endTime'), 10) || (st + 1000);
        } else {
          st = currentMs;
          et = st + 3000;
        }

        const durationMs = Math.max(1, et - st);
        const steps = lineStepsFromBlock(block, syllableMode, twoSyllable);
        const weights = steps.map(s => baseFramesForWord(s.delta));
        const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;

        let cumMs = st;

        for (let j = 0; j < steps.length; j++) {
          const stepSt = Math.round(cumMs);
          cumMs += (weights[j] / totalWeight) * durationMs;
          let stepEt = Math.round(cumMs) - 1;

          if (j === steps.length - 1) {
            stepEt = et;
          }

          layers.push({
            id: layerId++,
            text: steps[j].text,
            startTime: stepSt,
            endTime: stepEt,
            templateNode: sourceLayer
          });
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
      const templateLayer = textLayers[0];

      for (const block of blocks) {
        const steps = lineStepsFromBlock(block, syllableMode, twoSyllable);
        for (let i = 0; i < steps.length; i++) {
          const isLast = i === steps.length - 1;
          const st = Math.round(currentMs);
          let frames = framesForWord(steps[i].delta);
          if (isLast) frames += 12;
          currentMs += frames * frameMs;
          const et = Math.round(currentMs) - 1;

          layers.push({
            id: layerId++,
            text: steps[i].text,
            startTime: st,
            endTime: et,
            templateNode: templateLayer
          });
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
      const node = layer.templateNode.cloneNode(true);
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
    $('clearBtn').disabled = false;

    const statusParts = [];
    if (prefilledMode) {
      statusParts.push(hasTextInXml ? 'Текст из XML' : 'Текст из поля');
    }
    statusParts.push(`${layers.length} слоёв`);
    if (syllableMode) statusParts.push(twoSyllable ? '2 слога' : 'слоги');

    showStatus(statusParts.join(' · '), 'success');
  } catch (err) {
    console.error(err);
    showStatus('Ошибка: ' + err.message, 'error');
  }
}

// ------------------------------------------------------------------
// Логика разбиения блока на шаги
// ------------------------------------------------------------------
function lineStepsFromBlock(block, syllableMode, twoSyllable) {
  const lines = block.split('\n');
  const steps = [];

  let accumulatedWords = [];
  let currentLineWords = [];

  for (let l = 0; l < lines.length; l++) {
    const rawTokens = tokenizeProtected(lines[l].trim());
    if (rawTokens.length === 0) {
      if (l < lines.length - 1 && !accumulatedWords.join('\n').endsWith('\n')) {
        accumulatedWords.push(currentLineWords.join(' '));
        currentLineWords = [];
      }
      continue;
    }

    // Объединяем короткие предлоги (в, к) со следующим словом,
    // но защищённые токены не трогаем.
    const words = [];
    let prefix = '';
    for (let i = 0; i < rawTokens.length; i++) {
      const tok = rawTokens[i];
      if (tok.protected) {
        words.push({ text: prefix + tok.text, protected: true });
        prefix = '';
        continue;
      }
      if (/^(в|к)$/i.test(tok.text) && i + 1 < rawTokens.length) {
        prefix += tok.text + ' ';
        continue;
      }
      const isOnlyPunct = /^[^\wа-яёА-ЯЁ]+$/i.test(tok.text);
      if (isOnlyPunct && words.length > 0 && !prefix) {
        const isDash = ['-', '—', '–'].includes(tok.text);
        words[words.length - 1].text += (isDash ? ' ' : '') + tok.text;
        continue;
      }
      words.push({ text: prefix + tok.text, protected: false });
      prefix = '';
    }
    if (prefix) words.push({ text: prefix.trim(), protected: false });

    for (let w = 0; w < words.length; w++) {
      const wordObj = words[w];
      const word = wordObj.text;

      // Защищённое слово — целиком, без слогоделения
      const parts = wordObj.protected
        ? [word]
        : twoSyllable
          ? syllabifyTwo(word)
          : syllableMode
            ? syllabify(word)
            : [word];

      let wordAccumulated = '';

      for (let p = 0; p < parts.length; p++) {
        wordAccumulated += parts[p];

        if (p === parts.length - 1) {
          currentLineWords.push(wordAccumulated);
        }

        let displayLines = [...accumulatedWords];
        let tempLine = [...currentLineWords];

        if (p < parts.length - 1) {
          tempLine.push(wordAccumulated);
        } else {
          tempLine.pop();
          tempLine.push(wordAccumulated);
        }

        let displayText = displayLines.join('\n');
        if (displayText) displayText += '\n';
        displayText += tempLine.join(' ');

        steps.push({ text: displayText, delta: parts[p] });
      }

      if (w === words.length - 1) {
        accumulatedWords.push(currentLineWords.join(' '));
        currentLineWords = [];
      }
    }
  }

  return steps;
}

// ------------------------------------------------------------------
// Слогоделение (Кириллица + Английский)
// ------------------------------------------------------------------
function syllabify(word) {
  if (!word) return [word];

  // Проверяем, является ли слово латиницей (английским)
  const isLatin = /^[a-zA-Z]+$/.test(word);
  // Для английского берем стандартные гласные + y
  const vowels = isLatin ? 'aeiouyAEIOUY' : 'аеёиоуыэюяАЕЁИОУЫЭЮЯ';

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
      // Для английского (и кириллицы) мягкие знаки не разрываются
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

// Альтернативный режим: слово режется один раз — первый слог, затем весь остаток.
// Например: «пожаловать» → [«по», «жаловать»].
function syllabifyTwo(word) {
  const sylls = syllabify(word);
  if (sylls.length <= 1) return [word];
  return [sylls[0], sylls.slice(1).join('')];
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
  // Останавливаем предыдущий цикл предпросмотра, если он был
  clearTimeout(previewTimeoutId);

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
    // Записываем ID таймера, чтобы можно было его отменить
    previewTimeoutId = setTimeout(tick, Math.min(dur, 600));
  };
  tick();
}

function download() {
  if (!generatedBlob) return;
  const title = lastXmlDoc?.querySelector('scene')?.getAttribute('title') || 'lyrics_animation';
  const base = sanitizeFilename(title);
  triggerDownload(generatedBlob, `${base}_lyrics.xml`);
}

// ------------------------------------------------------------------
// Старт
// ------------------------------------------------------------------
handleTemplateChange();