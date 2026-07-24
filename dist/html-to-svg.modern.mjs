import { uid } from 'uid';
import * as Opentype from 'opentype.js';
import * as Transform from 'transformation-matrix';
import { parse } from 'gradient-parser';

function _extends() {
  _extends = Object.assign ? Object.assign.bind() : function (target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends.apply(this, arguments);
}

async function walk(element, callback, {
  sort = () => 1
} = {}, depth = 0, index = 0) {
  await callback(element, depth, index);
  const children = Array.from(element.children).sort(sort);
  for (let _index = 0; _index < children.length; _index++) {
    await walk(children[_index], callback, {
      sort
    }, depth + 1, _index);
  }
}

var getZIndex = (el => {
  const zindex = window.getComputedStyle(el).getPropertyValue('z-index');
  return zindex === 'auto' ? 0 : parseInt(zindex != null ? zindex : 0);
});

/* global DocumentFragment */

// Return Range.clientRects with their corresponding DocumentFragment
function getClientRects (node, text = node.innerText || node.textContent) {
  const range = document.createRange();
  const rects = [];
  for (let i = 0; i < node.length; i++) {
    var _rects$index;
    range.setStart(node, 0);
    range.setEnd(node, i + 1);
    const clientRects = range.getClientRects();
    const index = clientRects.length - 1;
    rects[index] = (_rects$index = rects[index]) != null ? _rects$index : {
      text: ''
    };
    rects[index].rect = clientRects[index];
    rects[index].text += text.charAt(i);
  }
  return rects.map(rect => {
    rect.fragment = new DocumentFragment();
    rect.fragment.textContent = rect.text;
    return rect;
  });
}

/* global Node */
function getTextFragments (element) {
  if (!element) return;
  if (!element.innerText) return;
  if (!element.childNodes.length) return;
  let fragments = [];
  for (const node of element.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    if (!node.textContent.length) continue;

    // Text interface does not provide a .innerText method, which would be
    // more appropriate than textContent as it skips non-rendered whitespaces
    // Splitting white-space leading Text trick the browser to recompute
    // the layout itself, dealing with implicit space between adjacent nodes
    if (/^\s/.test(node.textContent)) node.splitText(1);
    fragments = fragments.concat(getClientRects(node));
  }
  return fragments;
}

const DECORATION_LINES = new Set(['underline', 'overline', 'line-through']);
function getTextDecoration (style) {
  if (style.getPropertyValue('display') === 'contents') return;
  const lines = style.getPropertyValue('text-decoration-line').split(/\s+/).filter(line => DECORATION_LINES.has(line));
  if (!lines.length) return;
  return {
    lines,
    color: style.getPropertyValue('text-decoration-color'),
    style: style.getPropertyValue('text-decoration-style'),
    thickness: style.getPropertyValue('text-decoration-thickness'),
    underlineOffset: style.getPropertyValue('text-underline-offset')
  };
}

/* global document, window */

const ATOMIC_DISPLAYS = new Set(['inline-block', 'inline-flex', 'inline-grid', 'inline-table', 'inline flow-root']);
const REPLACED_ELEMENTS = new Set(['CANVAS', 'IFRAME', 'IMG', 'SVG', 'VIDEO']);
const toRect = rect => ({
  x: rect.x,
  y: rect.y,
  width: rect.width,
  height: rect.height,
  right: rect.x + rect.width,
  bottom: rect.y + rect.height
});
const overlapsVertically = (a, b) => Math.min(a.bottom, b.bottom) > Math.max(a.y, b.y);
function mergeRects(rects, expectedHeight) {
  const lines = [];
  for (const rect of rects) {
    let line = lines.find(candidate => candidate.some(other => overlapsVertically(rect, other)));
    if (!line) {
      line = [];
      lines.push(line);
    }
    line.push(rect);
  }
  const merged = [];
  for (const line of lines) {
    const sorted = line.sort((a, b) => a.x - b.x);
    let run = [];
    let right = -Infinity;
    const flush = () => {
      if (!run.length) return;
      const anchor = run.reduce((best, rect) => Math.abs(rect.height - expectedHeight) < Math.abs(best.height - expectedHeight) ? rect : best);
      merged.push({
        x: run[0].x,
        y: anchor.y,
        width: right - run[0].x,
        height: anchor.height,
        right,
        bottom: anchor.bottom
      });
      run = [];
      right = -Infinity;
    };
    for (const rect of sorted) {
      if (run.length && rect.x > right + 1) flush();
      run.push(rect);
      right = Math.max(right, rect.right);
    }
    flush();
  }
  return merged;
}
function isAtomic(element, style) {
  const display = style.getPropertyValue('display');
  const position = style.getPropertyValue('position');
  const float = style.getPropertyValue('float');
  return ATOMIC_DISPLAYS.has(display) || REPLACED_ELEMENTS.has(element.tagName) || position === 'absolute' || position === 'fixed' || float && float !== 'none';
}
function getBlockers(element) {
  if (!element.querySelectorAll) return [];
  const blockers = [];
  for (const child of element.querySelectorAll('*')) {
    const style = window.getComputedStyle(child);
    if (!isAtomic(child, style)) continue;
    blockers.push(...Array.from(child.getClientRects(), toRect));
  }
  return blockers;
}
function subtractBlockers(rects, blockers) {
  let result = rects;
  for (const blocker of blockers) {
    const next = [];
    for (const rect of result) {
      if (!overlapsVertically(rect, blocker)) {
        next.push(rect);
        continue;
      }
      const start = Math.max(rect.x, blocker.x);
      const end = Math.min(rect.right, blocker.right);
      if (start >= end) {
        next.push(rect);
        continue;
      }
      if (start > rect.x) {
        next.push(_extends({}, rect, {
          width: start - rect.x,
          right: start
        }));
      }
      if (end < rect.right) {
        next.push(_extends({}, rect, {
          x: end,
          width: rect.right - end
        }));
      }
    }
    result = next;
  }
  return result;
}
function getTextDecorationRects (element, style, font, fontSize) {
  const {
    unitsPerEm,
    tables
  } = font;
  const expectedHeight = (tables.hhea.ascender - tables.hhea.descender) / unitsPerEm * fontSize;
  const display = style.getPropertyValue('display');
  let rects;
  if (display === 'inline') {
    rects = Array.from(element.getClientRects(), toRect);
  } else {
    const range = document.createRange();
    range.selectNodeContents(element);
    rects = mergeRects(Array.from(range.getClientRects(), toRect).filter(rect => rect.width && rect.height), expectedHeight);
  }
  return subtractBlockers(rects, getBlockers(element));
}

function $ (name, props = {}, parent, children = []) {
  const NS = 'http://www.w3.org/2000/svg';
  const element = document.createElementNS(NS, name);
  if (name === 'svg') element.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns', NS);
  for (const key in props) {
    if (props[key] === null || props[key] === undefined) continue;
    element.setAttribute(key, props[key]);
  }
  if (parent) parent.appendChild(element);
  for (const child of children != null ? children : []) element.appendChild(child);
  return element;
}

const round = value => Math.round(value * 1000) / 1000;
function cssLength(value, fontSize, fallback) {
  if (!value || value === 'auto' || value === 'from-font') return fallback;
  const number = parseFloat(value);
  if (isNaN(number)) return fallback;
  if (value.endsWith('%')) return fontSize * number / 100;
  return number;
}
function strokeProps$1(style, thickness) {
  switch (style) {
    case 'dotted':
      return {
        'stroke-dasharray': `0 ${round(thickness * 2)}`,
        'stroke-linecap': 'round'
      };
    case 'dashed':
      return {
        'stroke-dasharray': `${round(thickness * 3)} ${round(thickness * 2)}`
      };
    default:
      return {};
  }
}
function renderWave(g, {
  x,
  y,
  width,
  thickness,
  color,
  fontSize
}) {
  const amplitude = Math.max(thickness, fontSize / 16);
  const halfWave = amplitude * 2;
  let cursor = x;
  let direction = -1;
  let path = `M ${round(x)} ${round(y)}`;
  while (cursor < x + width) {
    const end = Math.min(cursor + halfWave, x + width);
    path += ` Q ${round((cursor + end) / 2)} ${round(y + direction * amplitude)} ${round(end)} ${round(y)}`;
    cursor = end;
    direction *= -1;
  }
  $('path', {
    d: path,
    fill: 'none',
    stroke: color,
    'stroke-width': thickness,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round'
  }, g);
}
function renderLine(g, {
  x,
  y,
  width,
  thickness,
  color,
  style,
  fontSize,
  line
}) {
  if (style === 'wavy') {
    renderWave(g, {
      x,
      y,
      width,
      thickness,
      color,
      fontSize
    });
    return;
  }
  const positions = style === 'double' ? line === 'underline' ? [y, y + thickness * 2] : line === 'overline' ? [y, y - thickness * 2] : [y - thickness, y + thickness] : [y];
  for (const position of positions) {
    $('line', _extends({
      x1: x,
      x2: x + width,
      y1: position,
      y2: position,
      stroke: color,
      'stroke-width': thickness
    }, strokeProps$1(style, thickness)), g);
  }
}
function renderTextDecoration ({
  x,
  width,
  baseline,
  fontSize,
  font,
  color,
  decorations
}) {
  var _tables$post, _tables$os, _tables$hhea$ascender, _tables$hhea, _post$underlineThickn, _post$underlinePositi, _os2$yStrikeoutPositi;
  if (!width || !(decorations != null && decorations.length)) return;
  const {
    unitsPerEm,
    tables
  } = font;
  const post = (_tables$post = tables.post) != null ? _tables$post : {};
  const os2 = (_tables$os = tables.os2) != null ? _tables$os : {};
  const ascender = (_tables$hhea$ascender = (_tables$hhea = tables.hhea) == null ? void 0 : _tables$hhea.ascender) != null ? _tables$hhea$ascender : font.ascender;
  const fontThickness = Math.max(0.5, Math.abs((_post$underlineThickn = post.underlineThickness) != null ? _post$underlineThickn : unitsPerEm / 16) / unitsPerEm * fontSize);
  const underline = baseline - ((_post$underlinePositi = post.underlinePosition) != null ? _post$underlinePositi : -unitsPerEm / 10) / unitsPerEm * fontSize;
  const overline = baseline - ascender / unitsPerEm * fontSize + fontThickness / 2;
  const strikeThrough = baseline - ((_os2$yStrikeoutPositi = os2.yStrikeoutPosition) != null ? _os2$yStrikeoutPositi : unitsPerEm * 0.3) / unitsPerEm * fontSize;
  const g = $('g', {
    class: 'text-decoration'
  });
  for (const decoration of decorations) {
    const thickness = Math.max(0.5, cssLength(decoration.thickness, fontSize, fontThickness));
    const decorationColor = !decoration.color || decoration.color === 'currentcolor' ? color : decoration.color;
    const decorationStyle = decoration.style || 'solid';
    const underlineOffset = cssLength(decoration.underlineOffset, fontSize, 0);
    for (const line of decoration.lines) {
      const y = line === 'underline' ? underline + underlineOffset : line === 'overline' ? overline : line === 'line-through' ? strikeThrough : null;
      if (y === null) continue;
      renderLine(g, {
        x,
        y,
        width,
        thickness,
        color: decorationColor,
        style: decorationStyle,
        fontSize,
        line
      });
    }
  }
  return g.children.length ? g : undefined;
}

function getFontBaseline (font, fontSize, y) {
  const {
    unitsPerEm
  } = font;
  const {
    ascender,
    descender
  } = font.tables.hhea;
  const lineBox = (ascender - descender) / unitsPerEm;
  const leading = fontSize * lineBox - Math.abs(descender / unitsPerEm) * fontSize;
  return y + leading;
}

const matchFont = style => ({
  family,
  style: fontStyle = 'normal',
  weight: _weight = '400'
} = {}) => {
  var _style$getPropertyVal, _style$getPropertyVal2, _style$getPropertyVal3;
  return family === ((_style$getPropertyVal = style.getPropertyValue('font-family')) != null ? _style$getPropertyVal : '').replace(/['"]/g, '') && fontStyle === ((_style$getPropertyVal2 = style.getPropertyValue('font-style')) != null ? _style$getPropertyVal2 : 'normal') && _weight === ((_style$getPropertyVal3 = style.getPropertyValue('font-weight')) != null ? _style$getPropertyVal3 : '400');
};
var findFont = ((fonts, style) => fonts.find(matchFont(style)));

var _Opentype$parse, _Opentype$default;
const parseOpentypeFont = (_Opentype$parse = Opentype.parse) != null ? _Opentype$parse : (_Opentype$default = Opentype.default) == null ? void 0 : _Opentype$default.parse;

const COLLECTION_SIGNATURE = 'ttcf';
const COLLECTION_FACE_LIMIT = 4096;
const FONT_SIZE_LIMIT = 128 * 1024 * 1024;
const SFNT_HEADER_SIZE = 12;
const TABLE_COUNT_LIMIT = 256;
const TABLE_RECORD_SIZE = 16;
const align4 = value => Math.ceil(value / 4) * 4;
function assertRange(start, length, total, description) {
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(length) || start < 0 || length < 0 || start + length > total) throw new Error(`Invalid ${description}`);
}
function tag(view, offset) {
  assertRange(offset, 4, view.byteLength, 'font signature');
  return String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));
}
function fontName(font, name) {
  var _direct$en;
  const names = font.names;
  const direct = names == null ? void 0 : names[name];
  if (direct) return (_direct$en = direct.en) != null ? _direct$en : Object.values(direct)[0];
  for (const platform of Object.values(names != null ? names : {})) {
    var _values$en;
    const values = platform == null ? void 0 : platform[name];
    if (values) return (_values$en = values.en) != null ? _values$en : Object.values(values)[0];
  }
}
function fontStyle(fontData, font) {
  var _fontData$style$toLow, _fontData$style, _font$tables$os2$fsSe, _font$tables$os, _font$tables$head$mac, _font$tables$head;
  const name = (_fontData$style$toLow = (_fontData$style = fontData.style) == null ? void 0 : _fontData$style.toLowerCase()) != null ? _fontData$style$toLow : '';
  if (name.includes('italic')) return 'italic';
  if (name.includes('oblique')) return 'oblique';
  const fsSelection = (_font$tables$os2$fsSe = (_font$tables$os = font.tables.os2) == null ? void 0 : _font$tables$os.fsSelection) != null ? _font$tables$os2$fsSe : 0;
  const macStyle = (_font$tables$head$mac = (_font$tables$head = font.tables.head) == null ? void 0 : _font$tables$head.macStyle) != null ? _font$tables$head$mac : 0;
  if (fsSelection & 512) return 'oblique';
  return fsSelection & 1 || macStyle & 2 ? 'italic' : 'normal';
}
function fontWeight(fontData, font) {
  var _font$tables$os2, _fontData$style2, _font$tables$head2;
  const tableWeight = (_font$tables$os2 = font.tables.os2) == null ? void 0 : _font$tables$os2.usWeightClass;
  if (tableWeight) return String(tableWeight);
  const name = ((_fontData$style2 = fontData.style) != null ? _fontData$style2 : '').toLowerCase().replace(/[\s_-]/g, '');
  const namedWeights = [['extralight', '200'], ['ultralight', '200'], ['semibold', '600'], ['demibold', '600'], ['extrabold', '800'], ['ultrabold', '800'], ['thin', '100'], ['light', '300'], ['medium', '500'], ['black', '900'], ['heavy', '900'], ['bold', '700']];
  const named = namedWeights.find(([weight]) => name.includes(weight));
  if (named) return named[1];
  return ((_font$tables$head2 = font.tables.head) == null ? void 0 : _font$tables$head2.macStyle) & 1 ? '700' : '400';
}
function descriptor(fontData, font) {
  var _ref, _fontData$family, _fontData$fullName, _fontData$postscriptN;
  return {
    family: (_ref = (_fontData$family = fontData.family) != null ? _fontData$family : fontName(font, 'preferredFamily')) != null ? _ref : fontName(font, 'fontFamily'),
    fullName: (_fontData$fullName = fontData.fullName) != null ? _fontData$fullName : fontName(font, 'fullName'),
    postscriptName: (_fontData$postscriptN = fontData.postscriptName) != null ? _fontData$postscriptN : fontName(font, 'postScriptName'),
    style: fontStyle(fontData, font),
    weight: fontWeight(fontData, font),
    local: true,
    opentype: font
  };
}
function extractCollectionFace(buffer, faceOffset) {
  const view = new DataView(buffer);
  assertRange(faceOffset, SFNT_HEADER_SIZE, buffer.byteLength, 'font collection face');
  const tableCount = view.getUint16(faceOffset + 4);
  if (!tableCount || tableCount > TABLE_COUNT_LIMIT) {
    throw new Error('Invalid font table count');
  }
  const directoryLength = SFNT_HEADER_SIZE + tableCount * TABLE_RECORD_SIZE;
  assertRange(faceOffset, directoryLength, buffer.byteLength, 'font table directory');
  const tables = [];
  let outputLength = align4(directoryLength);
  for (let index = 0; index < tableCount; index++) {
    const recordOffset = faceOffset + SFNT_HEADER_SIZE + index * TABLE_RECORD_SIZE;
    const tableOffset = view.getUint32(recordOffset + 8);
    const tableLength = view.getUint32(recordOffset + 12);
    assertRange(tableOffset, tableLength, buffer.byteLength, 'font table');
    outputLength += align4(tableLength);
    if (outputLength > FONT_SIZE_LIMIT) {
      throw new Error('Font collection face is too large');
    }
    tables.push({
      recordOffset,
      tableOffset,
      tableLength
    });
  }

  // OpenType.js does not read collections. Rebuild this face as a temporary
  // standalone SFNT, retaining table bytes and rewriting their file offsets.
  const output = new ArrayBuffer(outputLength);
  const outputBytes = new Uint8Array(output);
  const outputView = new DataView(output);
  outputBytes.set(new Uint8Array(buffer, faceOffset, SFNT_HEADER_SIZE), 0);
  let outputTableOffset = align4(directoryLength);
  for (let index = 0; index < tables.length; index++) {
    const {
      recordOffset,
      tableOffset,
      tableLength
    } = tables[index];
    const outputRecordOffset = SFNT_HEADER_SIZE + index * TABLE_RECORD_SIZE;
    outputBytes.set(new Uint8Array(buffer, recordOffset, 8), outputRecordOffset);
    outputView.setUint32(outputRecordOffset + 8, outputTableOffset);
    outputView.setUint32(outputRecordOffset + 12, tableLength);
    outputBytes.set(new Uint8Array(buffer, tableOffset, tableLength), outputTableOffset);
    outputTableOffset += align4(tableLength);
  }
  return output;
}
function parseCollection(buffer, postscriptName) {
  const view = new DataView(buffer);
  assertRange(0, SFNT_HEADER_SIZE, buffer.byteLength, 'font collection header');
  const faceCount = view.getUint32(8);
  if (!faceCount || faceCount > COLLECTION_FACE_LIMIT) {
    throw new Error('Invalid font collection face count');
  }
  assertRange(SFNT_HEADER_SIZE, faceCount * 4, buffer.byteLength, 'font collection offsets');
  let firstFont;
  let parseError;
  for (let index = 0; index < faceCount; index++) {
    const faceOffset = view.getUint32(SFNT_HEADER_SIZE + index * 4);
    try {
      var _firstFont;
      const font = parseOpentypeFont(extractCollectionFace(buffer, faceOffset));
      (_firstFont = firstFont) != null ? _firstFont : firstFont = font;
      if (!postscriptName || fontName(font, 'postScriptName') === postscriptName) return font;
    } catch (error) {
      parseError = error;
    }
  }
  if (!postscriptName && firstFont) return firstFont;
  throw new Error(`Font collection does not contain '${postscriptName}'`, {
    cause: parseError
  });
}
function parseFont(buffer, postscriptName) {
  const view = new DataView(buffer);
  return tag(view, 0) === COLLECTION_SIGNATURE ? parseCollection(buffer, postscriptName) : parseOpentypeFont(buffer);
}
async function loadLocalFonts (fontData) {
  const loaded = [];
  for (const data of Array.from(fontData != null ? fontData : [])) {
    var _ref2, _data$postscriptName;
    const name = (_ref2 = (_data$postscriptName = data == null ? void 0 : data.postscriptName) != null ? _data$postscriptName : data == null ? void 0 : data.fullName) != null ? _ref2 : 'unknown';
    if (!data || typeof data.blob !== 'function') {
      throw new TypeError(`Invalid local font data '${name}'`);
    }
    try {
      const blob = await data.blob();
      const font = parseFont(await blob.arrayBuffer(), data.postscriptName);
      loaded.push(descriptor(data, font));
    } catch (error) {
      throw new Error(`Failed to parse local font '${name}'`, {
        cause: error
      });
    }
  }
  return loaded;
}

const MATRIX_EPSILON = 1e-10;
const isZero = value => Math.abs(value) < MATRIX_EPSILON;
const isOne = value => Math.abs(value - 1) < MATRIX_EPSILON;
function as2DMatrix(value) {
  if (!value.startsWith('matrix3d(')) return value;
  const values = value.slice('matrix3d('.length, -1).split(',').map(Number);
  if (values.length !== 16 || values.some(number => !Number.isFinite(number))) throw new Error(`Invalid CSS transform: ${value}`);
  const compatible = isZero(values[2]) && isZero(values[3]) && isZero(values[6]) && isZero(values[7]) && isZero(values[8]) && isZero(values[9]) && isOne(values[10]) && isZero(values[11]) && isZero(values[14]) && isOne(values[15]);
  if (!compatible) {
    throw new Error(`Unsupported 3D CSS transform: ${value}`);
  }
  return `matrix(${[values[0], values[1], values[4], values[5], values[12], values[13]].join(',')})`;
}
function parseTransform (value) {
  if (!value || value === 'none' || value === '') return null;
  const matrix = Transform.fromString(as2DMatrix(value));
  const {
    translate,
    scale,
    rotation
  } = Transform.decomposeTSR(matrix);
  return {
    raw: value,
    matrix,
    translate,
    scale,
    rotation,
    toSVGTransform: ({
      x: _x = 0,
      y: _y = 0,
      origin: _origin = [0, 0]
    } = {}) => {
      const cx = _x + _origin[0];
      const cy = _y + _origin[1];
      return Transform.toString(Transform.compose(Transform.translate(cx, cy), matrix, Transform.translate(-cx, -cy)));
    }
  };
}

var lastOf = (arr => arr[arr.length - 1]);

var canvas = (({
  debug,
  fonts
}) => async (element, {
  x,
  y,
  width,
  height,
  style
}) => $('image', {
  x,
  y,
  width,
  height,
  href: element.toDataURL('image/png')
}));

var ImageRenderer = (({
  debug,
  fonts
}) => async (element, {
  x,
  y,
  width,
  height,
  style
}) => {
  if (!width || !height) return;
  if (!element.src) return;
  return $('image', {
    x,
    y,
    width,
    height,
    href: element.src
  });
});

const kebabToCamel = s => s.replace(/-./g, x => x[1].toUpperCase());
function isTransparent$1(color) {
  if (!color || color === 'none' || color === 'transparent') return true;
  if (color.startsWith('rgba')) {
    const rgba = color.match(/[\d.]+/g);
    if (rgba[3] === '0') return true;
  }
  return false;
}
function parseBorders(s) {
  let borders = null;
  for (const dir of ['top', 'right', 'bottom', 'left']) {
    var _borders;
    const color = s.getPropertyValue(`border-${dir}-color`);
    const width = parseInt(s.getPropertyValue(`border-${dir}-width`));
    const style = s.getPropertyValue(`border-${dir}-style`);

    // Skip invisible
    if (isTransparent$1(color)) continue;
    if (!width || isNaN(width)) continue;
    if (style === 'none' || style === 'hidden') continue;
    (_borders = borders) != null ? _borders : borders = {};
    borders[dir] = {
      color,
      width,
      style
    };
  }
  return borders;
}
async function getImageSize(url) {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve({
      width: image.width,
      height: image.height
    });
    image.src = url;
  });
}
var DivRenderer = (({
  debug,
  fonts
}) => async (element, {
  x,
  y,
  width,
  height,
  style,
  defs
}) => {
  var _style$getPropertyVal, _style$getPropertyVal2, _parseInt;
  if (!width || !height) return;
  const backgroundColor = style.getPropertyValue('background-color');
  const backgroundImage = (_style$getPropertyVal = style.getPropertyValue('background-image')) != null ? _style$getPropertyVal : 'none';
  const boxShadow = (_style$getPropertyVal2 = style.getPropertyValue('box-shadow')) != null ? _style$getPropertyVal2 : 'none';
  const borderRadius = (_parseInt = parseInt(style.getPropertyValue('border-radius'))) != null ? _parseInt : null;
  const borders = parseBorders(style);

  // Skip visually empty blocks
  if (isTransparent$1(backgroundColor) && isTransparent$1(backgroundImage) && !borders) return;

  // Render initial rect
  const g = $('g');
  const rect = $('rect', {
    x,
    y,
    width,
    height,
    fill: backgroundColor,
    rx: borderRadius
  }, g);

  // Render background-image
  if (!isTransparent$1(backgroundImage)) {
    var _backgroundImage$matc;
    const url = ((_backgroundImage$matc = backgroundImage.match(/url\("?(.*?)"?\)/)) != null ? _backgroundImage$matc : [])[1];

    // Render background-image
    if (url) {
      style.getPropertyValue('background-size');
      const renderImage = ImageRenderer({
        debug,
        fonts
      });
      // TODO handle background-size
      // TODO handle background-repeat
      const size = await getImageSize(url);
      const image = await renderImage({
        src: url
      }, {
        x,
        y,
        width: Math.max(width, size.width),
        height: Math.max(height, size.height)
      });
      const clipPath = $('clipPath', {
        id: 'clip_' + uid()
      }, defs, [$('rect', {
        x,
        y,
        width,
        height
      })]);
      image.setAttribute('clip-path', `url(#${clipPath.id})`);
      g.appendChild(image);
    } else {
      var _parseGradient$, _parseGradient;
      // TODO handle multiple gradients
      const {
        colorStops,
        orientation,
        type
      } = (_parseGradient$ = (_parseGradient = parse(backgroundImage)) == null ? void 0 : _parseGradient[0]) != null ? _parseGradient$ : {};

      // TODO handle repeating gradients type, SEE https://github.com/rafaelcaricio/gradient-parser?tab=readme-ov-file#ast
      const gradient = $(kebabToCamel(type), {
        id: 'gradient_' + uid(),
        gradientUnits: 'objectBoundingBox',
        // Allow specifying rotation center in %
        gradientTransform: orientation ? (() => {
          switch (orientation.type) {
            case 'angular':
              return `rotate(${270 + parseFloat(orientation.value)}, 0.5, 0.5)`;
            case 'directional':
              {
                switch (orientation.value) {
                  case 'top':
                    return 'rotate(270, 0.5, 0.5)';
                  case 'right':
                    return null;
                  case 'bottom':
                    return 'rotate(90, 0.5, 0.5)';
                  case 'left':
                    return 'rotate(180, 0.5, 0.5)';
                }
              }
          }
        })() : 'rotate(90, 0.5, 0.5)'
      }, defs);

      // Add color stops
      for (let index = 0; index < colorStops.length; index++) {
        const colorStop = colorStops[index];
        const stop = $('stop', {
          offset: colorStop.length
          // TODO handle colorStop.length.type other than '%'
          ? +colorStop.length.value / 100 : index / (colorStops.length - 1),
          'stop-color': `${colorStop.type}(${colorStop.value})`
        });
        gradient.appendChild(stop);
      }
      rect.setAttribute('fill', `url(#${gradient.id})`);
    }
  }

  // Render box shadow
  if (boxShadow !== 'none') {
    const filter = $('filter', {
      id: 'filter_' + uid()
    }, defs);
    // This assumes browser consistency of the CSSStyleDeclaration.getPropertyValue returned string
    const REGEX_SHADOW_DECLARATION = /rgba?\(([\d.]{1,3}(,\s)?){3,4}\)\s(-?(\d+)px\s?){4}/g;
    const REGEX_SHADOW_DECLARATION_PARSER = /(rgba?\((?:[\d.]{1,3}(?:,\s)?){3,4}\))\s(-?[\d.]+)px\s(-?[\d.]+)px\s(-?[\d.]+)px\s(-?[\d.]+)px/;
    for (const shadowString of (_boxShadow$match = boxShadow.match(REGEX_SHADOW_DECLARATION)) != null ? _boxShadow$match : []) {
      var _boxShadow$match;
      let [, color, offx, offy, blur, spread] = shadowString.match(REGEX_SHADOW_DECLARATION_PARSER);
      offx = parseInt(offx);
      offy = parseInt(offy);
      spread = parseInt(spread);
      filter.appendChild($('feGaussianBlur', {
        stdDeviation: blur / 2
      }));
      const shadow = $('rect', {
        x: x + offx - spread,
        y: y + offy - spread,
        width: width + spread * 2,
        height: height + spread * 2,
        fill: color,
        rx: borderRadius,
        filter: `url(#${filter.id})`
      });
      g.prepend(shadow);
    }
  }

  // Render border
  if (!borderRadius) {
    for (const [dir, border] of Object.entries(borders != null ? borders : {})) {
      const geom = {};
      switch (dir) {
        case 'top':
          geom.x1 = x;
          geom.x2 = x + width;
          geom.y1 = geom.y2 = y + parseInt(border.width) / 2;
          break;
        case 'right':
          geom.x1 = geom.x2 = x + width - parseInt(border.width) / 2;
          geom.y1 = y;
          geom.y2 = y + height;
          break;
        case 'bottom':
          geom.x1 = x;
          geom.x2 = x + width;
          geom.y1 = geom.y2 = y + height - parseInt(border.width) / 2;
          break;
        case 'left':
          geom.x1 = geom.x2 = x + parseInt(border.width) / 2;
          geom.y1 = y;
          geom.y2 = y + height;
          break;
      }
      $('line', _extends({}, geom, {
        stroke: border.color,
        'stroke-width': border.width
      }, (() => {
        switch (border.style) {
          case 'dotted':
            return {
              'stroke-dasharray': [0, border.width * 2].join(' '),
              'stroke-dashoffset': 1,
              'stroke-linejoin': 'round',
              'stroke-linecap': 'round'
            };
          case 'dashed':
            return {
              // https://developer.mozilla.org/en-US/docs/Web/CSS/border-style#dashed
              'stroke-dasharray': [border.width * 2, 4].join(' ')
            };
          default:
            return {};
        }
      })()), g);
    }
  } else if (borders != null && borders.top) {
    // Handle border-radius by drawing the whole border as a standard stroke
    // TODO handle border-radius for specific border-dir.
    // For now, we use borders.top as a placeholder for all borders
    rect.setAttribute('stroke', borders.top.color);
    rect.setAttribute('stroke-width', borders.top.width);

    // Draw border from center
    rect.setAttribute('rx', borderRadius - borders.top.width / 2);
    rect.setAttribute('x', x + borders.top.width / 2);
    rect.setAttribute('y', y + borders.top.width / 2);
    rect.setAttribute('width', width - borders.top.width);
    rect.setAttribute('height', height - borders.top.width);
  }
  return g;
});

function isTransparent(color) {
  var _color$match;
  if (!color || color === 'none' || color === 'transparent') return true;
  if (color.startsWith('rgba')) return ((_color$match = color.match(/[\d.]+/g)) == null ? void 0 : _color$match[3]) === '0';
  return false;
}
function readBorder(style, side) {
  const color = style.getPropertyValue(`border-${side}-color`);
  const width = parseFloat(style.getPropertyValue(`border-${side}-width`));
  const lineStyle = style.getPropertyValue(`border-${side}-style`);
  if (!width || isNaN(width)) return;
  if (isTransparent(color)) return;
  if (lineStyle === 'none' || lineStyle === 'hidden') return;
  return {
    color,
    width,
    style: lineStyle
  };
}
function shade(color, amount) {
  const values = color.match(/[\d.]+/g);
  if (!values || values.length < 3) return color;
  const channels = values.slice(0, 3).map(value => {
    const channel = parseFloat(value);
    const target = amount < 0 ? 0 : 255;
    return Math.round(channel + (target - channel) * Math.abs(amount));
  });
  return values.length > 3 ? `rgba(${channels.join(', ')}, ${values[3]})` : `rgb(${channels.join(', ')})`;
}
function strokeProps({
  style,
  width
}) {
  switch (style) {
    case 'dotted':
      return {
        'stroke-dasharray': `0 ${width * 2}`,
        'stroke-linecap': 'round'
      };
    case 'dashed':
      return {
        'stroke-dasharray': `${width * 3} ${width * 2}`
      };
    default:
      return {};
  }
}
function renderBorder(g, side, border, {
  x,
  y,
  width,
  height
}) {
  const horizontal = side === 'top' || side === 'bottom';
  const startSide = side === 'top' || side === 'left';
  const direction = startSide ? 1 : -1;
  const edge = horizontal ? side === 'top' ? y : y + height : side === 'left' ? x : x + width;
  const dark = shade(border.color, -0.25);
  const light = shade(border.color, 0.25);
  const addLine = (position, strokeWidth, stroke = border.color) => $('line', _extends({
    x1: horizontal ? x : position,
    x2: horizontal ? x + width : position,
    y1: horizontal ? position : y,
    y2: horizontal ? position : y + height,
    stroke,
    'stroke-width': strokeWidth
  }, strokeProps({
    style: border.style,
    width: strokeWidth
  })), g);
  if (border.style === 'double' && border.width >= 3) {
    const strokeWidth = border.width / 3;
    addLine(edge + direction * strokeWidth / 2, strokeWidth);
    addLine(edge + direction * (border.width - strokeWidth / 2), strokeWidth);
    return;
  }
  if (border.style === 'groove' || border.style === 'ridge') {
    const strokeWidth = border.width / 2;
    const groove = border.style === 'groove';
    const outer = groove === startSide ? dark : light;
    const inner = groove === startSide ? light : dark;
    addLine(edge + direction * strokeWidth / 2, strokeWidth, outer);
    addLine(edge + direction * (border.width - strokeWidth / 2), strokeWidth, inner);
    return;
  }
  const color = border.style === 'inset' ? startSide ? dark : light : border.style === 'outset' ? startSide ? light : dark : border.color;
  addLine(edge + direction * border.width / 2, border.width, color);
}
var hr = (options => {
  const renderDiv = DivRenderer(options);
  return async (element, props) => {
    const {
      x,
      y,
      width,
      height,
      style
    } = props;
    if (!width || !height) return;
    const backgroundImage = style.getPropertyValue('background-image');
    const boxShadow = style.getPropertyValue('box-shadow');
    const borderRadius = parseFloat(style.getPropertyValue('border-radius'));

    // Preserve the generic renderer's richer box effects when an <hr> uses them.
    if (backgroundImage && backgroundImage !== 'none' || boxShadow && boxShadow !== 'none' || borderRadius > 0) return renderDiv(element, props);
    const backgroundColor = style.getPropertyValue('background-color');
    const borders = Object.fromEntries(['top', 'right', 'bottom', 'left'].map(side => [side, readBorder(style, side)]).filter(([, border]) => border));
    const g = $('g', {
      class: 'hr'
    });
    if (!isTransparent(backgroundColor)) {
      $('rect', {
        x,
        y,
        width,
        height,
        fill: backgroundColor
      }, g);
    }
    for (const [side, border] of Object.entries(borders)) {
      renderBorder(g, side, border, {
        x,
        y,
        width,
        height
      });
    }
    return g.children.length ? g : undefined;
  };
});

const SpanRenderer = ({
  debug,
  fonts
}) => async (element, {
  x,
  y,
  width,
  height,
  style,
  viewBox
}, options) => {
  const g = $('g', null);

  // Render every child node as a span
  const renderSpan = SpanRenderer({
    debug,
    fonts
  });
  for (const node of element.childNodes) {
    g.appendChild(await renderSpan(node, {
      x,
      y,
      width,
      height,
      style,
      viewBox
    }, options));
  }

  // Render every text fragment using the div renderer (background etc)
  const renderDiv = DivRenderer({
    debug,
    fonts
  });
  for (const {
    rect
  } of (_getTextFragments = getTextFragments(element)) != null ? _getTextFragments : []) {
    var _getTextFragments;
    const rendered = await renderDiv(element, {
      x: rect.x - viewBox.x,
      y: rect.y - viewBox.y,
      width: rect.width,
      height: rect.height,
      style,
      viewBox
    }, options);
    if (rendered) g.appendChild(rendered);
  }
  return g;
};

/* global FileReader, XMLSerializer, btoa, XMLHttpRequest */
var svg = (({
  cache
}) => async (element, {
  x,
  y,
  width,
  height,
  style
}, {
  rasterizeNestedSVG: _rasterizeNestedSVG = true
} = {}) => {
  // Convert all image to dataURL to maximizime compatibility
  for (const image of element.querySelectorAll('image[href]')) {
    const src = image.getAttribute('href');
    if (!cache.has(src)) {
      // Fetch blob from image src
      const blob = await new Promise(resolve => {
        const request = new XMLHttpRequest();
        request.open('GET', src, true);
        request.responseType = 'blob';
        request.onload = () => resolve(request.response);
        request.send();
      });

      // Convert blob to dataURL using the FileReader API
      const dataURL = await new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.readAsDataURL(blob);
      });

      // Cache dataURL
      cache.set(src, dataURL);
    }
    image.setAttribute('href', cache.get(src));
  }
  return _rasterizeNestedSVG ? $('image', {
    x,
    y,
    width,
    height,
    href: 'data:image/svg+xml;base64,' + btoa(new XMLSerializer().serializeToString(element))
  }) : (() => {
    const svg = $('svg', {
      x,
      y,
      width,
      height,
      viewbox: `0 0 ${width} ${height}`
    });
    svg.innerHTML = element.innerHTML;
    return svg;
  })();
});

var text = (({
  debug,
  fonts
}) => async (string, {
  x,
  y,
  width,
  height,
  style
}, {
  splitText: _splitText = false
}) => {
  if (!string) return;
  const g = $('g', {
    class: 'text-fragment'
  });

  // Find font
  const font = findFont(fonts, style);
  if (!font) throw new Error(`Cannot find font '${style.getPropertyValue('font-family')} ${style.getPropertyValue('font-style')} ${style.getPropertyValue('font-weight')}'`);

  // Extract CSS props
  const letterSpacing = style.getPropertyValue('letter-spacing');
  const fontSize = parseFloat(style.getPropertyValue('font-size'));

  // Compute metrics
  const baseline = getFontBaseline(font.opentype, fontSize, y);
  const leading = baseline - y;

  // Render various metrics for debug
  line('start', 0, {
    orientation: 'vertical',
    stroke: 'red'
  });
  line('end', width, {
    orientation: 'vertical',
    stroke: 'red'
  });
  line('leading', leading, {
    stroke: '#4b96ff'
  });
  if (letterSpacing !== 'normal' || _splitText) {
    const ls = letterSpacing === 'normal' ? 0 : parseFloat(letterSpacing);

    // Render letter by letter in case of non-default letter-spacing or explicit split
    for (const c of string) {
      if (!c.match(/\s/)) {
        // Do not render spaces
        $('path', {
          d: font.opentype.getPath(c, x, baseline, fontSize).toPathData(3),
          fill: style.getPropertyValue('color')
        }, g);
      }
      x += font.opentype.getAdvanceWidth(c, fontSize) + ls;
    }
  } else {
    // Render string
    $('path', {
      d: font.opentype.getPath(string, x, baseline, fontSize, {
        features: {
          // TODO extract from CSS props
          liga: true,
          rlig: true
        }
      }).toPathData(3),
      fill: style.getPropertyValue('color')
    }, g);
  }
  return g;
  function line(title, v, {
    orientation = 'horizontal',
    stroke = 'black'
  } = {}) {
    return debug && $('line', {
      title,
      'data-value': v,
      x1: orientation === 'horizontal' ? x : x + v,
      x2: orientation === 'horizontal' ? x + width : x + v,
      y1: orientation === 'horizontal' ? y + v : y,
      y2: orientation === 'horizontal' ? y + v : y + height,
      stroke,
      class: 'debug'
    }, g);
  }
});

var RENDERERS = {
  __proto__: null,
  div: DivRenderer,
  text: text,
  svg: svg,
  DIV: DivRenderer,
  HR: hr,
  MARK: SpanRenderer,
  SPAN: SpanRenderer,
  CANVAS: canvas,
  IMG: ImageRenderer,
  SVG: svg
};

function renderTextDecorationLayer({
  element,
  style,
  font,
  viewBox,
  decoration,
  lines
}) {
  const selectedLines = decoration.lines.filter(line => lines.includes(line));
  if (!selectedLines.length) return;
  const fontSize = parseFloat(style.getPropertyValue('font-size'));
  const g = $('g', {
    class: 'text-decoration-layer'
  });
  for (const rect of getTextDecorationRects(element, style, font, fontSize)) {
    const rendered = renderTextDecoration({
      x: rect.x - viewBox.x,
      width: rect.width,
      baseline: getFontBaseline(font, fontSize, rect.y - viewBox.y),
      fontSize,
      font,
      color: style.getPropertyValue('color'),
      decorations: [_extends({}, decoration, {
        lines: selectedLines
      })]
    });
    if (rendered) g.appendChild(rendered);
  }
  return g.children.length ? g : undefined;
}
function index ({
  debug = false,
  ignore = '',
  fonts = []
} = {}) {
  const cache = new Map();
  const detransformed = new Map();
  const fontFaces = [...fonts];
  const declaredFontCount = fontFaces.length;
  let fontGeneration = 0;

  // Init curried renderers
  const renderers = {};
  for (const k in RENDERERS) {
    renderers[k] = RENDERERS[k]({
      debug,
      fonts: fontFaces,
      cache
    });
  }

  // Restore all removed transformation if any
  const cleanup = () => {
    for (const [element, transform] of detransformed) {
      element.style.transform = transform;
      detransformed.delete(element);
    }
  };
  return {
    get cache() {
      return cache;
    },
    cleanup,
    // Parse FontData objects returned by the Local Font Access API
    addLocalFonts: async function (fontData) {
      const generation = fontGeneration;
      const identities = new Set(fontFaces.map(font => {
        var _font$postscriptName, _font$style, _font$weight;
        return (_font$postscriptName = font.postscriptName) != null ? _font$postscriptName : `${font.family}\0${(_font$style = font.style) != null ? _font$style : 'normal'}\0${(_font$weight = font.weight) != null ? _font$weight : '400'}`;
      }));
      const pendingIdentities = new Set();
      const candidates = [];
      for (const data of Array.from(fontData != null ? fontData : [])) {
        const identity = data == null ? void 0 : data.postscriptName;
        if (identity && (identities.has(identity) || pendingIdentities.has(identity))) continue;
        if (identity) pendingIdentities.add(identity);
        candidates.push(data);
      }
      const loaded = await loadLocalFonts(candidates);
      if (generation !== fontGeneration) {
        for (const font of loaded) delete font.opentype;
        return [];
      }
      const liveIdentities = new Set(fontFaces.map(font => {
        var _font$postscriptName2, _font$style2, _font$weight2;
        return (_font$postscriptName2 = font.postscriptName) != null ? _font$postscriptName2 : `${font.family}\0${(_font$style2 = font.style) != null ? _font$style2 : 'normal'}\0${(_font$weight2 = font.weight) != null ? _font$weight2 : '400'}`;
      }));
      const added = [];
      for (const font of loaded) {
        var _font$postscriptName3;
        const identity = (_font$postscriptName3 = font.postscriptName) != null ? _font$postscriptName3 : `${font.family}\0${font.style}\0${font.weight}`;
        if (liveIdentities.has(identity)) continue;
        liveIdentities.add(identity);
        added.push(font);
      }
      fontFaces.push(...added);
      return added;
    },
    // Preload all fonts before resolving
    preload: async function () {
      const generation = fontGeneration;
      for (const font of fontFaces) {
        if (font.opentype) continue;
        const response = await fetch(font.url);
        if (!response.ok) {
          throw new Error(`Failed to load font '${font.url}': ` + `${response.status} ${response.statusText}`);
        }
        const opentype = parseOpentypeFont(await response.arrayBuffer());
        if (generation !== fontGeneration) return;
        font.opentype = opentype;
      }
    },
    // Clear cache and delete all resources
    destroy: function () {
      fontGeneration++;
      cache.clear();
      cleanup();
      for (const font of fontFaces) delete font.opentype;
      fontFaces.length = declaredFontCount;
    },
    // Render the HTML container as a shadow SVG
    render: async function (root, options = {}, transform) {
      cleanup();
      const viewBox = root.getBoundingClientRect();

      // Create the SVG container
      const svg = $('svg', {
        viewBox: `0 0 ${viewBox.width} ${viewBox.height}`,
        width: viewBox.width,
        height: viewBox.height,
        preserveAspectRatio: 'none'
      });
      const defs = $('defs', null, svg);

      // Set context to root SVG.
      // Context will change during walk push/pop
      const Context = (() => {
        const stack = [svg];
        const pop = () => stack.length > 0 && stack.pop();
        const push = () => stack.push($('g', null, lastOf(stack)));
        return {
          pop,
          push,
          get current() {
            return lastOf(stack);
          },
          apply: depth => {
            const deltaDepth = depth - (stack.length - 1);
            for (let i = 0; i < -deltaDepth; i++) pop();
            for (let i = 0; i < deltaDepth; i++) push();
          }
        };
      })();
      const foregroundDecorations = [];

      // Render every children
      await walk(root, async (element, depth, index) => {
        var _renderers$element$ta, _getTextFragments;
        if (ignore && element !== root && element.matches(ignore)) return;
        Context.apply(depth);

        // Extract geometric and style data from element
        const style = window.getComputedStyle(element);
        const matrix = element !== root && parseTransform(style.getPropertyValue('transform'));
        const opacity = style.getPropertyValue('opacity');
        const mixBlendMode = style.getPropertyValue('mix-blend-mode');
        const clipPath = style.getPropertyValue('clip-path');
        const overflow = style.getPropertyValue('overflow');
        const decoration = getTextDecoration(style);

        // Temporarily remove transformation to simplify coordinates calc
        if (matrix) {
          // WARNING this will cause issues with concurent renderings:
          // <renderer>#cleanup is called before to ensure purity
          detransformed.set(element, element.style.transform);
          // Keep a non-none identity transform so positioned descendants retain
          // the transformed element as their containing block.
          element.style.transform = 'matrix(1, 0, 0, 1, 0, 0)';
        }
        const {
          x,
          y,
          width,
          height
        } = element.getBoundingClientRect();

        // Create a new context
        if (+opacity !== 1 || matrix || mixBlendMode !== 'normal' || overflow === 'hidden' || clipPath !== 'none' || decoration) Context.push();
        const elementContext = Context.current;

        // Handle opacity
        if (+opacity !== 1) {
          Context.current.setAttribute('opacity', opacity);
        }

        // Handle mix-blend-mode
        if (mixBlendMode !== 'normal') {
          Context.current.style.mixBlendMode = mixBlendMode;
        }

        // Handle transformation
        if (matrix) {
          Context.current.setAttribute('transform', matrix.toSVGTransform({
            x: x - viewBox.x,
            y: y - viewBox.y,
            origin: style.getPropertyValue('transform-origin').split(' ').map(v => parseFloat(v))
          }));
        }

        // Handle overflow: hidden
        if (overflow === 'hidden') {
          const _clipPath = $('clipPath', {
            id: 'clip_' + uid()
          }, defs, [$('rect', {
            x: x - viewBox.x,
            y: y - viewBox.y,
            width,
            height
          })]);
          Context.current.setAttribute('clip-path', `url(#${_clipPath.id})`);
        }

        // Handle CSS clip-path property
        if (clipPath !== 'none') {
          // WARNING: CSS clip-path implementation is not done yet on arnaudjuracek/svg-to-pdf
          Context.current.setAttribute('style', `clip-path: ${clipPath.replace(/"/g, "'")}`);
        }

        // Render element
        const render = (_renderers$element$ta = renderers[element.tagName]) != null ? _renderers$element$ta : renderers.div;
        let rendered = await render(element, {
          x: x - viewBox.x,
          y: y - viewBox.y,
          width,
          height,
          style,
          viewBox,
          defs
        }, options);
        if (transform) rendered = await transform(element, rendered);
        if (rendered) elementContext.appendChild(rendered);
        if (decoration) {
          var _findFont;
          const font = (_findFont = findFont(fontFaces, style)) == null ? void 0 : _findFont.opentype;
          if (font) {
            let below = renderTextDecorationLayer({
              element,
              style,
              font,
              viewBox,
              decoration,
              lines: ['underline', 'overline']
            });
            let above = renderTextDecorationLayer({
              element,
              style,
              font,
              viewBox,
              decoration,
              lines: ['line-through']
            });
            if (transform) {
              if (below) below = await transform(element, below);
              if (above) above = await transform(element, above);
            }
            if (below) elementContext.appendChild(below);
            if (above) {
              foregroundDecorations.push({
                context: elementContext,
                rendered: above
              });
            }
          }
        }

        // Render text nodes inside the element
        const g = $('g', {
          class: 'text'
        });
        const textFragments = (_getTextFragments = getTextFragments(element)) != null ? _getTextFragments : [];
        for (const {
          rect,
          fragment
        } of textFragments) {
          try {
            let text = await renderers.text(fragment.textContent.trimEnd(), {
              x: rect.x - viewBox.x,
              y: rect.y - viewBox.y,
              width: rect.width,
              height: rect.height,
              style
            }, options);
            if (transform) text = await transform(element, text);
            if (text) g.appendChild(text);
          } catch (error) {
            // TODO[improve] error handling
            console.warn(new Error(`Rendering failed for the following text: '${fragment.textContent}'`, {
              cause: error
            }));
            console.warn(error);
          }
        }
        if (g.children.length) elementContext.appendChild(g);
      }, {
        sort: (a, b) => {
          var _a$zIndex, _b$zIndex;
          (_a$zIndex = a.zIndex) != null ? _a$zIndex : a.zIndex = getZIndex(a);
          (_b$zIndex = b.zIndex) != null ? _b$zIndex : b.zIndex = getZIndex(b);
          return a.zIndex - b.zIndex;
        }
      });
      for (const {
        context,
        rendered
      } of foregroundDecorations) {
        context.appendChild(rendered);
      }
      cleanup();
      return svg;
    }
  };
}

export { index as default };
//# sourceMappingURL=html-to-svg.modern.mjs.map
