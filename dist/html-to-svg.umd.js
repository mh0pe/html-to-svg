(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory(require('uid'), require('opentype.js'), require('transformation-matrix'), require('gradient-parser')) :
  typeof define === 'function' && define.amd ? define(['uid', 'opentype.js', 'transformation-matrix', 'gradient-parser'], factory) :
  (global = global || self, global.HtmlToSvg = factory(global.uid, global.Opentype, global.transformationMatrix, global.gradientParser));
})(this, (function (uid, Opentype, Transform, gradientParser) {
  function _interopNamespace(e) {
    if (e && e.__esModule) return e;
    var n = Object.create(null);
    if (e) {
      Object.keys(e).forEach(function (k) {
        if (k !== 'default') {
          var d = Object.getOwnPropertyDescriptor(e, k);
          Object.defineProperty(n, k, d.get ? d : {
            enumerable: true,
            get: function () { return e[k]; }
          });
        }
      });
    }
    n["default"] = e;
    return n;
  }

  var Opentype__namespace = /*#__PURE__*/_interopNamespace(Opentype);
  var Transform__namespace = /*#__PURE__*/_interopNamespace(Transform);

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
  function _unsupportedIterableToArray(o, minLen) {
    if (!o) return;
    if (typeof o === "string") return _arrayLikeToArray(o, minLen);
    var n = Object.prototype.toString.call(o).slice(8, -1);
    if (n === "Object" && o.constructor) n = o.constructor.name;
    if (n === "Map" || n === "Set") return Array.from(o);
    if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen);
  }
  function _arrayLikeToArray(arr, len) {
    if (len == null || len > arr.length) len = arr.length;
    for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i];
    return arr2;
  }
  function _createForOfIteratorHelperLoose(o, allowArrayLike) {
    var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"];
    if (it) return (it = it.call(o)).next.bind(it);
    if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") {
      if (it) o = it;
      var i = 0;
      return function () {
        if (i >= o.length) return {
          done: true
        };
        return {
          done: false,
          value: o[i++]
        };
      };
    }
    throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
  }

  function _settle$4(pact, state, value) {
    if (!pact.s) {
      if (value instanceof _Pact$4) {
        if (value.s) {
          if (state & 1) {
            state = value.s;
          }
          value = value.v;
        } else {
          value.o = _settle$4.bind(null, pact, state);
          return;
        }
      }
      if (value && value.then) {
        value.then(_settle$4.bind(null, pact, state), _settle$4.bind(null, pact, 2));
        return;
      }
      pact.s = state;
      pact.v = value;
      var observer = pact.o;
      if (observer) {
        observer(pact);
      }
    }
  }
  var walk = function walk(element, callback, _temp2, depth, index) {
    var _ref = _temp2 === void 0 ? {} : _temp2,
      _ref$sort = _ref.sort,
      sort = _ref$sort === void 0 ? function () {
        return 1;
      } : _ref$sort;
    if (depth === void 0) {
      depth = 0;
    }
    if (index === void 0) {
      index = 0;
    }
    try {
      return Promise.resolve(callback(element, depth, index)).then(function () {
        var children = Array.from(element.children).sort(sort);
        var _temp = _forTo$4(children, function (index) {
          return Promise.resolve(walk(children[index], callback, {
            sort: sort
          }, depth + 1, index)).then(function () {});
        });
        if (_temp && _temp.then) return _temp.then(function () {});
      });
    } catch (e) {
      return Promise.reject(e);
    }
  };
  const _Pact$4 = /*#__PURE__*/function () {
    function _Pact() {}
    _Pact.prototype.then = function (onFulfilled, onRejected) {
      const result = new _Pact();
      const state = this.s;
      if (state) {
        const callback = state & 1 ? onFulfilled : onRejected;
        if (callback) {
          try {
            _settle$4(result, 1, callback(this.v));
          } catch (e) {
            _settle$4(result, 2, e);
          }
          return result;
        } else {
          return this;
        }
      }
      this.o = function (_this) {
        try {
          const value = _this.v;
          if (_this.s & 1) {
            _settle$4(result, 1, onFulfilled ? onFulfilled(value) : value);
          } else if (onRejected) {
            _settle$4(result, 1, onRejected(value));
          } else {
            _settle$4(result, 2, value);
          }
        } catch (e) {
          _settle$4(result, 2, e);
        }
      };
      return result;
    };
    return _Pact;
  }();
  function _isSettledPact$4(thenable) {
    return thenable instanceof _Pact$4 && thenable.s & 1;
  }
  function _forTo$4(array, body, check) {
    var i = -1,
      pact,
      reject;
    function _cycle(result) {
      try {
        while (++i < array.length && (!check || !check())) {
          result = body(i);
          if (result && result.then) {
            if (_isSettledPact$4(result)) {
              result = result.v;
            } else {
              result.then(_cycle, reject || (reject = _settle$4.bind(null, pact = new _Pact$4(), 2)));
              return;
            }
          }
        }
        if (pact) {
          _settle$4(pact, 1, result);
        } else {
          pact = result;
        }
      } catch (e) {
        _settle$4(pact || (pact = new _Pact$4()), 2, e);
      }
    }
    _cycle();
    return pact;
  }

  var getZIndex = (function (el) {
    var zindex = window.getComputedStyle(el).getPropertyValue('z-index');
    return zindex === 'auto' ? 0 : parseInt(zindex != null ? zindex : 0);
  });

  /* global DocumentFragment */

  // Return Range.clientRects with their corresponding DocumentFragment
  function getClientRects (node, text) {
    if (text === void 0) {
      text = node.innerText || node.textContent;
    }
    var range = document.createRange();
    var rects = [];
    for (var i = 0; i < node.length; i++) {
      var _rects$index;
      range.setStart(node, 0);
      range.setEnd(node, i + 1);
      var clientRects = range.getClientRects();
      var index = clientRects.length - 1;
      rects[index] = (_rects$index = rects[index]) != null ? _rects$index : {
        text: ''
      };
      rects[index].rect = clientRects[index];
      rects[index].text += text.charAt(i);
    }
    return rects.map(function (rect) {
      rect.fragment = new DocumentFragment();
      rect.fragment.textContent = rect.text;
      return rect;
    });
  }

  function getTextFragments (element) {
    if (!element) return;
    if (!element.innerText) return;
    if (!element.childNodes.length) return;
    var fragments = [];
    for (var _iterator = _createForOfIteratorHelperLoose(element.childNodes), _step; !(_step = _iterator()).done;) {
      var node = _step.value;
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

  var DECORATION_LINES = new Set(['underline', 'overline', 'line-through']);
  function getTextDecoration (style) {
    if (style.getPropertyValue('display') === 'contents') return;
    var lines = style.getPropertyValue('text-decoration-line').split(/\s+/).filter(function (line) {
      return DECORATION_LINES.has(line);
    });
    if (!lines.length) return;
    return {
      lines: lines,
      color: style.getPropertyValue('text-decoration-color'),
      style: style.getPropertyValue('text-decoration-style'),
      thickness: style.getPropertyValue('text-decoration-thickness'),
      underlineOffset: style.getPropertyValue('text-underline-offset')
    };
  }

  /* global document, window */

  var ATOMIC_DISPLAYS = new Set(['inline-block', 'inline-flex', 'inline-grid', 'inline-table', 'inline flow-root']);
  var REPLACED_ELEMENTS = new Set(['CANVAS', 'IFRAME', 'IMG', 'SVG', 'VIDEO']);
  var toRect = function toRect(rect) {
    return {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      right: rect.x + rect.width,
      bottom: rect.y + rect.height
    };
  };
  var overlapsVertically = function overlapsVertically(a, b) {
    return Math.min(a.bottom, b.bottom) > Math.max(a.y, b.y);
  };
  function mergeRects(rects, expectedHeight) {
    var lines = [];
    var _loop2 = function _loop2() {
      var rect = _step.value;
      var line = lines.find(function (candidate) {
        return candidate.some(function (other) {
          return overlapsVertically(rect, other);
        });
      });
      if (!line) {
        line = [];
        lines.push(line);
      }
      line.push(rect);
    };
    for (var _iterator = _createForOfIteratorHelperLoose(rects), _step; !(_step = _iterator()).done;) {
      _loop2();
    }
    var merged = [];
    var _loop = function _loop() {
      var line = _lines[_i];
      var sorted = line.sort(function (a, b) {
        return a.x - b.x;
      });
      var run = [];
      var right = -Infinity;
      var flush = function flush() {
        if (!run.length) return;
        var anchor = run.reduce(function (best, rect) {
          return Math.abs(rect.height - expectedHeight) < Math.abs(best.height - expectedHeight) ? rect : best;
        });
        merged.push({
          x: run[0].x,
          y: anchor.y,
          width: right - run[0].x,
          height: anchor.height,
          right: right,
          bottom: anchor.bottom
        });
        run = [];
        right = -Infinity;
      };
      for (var _iterator2 = _createForOfIteratorHelperLoose(sorted), _step2; !(_step2 = _iterator2()).done;) {
        var rect = _step2.value;
        if (run.length && rect.x > right + 1) flush();
        run.push(rect);
        right = Math.max(right, rect.right);
      }
      flush();
    };
    for (var _i = 0, _lines = lines; _i < _lines.length; _i++) {
      _loop();
    }
    return merged;
  }
  function isAtomic(element, style) {
    var display = style.getPropertyValue('display');
    var position = style.getPropertyValue('position');
    var _float = style.getPropertyValue('float');
    return ATOMIC_DISPLAYS.has(display) || REPLACED_ELEMENTS.has(element.tagName) || position === 'absolute' || position === 'fixed' || _float && _float !== 'none';
  }
  function getBlockers(element) {
    if (!element.querySelectorAll) return [];
    var blockers = [];
    for (var _iterator3 = _createForOfIteratorHelperLoose(element.querySelectorAll('*')), _step3; !(_step3 = _iterator3()).done;) {
      var child = _step3.value;
      var style = window.getComputedStyle(child);
      if (!isAtomic(child, style)) continue;
      blockers.push.apply(blockers, Array.from(child.getClientRects(), toRect));
    }
    return blockers;
  }
  function subtractBlockers(rects, blockers) {
    var result = rects;
    for (var _iterator4 = _createForOfIteratorHelperLoose(blockers), _step4; !(_step4 = _iterator4()).done;) {
      var blocker = _step4.value;
      var next = [];
      for (var _iterator5 = _createForOfIteratorHelperLoose(result), _step5; !(_step5 = _iterator5()).done;) {
        var rect = _step5.value;
        if (!overlapsVertically(rect, blocker)) {
          next.push(rect);
          continue;
        }
        var start = Math.max(rect.x, blocker.x);
        var end = Math.min(rect.right, blocker.right);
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
    var unitsPerEm = font.unitsPerEm,
      tables = font.tables;
    var expectedHeight = (tables.hhea.ascender - tables.hhea.descender) / unitsPerEm * fontSize;
    var display = style.getPropertyValue('display');
    var rects;
    if (display === 'inline') {
      rects = Array.from(element.getClientRects(), toRect);
    } else {
      var range = document.createRange();
      range.selectNodeContents(element);
      rects = mergeRects(Array.from(range.getClientRects(), toRect).filter(function (rect) {
        return rect.width && rect.height;
      }), expectedHeight);
    }
    return subtractBlockers(rects, getBlockers(element));
  }

  function $ (name, props, parent, children) {
    if (props === void 0) {
      props = {};
    }
    if (children === void 0) {
      children = [];
    }
    var NS = 'http://www.w3.org/2000/svg';
    var element = document.createElementNS(NS, name);
    if (name === 'svg') element.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns', NS);
    for (var key in props) {
      if (props[key] === null || props[key] === undefined) continue;
      element.setAttribute(key, props[key]);
    }
    if (parent) parent.appendChild(element);
    for (var _iterator = _createForOfIteratorHelperLoose((_children = children) != null ? _children : []), _step; !(_step = _iterator()).done;) {
      var _children;
      var child = _step.value;
      element.appendChild(child);
    }
    return element;
  }

  var round = function round(value) {
    return Math.round(value * 1000) / 1000;
  };
  function cssLength(value, fontSize, fallback) {
    if (!value || value === 'auto' || value === 'from-font') return fallback;
    var number = parseFloat(value);
    if (isNaN(number)) return fallback;
    if (value.endsWith('%')) return fontSize * number / 100;
    return number;
  }
  function strokeProps$1(style, thickness) {
    switch (style) {
      case 'dotted':
        return {
          'stroke-dasharray': "0 " + round(thickness * 2),
          'stroke-linecap': 'round'
        };
      case 'dashed':
        return {
          'stroke-dasharray': round(thickness * 3) + " " + round(thickness * 2)
        };
      default:
        return {};
    }
  }
  function renderWave(g, _ref) {
    var x = _ref.x,
      y = _ref.y,
      width = _ref.width,
      thickness = _ref.thickness,
      color = _ref.color,
      fontSize = _ref.fontSize;
    var amplitude = Math.max(thickness, fontSize / 16);
    var halfWave = amplitude * 2;
    var cursor = x;
    var direction = -1;
    var path = "M " + round(x) + " " + round(y);
    while (cursor < x + width) {
      var end = Math.min(cursor + halfWave, x + width);
      path += " Q " + round((cursor + end) / 2) + " " + round(y + direction * amplitude) + " " + round(end) + " " + round(y);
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
  function renderLine(g, _ref2) {
    var x = _ref2.x,
      y = _ref2.y,
      width = _ref2.width,
      thickness = _ref2.thickness,
      color = _ref2.color,
      style = _ref2.style,
      fontSize = _ref2.fontSize,
      line = _ref2.line;
    if (style === 'wavy') {
      renderWave(g, {
        x: x,
        y: y,
        width: width,
        thickness: thickness,
        color: color,
        fontSize: fontSize
      });
      return;
    }
    var positions = style === 'double' ? line === 'underline' ? [y, y + thickness * 2] : line === 'overline' ? [y, y - thickness * 2] : [y - thickness, y + thickness] : [y];
    for (var _i = 0, _positions = positions; _i < _positions.length; _i++) {
      var position = _positions[_i];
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
  function renderTextDecoration (_ref3) {
    var _tables$post, _tables$os, _tables$hhea$ascender, _tables$hhea, _post$underlineThickn, _post$underlinePositi, _os2$yStrikeoutPositi;
    var x = _ref3.x,
      width = _ref3.width,
      baseline = _ref3.baseline,
      fontSize = _ref3.fontSize,
      font = _ref3.font,
      color = _ref3.color,
      decorations = _ref3.decorations;
    if (!width || !(decorations != null && decorations.length)) return;
    var unitsPerEm = font.unitsPerEm,
      tables = font.tables;
    var post = (_tables$post = tables.post) != null ? _tables$post : {};
    var os2 = (_tables$os = tables.os2) != null ? _tables$os : {};
    var ascender = (_tables$hhea$ascender = (_tables$hhea = tables.hhea) == null ? void 0 : _tables$hhea.ascender) != null ? _tables$hhea$ascender : font.ascender;
    var fontThickness = Math.max(0.5, Math.abs((_post$underlineThickn = post.underlineThickness) != null ? _post$underlineThickn : unitsPerEm / 16) / unitsPerEm * fontSize);
    var underline = baseline - ((_post$underlinePositi = post.underlinePosition) != null ? _post$underlinePositi : -unitsPerEm / 10) / unitsPerEm * fontSize;
    var overline = baseline - ascender / unitsPerEm * fontSize + fontThickness / 2;
    var strikeThrough = baseline - ((_os2$yStrikeoutPositi = os2.yStrikeoutPosition) != null ? _os2$yStrikeoutPositi : unitsPerEm * 0.3) / unitsPerEm * fontSize;
    var g = $('g', {
      "class": 'text-decoration'
    });
    for (var _iterator = _createForOfIteratorHelperLoose(decorations), _step; !(_step = _iterator()).done;) {
      var decoration = _step.value;
      var thickness = Math.max(0.5, cssLength(decoration.thickness, fontSize, fontThickness));
      var decorationColor = !decoration.color || decoration.color === 'currentcolor' ? color : decoration.color;
      var decorationStyle = decoration.style || 'solid';
      var underlineOffset = cssLength(decoration.underlineOffset, fontSize, 0);
      for (var _iterator2 = _createForOfIteratorHelperLoose(decoration.lines), _step2; !(_step2 = _iterator2()).done;) {
        var line = _step2.value;
        var y = line === 'underline' ? underline + underlineOffset : line === 'overline' ? overline : line === 'line-through' ? strikeThrough : null;
        if (y === null) continue;
        renderLine(g, {
          x: x,
          y: y,
          width: width,
          thickness: thickness,
          color: decorationColor,
          style: decorationStyle,
          fontSize: fontSize,
          line: line
        });
      }
    }
    return g.children.length ? g : undefined;
  }

  function getFontBaseline (font, fontSize, y) {
    var unitsPerEm = font.unitsPerEm;
    var _font$tables$hhea = font.tables.hhea,
      ascender = _font$tables$hhea.ascender,
      descender = _font$tables$hhea.descender;
    var lineBox = (ascender - descender) / unitsPerEm;
    var leading = fontSize * lineBox - Math.abs(descender / unitsPerEm) * fontSize;
    return y + leading;
  }

  var matchFont = function matchFont(style) {
    return function (_temp) {
      var _style$getPropertyVal, _style$getPropertyVal2, _style$getPropertyVal3;
      var _ref = _temp === void 0 ? {} : _temp,
        family = _ref.family,
        _ref$style = _ref.style,
        fontStyle = _ref$style === void 0 ? 'normal' : _ref$style,
        _ref$weight = _ref.weight,
        weight = _ref$weight === void 0 ? '400' : _ref$weight;
      return family === ((_style$getPropertyVal = style.getPropertyValue('font-family')) != null ? _style$getPropertyVal : '').replace(/['"]/g, '') && fontStyle === ((_style$getPropertyVal2 = style.getPropertyValue('font-style')) != null ? _style$getPropertyVal2 : 'normal') && weight === ((_style$getPropertyVal3 = style.getPropertyValue('font-weight')) != null ? _style$getPropertyVal3 : '400');
    };
  };
  var findFont = (function (fonts, style) {
    return fonts.find(matchFont(style));
  });

  var _Opentype$parse, _Opentype$default;
  var parseOpentypeFont = (_Opentype$parse = Opentype__namespace.parse) != null ? _Opentype$parse : (_Opentype$default = Opentype__namespace["default"]) == null ? void 0 : _Opentype$default.parse;

  function _catch$1(body, recover) {
    try {
      var result = body();
    } catch (e) {
      return recover(e);
    }
    if (result && result.then) {
      return result.then(void 0, recover);
    }
    return result;
  }
  var COLLECTION_SIGNATURE = 'ttcf';
  var _iteratorSymbol$3 = typeof Symbol !== "undefined" ? Symbol.iterator || (Symbol.iterator = Symbol("Symbol.iterator")) : "@@iterator";
  function _settle$3(pact, state, value) {
    if (!pact.s) {
      if (value instanceof _Pact$3) {
        if (value.s) {
          if (state & 1) {
            state = value.s;
          }
          value = value.v;
        } else {
          value.o = _settle$3.bind(null, pact, state);
          return;
        }
      }
      if (value && value.then) {
        value.then(_settle$3.bind(null, pact, state), _settle$3.bind(null, pact, 2));
        return;
      }
      pact.s = state;
      pact.v = value;
      var observer = pact.o;
      if (observer) {
        observer(pact);
      }
    }
  }
  var _Pact$3 = /*#__PURE__*/function () {
    function _Pact() {}
    _Pact.prototype.then = function (onFulfilled, onRejected) {
      var result = new _Pact();
      var state = this.s;
      if (state) {
        var callback = state & 1 ? onFulfilled : onRejected;
        if (callback) {
          try {
            _settle$3(result, 1, callback(this.v));
          } catch (e) {
            _settle$3(result, 2, e);
          }
          return result;
        } else {
          return this;
        }
      }
      this.o = function (_this) {
        try {
          var value = _this.v;
          if (_this.s & 1) {
            _settle$3(result, 1, onFulfilled ? onFulfilled(value) : value);
          } else if (onRejected) {
            _settle$3(result, 1, onRejected(value));
          } else {
            _settle$3(result, 2, value);
          }
        } catch (e) {
          _settle$3(result, 2, e);
        }
      };
      return result;
    };
    return _Pact;
  }();
  function _isSettledPact$3(thenable) {
    return thenable instanceof _Pact$3 && thenable.s & 1;
  }
  function _forTo$3(array, body, check) {
    var i = -1,
      pact,
      reject;
    function _cycle(result) {
      try {
        while (++i < array.length && (!check || !check())) {
          result = body(i);
          if (result && result.then) {
            if (_isSettledPact$3(result)) {
              result = result.v;
            } else {
              result.then(_cycle, reject || (reject = _settle$3.bind(null, pact = new _Pact$3(), 2)));
              return;
            }
          }
        }
        if (pact) {
          _settle$3(pact, 1, result);
        } else {
          pact = result;
        }
      } catch (e) {
        _settle$3(pact || (pact = new _Pact$3()), 2, e);
      }
    }
    _cycle();
    return pact;
  }
  var COLLECTION_FACE_LIMIT = 4096;
  function _forOf$3(target, body, check) {
    if (typeof target[_iteratorSymbol$3] === "function") {
      var _cycle = function _cycle(result) {
        try {
          while (!(step = iterator.next()).done && (!check || !check())) {
            result = body(step.value);
            if (result && result.then) {
              if (_isSettledPact$3(result)) {
                result = result.v;
              } else {
                result.then(_cycle, reject || (reject = _settle$3.bind(null, pact = new _Pact$3(), 2)));
                return;
              }
            }
          }
          if (pact) {
            _settle$3(pact, 1, result);
          } else {
            pact = result;
          }
        } catch (e) {
          _settle$3(pact || (pact = new _Pact$3()), 2, e);
        }
      };
      var iterator = target[_iteratorSymbol$3](),
        step,
        pact,
        reject;
      _cycle();
      if (iterator["return"]) {
        var _fixup = function _fixup(value) {
          try {
            if (!step.done) {
              iterator["return"]();
            }
          } catch (e) {}
          return value;
        };
        if (pact && pact.then) {
          return pact.then(_fixup, function (e) {
            throw _fixup(e);
          });
        }
        _fixup();
      }
      return pact;
    }
    // No support for Symbol.iterator
    if (!("length" in target)) {
      throw new TypeError("Object is not iterable");
    }
    // Handle live collections properly
    var values = [];
    for (var i = 0; i < target.length; i++) {
      values.push(target[i]);
    }
    return _forTo$3(values, function (i) {
      return body(values[i]);
    }, check);
  }
  var FONT_SIZE_LIMIT = 128 * 1024 * 1024;
  var SFNT_HEADER_SIZE = 12;
  var TABLE_COUNT_LIMIT = 256;
  var TABLE_RECORD_SIZE = 16;
  var align4 = function align4(value) {
    return Math.ceil(value / 4) * 4;
  };
  function assertRange(start, length, total, description) {
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(length) || start < 0 || length < 0 || start + length > total) throw new Error("Invalid " + description);
  }
  function tag(view, offset) {
    assertRange(offset, 4, view.byteLength, 'font signature');
    return String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));
  }
  function fontName(font, name) {
    var _direct$en;
    var names = font.names;
    var direct = names == null ? void 0 : names[name];
    if (direct) return (_direct$en = direct.en) != null ? _direct$en : Object.values(direct)[0];
    for (var _i = 0, _Object$values = Object.values(names != null ? names : {}); _i < _Object$values.length; _i++) {
      var _values$en;
      var platform = _Object$values[_i];
      var values = platform == null ? void 0 : platform[name];
      if (values) return (_values$en = values.en) != null ? _values$en : Object.values(values)[0];
    }
  }
  function fontStyle(fontData, font) {
    var _fontData$style$toLow, _fontData$style, _font$tables$os2$fsSe, _font$tables$os, _font$tables$head$mac, _font$tables$head;
    var name = (_fontData$style$toLow = (_fontData$style = fontData.style) == null ? void 0 : _fontData$style.toLowerCase()) != null ? _fontData$style$toLow : '';
    if (name.includes('italic')) return 'italic';
    if (name.includes('oblique')) return 'oblique';
    var fsSelection = (_font$tables$os2$fsSe = (_font$tables$os = font.tables.os2) == null ? void 0 : _font$tables$os.fsSelection) != null ? _font$tables$os2$fsSe : 0;
    var macStyle = (_font$tables$head$mac = (_font$tables$head = font.tables.head) == null ? void 0 : _font$tables$head.macStyle) != null ? _font$tables$head$mac : 0;
    if (fsSelection & 512) return 'oblique';
    return fsSelection & 1 || macStyle & 2 ? 'italic' : 'normal';
  }
  function fontWeight(fontData, font) {
    var _font$tables$os2, _fontData$style2, _font$tables$head2;
    var tableWeight = (_font$tables$os2 = font.tables.os2) == null ? void 0 : _font$tables$os2.usWeightClass;
    if (tableWeight) return String(tableWeight);
    var name = ((_fontData$style2 = fontData.style) != null ? _fontData$style2 : '').toLowerCase().replace(/[\s_-]/g, '');
    var namedWeights = [['extralight', '200'], ['ultralight', '200'], ['semibold', '600'], ['demibold', '600'], ['extrabold', '800'], ['ultrabold', '800'], ['thin', '100'], ['light', '300'], ['medium', '500'], ['black', '900'], ['heavy', '900'], ['bold', '700']];
    var named = namedWeights.find(function (_ref) {
      var weight = _ref[0];
      return name.includes(weight);
    });
    if (named) return named[1];
    return ((_font$tables$head2 = font.tables.head) == null ? void 0 : _font$tables$head2.macStyle) & 1 ? '700' : '400';
  }
  function descriptor(fontData, font) {
    var _ref2, _fontData$family, _fontData$fullName, _fontData$postscriptN;
    return {
      family: (_ref2 = (_fontData$family = fontData.family) != null ? _fontData$family : fontName(font, 'preferredFamily')) != null ? _ref2 : fontName(font, 'fontFamily'),
      fullName: (_fontData$fullName = fontData.fullName) != null ? _fontData$fullName : fontName(font, 'fullName'),
      postscriptName: (_fontData$postscriptN = fontData.postscriptName) != null ? _fontData$postscriptN : fontName(font, 'postScriptName'),
      style: fontStyle(fontData, font),
      weight: fontWeight(fontData, font),
      local: true,
      opentype: font
    };
  }
  function extractCollectionFace(buffer, faceOffset) {
    var view = new DataView(buffer);
    assertRange(faceOffset, SFNT_HEADER_SIZE, buffer.byteLength, 'font collection face');
    var tableCount = view.getUint16(faceOffset + 4);
    if (!tableCount || tableCount > TABLE_COUNT_LIMIT) {
      throw new Error('Invalid font table count');
    }
    var directoryLength = SFNT_HEADER_SIZE + tableCount * TABLE_RECORD_SIZE;
    assertRange(faceOffset, directoryLength, buffer.byteLength, 'font table directory');
    var tables = [];
    var outputLength = align4(directoryLength);
    for (var index = 0; index < tableCount; index++) {
      var recordOffset = faceOffset + SFNT_HEADER_SIZE + index * TABLE_RECORD_SIZE;
      var tableOffset = view.getUint32(recordOffset + 8);
      var tableLength = view.getUint32(recordOffset + 12);
      assertRange(tableOffset, tableLength, buffer.byteLength, 'font table');
      outputLength += align4(tableLength);
      if (outputLength > FONT_SIZE_LIMIT) {
        throw new Error('Font collection face is too large');
      }
      tables.push({
        recordOffset: recordOffset,
        tableOffset: tableOffset,
        tableLength: tableLength
      });
    }

    // OpenType.js does not read collections. Rebuild this face as a temporary
    // standalone SFNT, retaining table bytes and rewriting their file offsets.
    var output = new ArrayBuffer(outputLength);
    var outputBytes = new Uint8Array(output);
    var outputView = new DataView(output);
    outputBytes.set(new Uint8Array(buffer, faceOffset, SFNT_HEADER_SIZE), 0);
    var outputTableOffset = align4(directoryLength);
    for (var _index = 0; _index < tables.length; _index++) {
      var _tables$_index = tables[_index],
        _recordOffset = _tables$_index.recordOffset,
        _tableOffset = _tables$_index.tableOffset,
        _tableLength = _tables$_index.tableLength;
      var outputRecordOffset = SFNT_HEADER_SIZE + _index * TABLE_RECORD_SIZE;
      outputBytes.set(new Uint8Array(buffer, _recordOffset, 8), outputRecordOffset);
      outputView.setUint32(outputRecordOffset + 8, outputTableOffset);
      outputView.setUint32(outputRecordOffset + 12, _tableLength);
      outputBytes.set(new Uint8Array(buffer, _tableOffset, _tableLength), outputTableOffset);
      outputTableOffset += align4(_tableLength);
    }
    return output;
  }
  function parseCollection(buffer, postscriptName) {
    var view = new DataView(buffer);
    assertRange(0, SFNT_HEADER_SIZE, buffer.byteLength, 'font collection header');
    var faceCount = view.getUint32(8);
    if (!faceCount || faceCount > COLLECTION_FACE_LIMIT) {
      throw new Error('Invalid font collection face count');
    }
    assertRange(SFNT_HEADER_SIZE, faceCount * 4, buffer.byteLength, 'font collection offsets');
    var firstFont;
    var parseError;
    for (var index = 0; index < faceCount; index++) {
      var faceOffset = view.getUint32(SFNT_HEADER_SIZE + index * 4);
      try {
        var _firstFont;
        var font = parseOpentypeFont(extractCollectionFace(buffer, faceOffset));
        (_firstFont = firstFont) != null ? _firstFont : firstFont = font;
        if (!postscriptName || fontName(font, 'postScriptName') === postscriptName) return font;
      } catch (error) {
        parseError = error;
      }
    }
    if (!postscriptName && firstFont) return firstFont;
    throw new Error("Font collection does not contain '" + postscriptName + "'", {
      cause: parseError
    });
  }
  function parseFont(buffer, postscriptName) {
    var view = new DataView(buffer);
    return tag(view, 0) === COLLECTION_SIGNATURE ? parseCollection(buffer, postscriptName) : parseOpentypeFont(buffer);
  }
  var loadLocalFonts = (function (fontData) {
    try {
      var _exit;
      var loaded = [];
      var _temp = _forOf$3(Array.from(fontData != null ? fontData : []), function (data) {
        var _ref3, _data$postscriptName;
        var name = (_ref3 = (_data$postscriptName = data == null ? void 0 : data.postscriptName) != null ? _data$postscriptName : data == null ? void 0 : data.fullName) != null ? _ref3 : 'unknown';
        if (!data || typeof data.blob !== 'function') {
          throw new TypeError("Invalid local font data '" + name + "'");
        }
        return _catch$1(function () {
          return Promise.resolve(data.blob()).then(function (blob) {
            return Promise.resolve(blob.arrayBuffer()).then(function (_blob$arrayBuffer) {
              var font = parseFont(_blob$arrayBuffer, data.postscriptName);
              loaded.push(descriptor(data, font));
            });
          });
        }, function (error) {
          throw new Error("Failed to parse local font '" + name + "'", {
            cause: error
          });
        });
      }, function () {
        return _exit;
      });
      return Promise.resolve(_temp && _temp.then ? _temp.then(function (_result2) {
        return _exit ? _result2 : loaded;
      }) : _exit ? _temp : loaded);
    } catch (e) {
      return Promise.reject(e);
    }
  });

  var MATRIX_EPSILON = 1e-10;
  var isZero = function isZero(value) {
    return Math.abs(value) < MATRIX_EPSILON;
  };
  var isOne = function isOne(value) {
    return Math.abs(value - 1) < MATRIX_EPSILON;
  };
  function as2DMatrix(value) {
    if (!value.startsWith('matrix3d(')) return value;
    var values = value.slice('matrix3d('.length, -1).split(',').map(Number);
    if (values.length !== 16 || values.some(function (number) {
      return !Number.isFinite(number);
    })) throw new Error("Invalid CSS transform: " + value);
    var compatible = isZero(values[2]) && isZero(values[3]) && isZero(values[6]) && isZero(values[7]) && isZero(values[8]) && isZero(values[9]) && isOne(values[10]) && isZero(values[11]) && isZero(values[14]) && isOne(values[15]);
    if (!compatible) {
      throw new Error("Unsupported 3D CSS transform: " + value);
    }
    return "matrix(" + [values[0], values[1], values[4], values[5], values[12], values[13]].join(',') + ")";
  }
  function parseTransform (value) {
    if (!value || value === 'none' || value === '') return null;
    var matrix = Transform__namespace.fromString(as2DMatrix(value));
    var _Transform$decomposeT = Transform__namespace.decomposeTSR(matrix),
      translate = _Transform$decomposeT.translate,
      scale = _Transform$decomposeT.scale,
      rotation = _Transform$decomposeT.rotation;
    return {
      raw: value,
      matrix: matrix,
      translate: translate,
      scale: scale,
      rotation: rotation,
      toSVGTransform: function toSVGTransform(_temp) {
        var _ref = _temp === void 0 ? {} : _temp,
          _ref$x = _ref.x,
          x = _ref$x === void 0 ? 0 : _ref$x,
          _ref$y = _ref.y,
          y = _ref$y === void 0 ? 0 : _ref$y,
          _ref$origin = _ref.origin,
          origin = _ref$origin === void 0 ? [0, 0] : _ref$origin;
        var cx = x + origin[0];
        var cy = y + origin[1];
        return Transform__namespace.toString(Transform__namespace.compose(Transform__namespace.translate(cx, cy), matrix, Transform__namespace.translate(-cx, -cy)));
      }
    };
  }

  var lastOf = (function (arr) {
    return arr[arr.length - 1];
  });

  var canvas = (function (_ref) {
    return function (element, _ref2) {
      var x = _ref2.x,
        y = _ref2.y,
        width = _ref2.width,
        height = _ref2.height;
      try {
        return Promise.resolve($('image', {
          x: x,
          y: y,
          width: width,
          height: height,
          href: element.toDataURL('image/png')
        }));
      } catch (e) {
        return Promise.reject(e);
      }
    };
  });

  var ImageRenderer = (function (_ref) {
    return function (element, _ref2) {
      var x = _ref2.x,
        y = _ref2.y,
        width = _ref2.width,
        height = _ref2.height;
      try {
        if (!width || !height) return Promise.resolve();
        if (!element.src) return Promise.resolve();
        return Promise.resolve($('image', {
          x: x,
          y: y,
          width: width,
          height: height,
          href: element.src
        }));
      } catch (e) {
        return Promise.reject(e);
      }
    };
  });

  var getImageSize = function getImageSize(url) {
    try {
      return Promise.resolve(new Promise(function (resolve) {
        var image = new Image();
        image.onload = function () {
          return resolve({
            width: image.width,
            height: image.height
          });
        };
        image.src = url;
      }));
    } catch (e) {
      return Promise.reject(e);
    }
  };
  var kebabToCamel = function kebabToCamel(s) {
    return s.replace(/-./g, function (x) {
      return x[1].toUpperCase();
    });
  };
  function isTransparent$1(color) {
    if (!color || color === 'none' || color === 'transparent') return true;
    if (color.startsWith('rgba')) {
      var rgba = color.match(/[\d.]+/g);
      if (rgba[3] === '0') return true;
    }
    return false;
  }
  function parseBorders(s) {
    var borders = null;
    for (var _i = 0, _arr = ['top', 'right', 'bottom', 'left']; _i < _arr.length; _i++) {
      var _borders;
      var dir = _arr[_i];
      var color = s.getPropertyValue("border-" + dir + "-color");
      var width = parseInt(s.getPropertyValue("border-" + dir + "-width"));
      var style = s.getPropertyValue("border-" + dir + "-style");

      // Skip invisible
      if (isTransparent$1(color)) continue;
      if (!width || isNaN(width)) continue;
      if (style === 'none' || style === 'hidden') continue;
      (_borders = borders) != null ? _borders : borders = {};
      borders[dir] = {
        color: color,
        width: width,
        style: style
      };
    }
    return borders;
  }
  var DivRenderer = (function (_ref) {
    var debug = _ref.debug,
      fonts = _ref.fonts;
    return function (element, _ref2) {
      var x = _ref2.x,
        y = _ref2.y,
        width = _ref2.width,
        height = _ref2.height,
        style = _ref2.style,
        defs = _ref2.defs;
      try {
        var _style$getPropertyVal, _style$getPropertyVal2, _parseInt;
        var _temp3 = function _temp3() {
          // Render box shadow
          if (boxShadow !== 'none') {
            var filter = $('filter', {
              id: 'filter_' + uid.uid()
            }, defs);
            // This assumes browser consistency of the CSSStyleDeclaration.getPropertyValue returned string
            var REGEX_SHADOW_DECLARATION = /rgba?\(([\d.]{1,3}(,\s)?){3,4}\)\s(-?(\d+)px\s?){4}/g;
            var REGEX_SHADOW_DECLARATION_PARSER = /(rgba?\((?:[\d.]{1,3}(?:,\s)?){3,4}\))\s(-?[\d.]+)px\s(-?[\d.]+)px\s(-?[\d.]+)px\s(-?[\d.]+)px/;
            for (var _iterator = _createForOfIteratorHelperLoose((_boxShadow$match = boxShadow.match(REGEX_SHADOW_DECLARATION)) != null ? _boxShadow$match : []), _step; !(_step = _iterator()).done;) {
              var _boxShadow$match;
              var shadowString = _step.value;
              var _shadowString$match = shadowString.match(REGEX_SHADOW_DECLARATION_PARSER),
                color = _shadowString$match[1],
                offx = _shadowString$match[2],
                offy = _shadowString$match[3],
                blur = _shadowString$match[4],
                spread = _shadowString$match[5];
              offx = parseInt(offx);
              offy = parseInt(offy);
              spread = parseInt(spread);
              filter.appendChild($('feGaussianBlur', {
                stdDeviation: blur / 2
              }));
              var shadow = $('rect', {
                x: x + offx - spread,
                y: y + offy - spread,
                width: width + spread * 2,
                height: height + spread * 2,
                fill: color,
                rx: borderRadius,
                filter: "url(#" + filter.id + ")"
              });
              g.prepend(shadow);
            }
          }

          // Render border
          if (!borderRadius) {
            var _loop = function _loop() {
              var _Object$entries$_i = _Object$entries[_i2],
                dir = _Object$entries$_i[0],
                border = _Object$entries$_i[1];
              var geom = {};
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
              }, function () {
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
              }()), g);
            };
            for (var _i2 = 0, _Object$entries = Object.entries(borders != null ? borders : {}); _i2 < _Object$entries.length; _i2++) {
              _loop();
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
        };
        if (!width || !height) return Promise.resolve();
        var backgroundColor = style.getPropertyValue('background-color');
        var backgroundImage = (_style$getPropertyVal = style.getPropertyValue('background-image')) != null ? _style$getPropertyVal : 'none';
        var boxShadow = (_style$getPropertyVal2 = style.getPropertyValue('box-shadow')) != null ? _style$getPropertyVal2 : 'none';
        var borderRadius = (_parseInt = parseInt(style.getPropertyValue('border-radius'))) != null ? _parseInt : null;
        var borders = parseBorders(style);

        // Skip visually empty blocks
        if (isTransparent$1(backgroundColor) && isTransparent$1(backgroundImage) && !borders) return Promise.resolve();

        // Render initial rect
        var g = $('g');
        var rect = $('rect', {
          x: x,
          y: y,
          width: width,
          height: height,
          fill: backgroundColor,
          rx: borderRadius
        }, g);

        // Render background-image
        var _temp2 = function () {
          if (!isTransparent$1(backgroundImage)) {
            var _backgroundImage$matc;
            var url = ((_backgroundImage$matc = backgroundImage.match(/url\("?(.*?)"?\)/)) != null ? _backgroundImage$matc : [])[1];

            // Render background-image
            var _temp = function () {
              if (url) {
                var backgroundSize = style.getPropertyValue('background-size');
                var renderImage = ImageRenderer({
                  debug: debug,
                  fonts: fonts
                });
                // TODO handle background-size
                // TODO handle background-repeat
                return Promise.resolve(getImageSize(url)).then(function (size) {
                  return Promise.resolve(renderImage({
                    src: url
                  }, {
                    x: x,
                    y: y,
                    width: Math.max(width, size.width),
                    height: Math.max(height, size.height)
                  })).then(function (image) {
                    var clipPath = $('clipPath', {
                      id: 'clip_' + uid.uid()
                    }, defs, [$('rect', {
                      x: x,
                      y: y,
                      width: width,
                      height: height
                    })]);
                    image.setAttribute('clip-path', "url(#" + clipPath.id + ")");
                    g.appendChild(image);
                  });
                });
              } else {
                var _parseGradient$, _parseGradient;
                // TODO handle multiple gradients
                var _ref3 = (_parseGradient$ = (_parseGradient = gradientParser.parse(backgroundImage)) == null ? void 0 : _parseGradient[0]) != null ? _parseGradient$ : {},
                  colorStops = _ref3.colorStops,
                  orientation = _ref3.orientation,
                  type = _ref3.type;

                // TODO handle repeating gradients type, SEE https://github.com/rafaelcaricio/gradient-parser?tab=readme-ov-file#ast
                var gradient = $(kebabToCamel(type), {
                  id: 'gradient_' + uid.uid(),
                  gradientUnits: 'objectBoundingBox',
                  // Allow specifying rotation center in %
                  gradientTransform: orientation ? function () {
                    switch (orientation.type) {
                      case 'angular':
                        return "rotate(" + (270 + parseFloat(orientation.value)) + ", 0.5, 0.5)";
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
                  }() : 'rotate(90, 0.5, 0.5)'
                }, defs);

                // Add color stops
                for (var index = 0; index < colorStops.length; index++) {
                  var colorStop = colorStops[index];
                  var stop = $('stop', {
                    offset: colorStop.length
                    // TODO handle colorStop.length.type other than '%'
                    ? +colorStop.length.value / 100 : index / (colorStops.length - 1),
                    'stop-color': colorStop.type + "(" + colorStop.value + ")"
                  });
                  gradient.appendChild(stop);
                }
                rect.setAttribute('fill', "url(#" + gradient.id + ")");
              }
            }();
            if (_temp && _temp.then) return _temp.then(function () {});
          }
        }();
        return Promise.resolve(_temp2 && _temp2.then ? _temp2.then(_temp3) : _temp3(_temp2));
      } catch (e) {
        return Promise.reject(e);
      }
    };
  });

  function isTransparent(color) {
    var _color$match;
    if (!color || color === 'none' || color === 'transparent') return true;
    if (color.startsWith('rgba')) return ((_color$match = color.match(/[\d.]+/g)) == null ? void 0 : _color$match[3]) === '0';
    return false;
  }
  function readBorder(style, side) {
    var color = style.getPropertyValue("border-" + side + "-color");
    var width = parseFloat(style.getPropertyValue("border-" + side + "-width"));
    var lineStyle = style.getPropertyValue("border-" + side + "-style");
    if (!width || isNaN(width)) return;
    if (isTransparent(color)) return;
    if (lineStyle === 'none' || lineStyle === 'hidden') return;
    return {
      color: color,
      width: width,
      style: lineStyle
    };
  }
  function shade(color, amount) {
    var values = color.match(/[\d.]+/g);
    if (!values || values.length < 3) return color;
    var channels = values.slice(0, 3).map(function (value) {
      var channel = parseFloat(value);
      var target = amount < 0 ? 0 : 255;
      return Math.round(channel + (target - channel) * Math.abs(amount));
    });
    return values.length > 3 ? "rgba(" + channels.join(', ') + ", " + values[3] + ")" : "rgb(" + channels.join(', ') + ")";
  }
  function strokeProps(_ref) {
    var style = _ref.style,
      width = _ref.width;
    switch (style) {
      case 'dotted':
        return {
          'stroke-dasharray': "0 " + width * 2,
          'stroke-linecap': 'round'
        };
      case 'dashed':
        return {
          'stroke-dasharray': width * 3 + " " + width * 2
        };
      default:
        return {};
    }
  }
  function renderBorder(g, side, border, _ref2) {
    var x = _ref2.x,
      y = _ref2.y,
      width = _ref2.width,
      height = _ref2.height;
    var horizontal = side === 'top' || side === 'bottom';
    var startSide = side === 'top' || side === 'left';
    var direction = startSide ? 1 : -1;
    var edge = horizontal ? side === 'top' ? y : y + height : side === 'left' ? x : x + width;
    var dark = shade(border.color, -0.25);
    var light = shade(border.color, 0.25);
    var addLine = function addLine(position, strokeWidth, stroke) {
      if (stroke === void 0) {
        stroke = border.color;
      }
      return $('line', _extends({
        x1: horizontal ? x : position,
        x2: horizontal ? x + width : position,
        y1: horizontal ? position : y,
        y2: horizontal ? position : y + height,
        stroke: stroke,
        'stroke-width': strokeWidth
      }, strokeProps({
        style: border.style,
        width: strokeWidth
      })), g);
    };
    if (border.style === 'double' && border.width >= 3) {
      var strokeWidth = border.width / 3;
      addLine(edge + direction * strokeWidth / 2, strokeWidth);
      addLine(edge + direction * (border.width - strokeWidth / 2), strokeWidth);
      return;
    }
    if (border.style === 'groove' || border.style === 'ridge') {
      var _strokeWidth = border.width / 2;
      var groove = border.style === 'groove';
      var outer = groove === startSide ? dark : light;
      var inner = groove === startSide ? light : dark;
      addLine(edge + direction * _strokeWidth / 2, _strokeWidth, outer);
      addLine(edge + direction * (border.width - _strokeWidth / 2), _strokeWidth, inner);
      return;
    }
    var color = border.style === 'inset' ? startSide ? dark : light : border.style === 'outset' ? startSide ? light : dark : border.color;
    addLine(edge + direction * border.width / 2, border.width, color);
  }
  var hr = (function (options) {
    var renderDiv = DivRenderer(options);
    return function (element, props) {
      try {
        var x = props.x,
          y = props.y,
          width = props.width,
          height = props.height,
          style = props.style;
        if (!width || !height) return Promise.resolve();
        var backgroundImage = style.getPropertyValue('background-image');
        var boxShadow = style.getPropertyValue('box-shadow');
        var borderRadius = parseFloat(style.getPropertyValue('border-radius'));

        // Preserve the generic renderer's richer box effects when an <hr> uses them.
        if (backgroundImage && backgroundImage !== 'none' || boxShadow && boxShadow !== 'none' || borderRadius > 0) return Promise.resolve(renderDiv(element, props));
        var backgroundColor = style.getPropertyValue('background-color');
        var borders = Object.fromEntries(['top', 'right', 'bottom', 'left'].map(function (side) {
          return [side, readBorder(style, side)];
        }).filter(function (_ref3) {
          var border = _ref3[1];
          return border;
        }));
        var g = $('g', {
          "class": 'hr'
        });
        if (!isTransparent(backgroundColor)) {
          $('rect', {
            x: x,
            y: y,
            width: width,
            height: height,
            fill: backgroundColor
          }, g);
        }
        for (var _i = 0, _Object$entries = Object.entries(borders); _i < _Object$entries.length; _i++) {
          var _Object$entries$_i = _Object$entries[_i],
            side = _Object$entries$_i[0],
            border = _Object$entries$_i[1];
          renderBorder(g, side, border, {
            x: x,
            y: y,
            width: width,
            height: height
          });
        }
        return Promise.resolve(g.children.length ? g : undefined);
      } catch (e) {
        return Promise.reject(e);
      }
    };
  });

  var _iteratorSymbol$2 = typeof Symbol !== "undefined" ? Symbol.iterator || (Symbol.iterator = Symbol("Symbol.iterator")) : "@@iterator";
  function _settle$2(pact, state, value) {
    if (!pact.s) {
      if (value instanceof _Pact$2) {
        if (value.s) {
          if (state & 1) {
            state = value.s;
          }
          value = value.v;
        } else {
          value.o = _settle$2.bind(null, pact, state);
          return;
        }
      }
      if (value && value.then) {
        value.then(_settle$2.bind(null, pact, state), _settle$2.bind(null, pact, 2));
        return;
      }
      pact.s = state;
      pact.v = value;
      var observer = pact.o;
      if (observer) {
        observer(pact);
      }
    }
  }
  var _Pact$2 = /*#__PURE__*/function () {
    function _Pact() {}
    _Pact.prototype.then = function (onFulfilled, onRejected) {
      var result = new _Pact();
      var state = this.s;
      if (state) {
        var callback = state & 1 ? onFulfilled : onRejected;
        if (callback) {
          try {
            _settle$2(result, 1, callback(this.v));
          } catch (e) {
            _settle$2(result, 2, e);
          }
          return result;
        } else {
          return this;
        }
      }
      this.o = function (_this) {
        try {
          var value = _this.v;
          if (_this.s & 1) {
            _settle$2(result, 1, onFulfilled ? onFulfilled(value) : value);
          } else if (onRejected) {
            _settle$2(result, 1, onRejected(value));
          } else {
            _settle$2(result, 2, value);
          }
        } catch (e) {
          _settle$2(result, 2, e);
        }
      };
      return result;
    };
    return _Pact;
  }();
  function _isSettledPact$2(thenable) {
    return thenable instanceof _Pact$2 && thenable.s & 1;
  }
  function _forTo$2(array, body, check) {
    var i = -1,
      pact,
      reject;
    function _cycle(result) {
      try {
        while (++i < array.length && (!check || !check())) {
          result = body(i);
          if (result && result.then) {
            if (_isSettledPact$2(result)) {
              result = result.v;
            } else {
              result.then(_cycle, reject || (reject = _settle$2.bind(null, pact = new _Pact$2(), 2)));
              return;
            }
          }
        }
        if (pact) {
          _settle$2(pact, 1, result);
        } else {
          pact = result;
        }
      } catch (e) {
        _settle$2(pact || (pact = new _Pact$2()), 2, e);
      }
    }
    _cycle();
    return pact;
  }
  var SpanRenderer = function SpanRenderer(_ref) {
    var debug = _ref.debug,
      fonts = _ref.fonts;
    return function (element, _ref3, options) {
      var x = _ref3.x,
        y = _ref3.y,
        width = _ref3.width,
        height = _ref3.height,
        style = _ref3.style,
        viewBox = _ref3.viewBox;
      try {
        var _temp3 = function _temp3() {
          var _getTextFragments;
          // Render every text fragment using the div renderer (background etc)
          var renderDiv = DivRenderer({
            debug: debug,
            fonts: fonts
          });
          var _temp = _forOf$2((_getTextFragments = getTextFragments(element)) != null ? _getTextFragments : [], function (_ref2) {
            var rect = _ref2.rect;
            return Promise.resolve(renderDiv(element, {
              x: rect.x - viewBox.x,
              y: rect.y - viewBox.y,
              width: rect.width,
              height: rect.height,
              style: style,
              viewBox: viewBox
            }, options)).then(function (rendered) {
              if (rendered) g.appendChild(rendered);
            });
          });
          return _temp && _temp.then ? _temp.then(function () {
            return g;
          }) : g;
        };
        var g = $('g', null);

        // Render every child node as a span
        var renderSpan = SpanRenderer({
          debug: debug,
          fonts: fonts
        });
        var _temp2 = _forOf$2(element.childNodes, function (node) {
          var _appendChild = g.appendChild;
          return Promise.resolve(renderSpan(node, {
            x: x,
            y: y,
            width: width,
            height: height,
            style: style,
            viewBox: viewBox
          }, options)).then(function (_renderSpan) {
            _appendChild.call(g, _renderSpan);
          });
        });
        return Promise.resolve(_temp2 && _temp2.then ? _temp2.then(_temp3) : _temp3(_temp2));
      } catch (e) {
        return Promise.reject(e);
      }
    };
  };
  function _forOf$2(target, body, check) {
    if (typeof target[_iteratorSymbol$2] === "function") {
      var iterator = target[_iteratorSymbol$2](),
        step,
        pact,
        reject;
      function _cycle(result) {
        try {
          while (!(step = iterator.next()).done && (!check || !check())) {
            result = body(step.value);
            if (result && result.then) {
              if (_isSettledPact$2(result)) {
                result = result.v;
              } else {
                result.then(_cycle, reject || (reject = _settle$2.bind(null, pact = new _Pact$2(), 2)));
                return;
              }
            }
          }
          if (pact) {
            _settle$2(pact, 1, result);
          } else {
            pact = result;
          }
        } catch (e) {
          _settle$2(pact || (pact = new _Pact$2()), 2, e);
        }
      }
      _cycle();
      if (iterator.return) {
        var _fixup = function (value) {
          try {
            if (!step.done) {
              iterator.return();
            }
          } catch (e) {}
          return value;
        };
        if (pact && pact.then) {
          return pact.then(_fixup, function (e) {
            throw _fixup(e);
          });
        }
        _fixup();
      }
      return pact;
    }
    // No support for Symbol.iterator
    if (!("length" in target)) {
      throw new TypeError("Object is not iterable");
    }
    // Handle live collections properly
    var values = [];
    for (var i = 0; i < target.length; i++) {
      values.push(target[i]);
    }
    return _forTo$2(values, function (i) {
      return body(values[i]);
    }, check);
  }

  /* global FileReader, XMLSerializer, btoa, XMLHttpRequest */
  const _iteratorSymbol$1 = typeof Symbol !== "undefined" ? Symbol.iterator || (Symbol.iterator = Symbol("Symbol.iterator")) : "@@iterator";
  function _settle$1(pact, state, value) {
    if (!pact.s) {
      if (value instanceof _Pact$1) {
        if (value.s) {
          if (state & 1) {
            state = value.s;
          }
          value = value.v;
        } else {
          value.o = _settle$1.bind(null, pact, state);
          return;
        }
      }
      if (value && value.then) {
        value.then(_settle$1.bind(null, pact, state), _settle$1.bind(null, pact, 2));
        return;
      }
      pact.s = state;
      pact.v = value;
      var observer = pact.o;
      if (observer) {
        observer(pact);
      }
    }
  }
  var _Pact$1 = /*#__PURE__*/function () {
    function _Pact() {}
    _Pact.prototype.then = function (onFulfilled, onRejected) {
      var result = new _Pact();
      var state = this.s;
      if (state) {
        var callback = state & 1 ? onFulfilled : onRejected;
        if (callback) {
          try {
            _settle$1(result, 1, callback(this.v));
          } catch (e) {
            _settle$1(result, 2, e);
          }
          return result;
        } else {
          return this;
        }
      }
      this.o = function (_this) {
        try {
          var value = _this.v;
          if (_this.s & 1) {
            _settle$1(result, 1, onFulfilled ? onFulfilled(value) : value);
          } else if (onRejected) {
            _settle$1(result, 1, onRejected(value));
          } else {
            _settle$1(result, 2, value);
          }
        } catch (e) {
          _settle$1(result, 2, e);
        }
      };
      return result;
    };
    return _Pact;
  }();
  function _isSettledPact$1(thenable) {
    return thenable instanceof _Pact$1 && thenable.s & 1;
  }
  function _forTo$1(array, body, check) {
    var i = -1,
      pact,
      reject;
    function _cycle(result) {
      try {
        while (++i < array.length && (!check || !check())) {
          result = body(i);
          if (result && result.then) {
            if (_isSettledPact$1(result)) {
              result = result.v;
            } else {
              result.then(_cycle, reject || (reject = _settle$1.bind(null, pact = new _Pact$1(), 2)));
              return;
            }
          }
        }
        if (pact) {
          _settle$1(pact, 1, result);
        } else {
          pact = result;
        }
      } catch (e) {
        _settle$1(pact || (pact = new _Pact$1()), 2, e);
      }
    }
    _cycle();
    return pact;
  }
  function _forOf$1(target, body, check) {
    if (typeof target[_iteratorSymbol$1] === "function") {
      var _cycle = function _cycle(result) {
        try {
          while (!(step = iterator.next()).done && (!check || !check())) {
            result = body(step.value);
            if (result && result.then) {
              if (_isSettledPact$1(result)) {
                result = result.v;
              } else {
                result.then(_cycle, reject || (reject = _settle$1.bind(null, pact = new _Pact$1(), 2)));
                return;
              }
            }
          }
          if (pact) {
            _settle$1(pact, 1, result);
          } else {
            pact = result;
          }
        } catch (e) {
          _settle$1(pact || (pact = new _Pact$1()), 2, e);
        }
      };
      var iterator = target[_iteratorSymbol$1](),
        step,
        pact,
        reject;
      _cycle();
      if (iterator["return"]) {
        var _fixup = function _fixup(value) {
          try {
            if (!step.done) {
              iterator["return"]();
            }
          } catch (e) {}
          return value;
        };
        if (pact && pact.then) {
          return pact.then(_fixup, function (e) {
            throw _fixup(e);
          });
        }
        _fixup();
      }
      return pact;
    }
    // No support for Symbol.iterator
    if (!("length" in target)) {
      throw new TypeError("Object is not iterable");
    }
    // Handle live collections properly
    var values = [];
    for (var i = 0; i < target.length; i++) {
      values.push(target[i]);
    }
    return _forTo$1(values, function (i) {
      return body(values[i]);
    }, check);
  }
  var svg = (function (_ref) {
    var cache = _ref.cache;
    return function (element, _ref2, _temp5) {
      var x = _ref2.x,
        y = _ref2.y,
        width = _ref2.width,
        height = _ref2.height;
      var _ref3 = _temp5 === void 0 ? {} : _temp5,
        _ref3$rasterizeNested = _ref3.rasterizeNestedSVG,
        rasterizeNestedSVG = _ref3$rasterizeNested === void 0 ? true : _ref3$rasterizeNested;
      try {
        var _temp4 = function _temp4() {
          return rasterizeNestedSVG ? $('image', {
            x: x,
            y: y,
            width: width,
            height: height,
            href: 'data:image/svg+xml;base64,' + btoa(new XMLSerializer().serializeToString(element))
          }) : function () {
            var svg = $('svg', {
              x: x,
              y: y,
              width: width,
              height: height,
              viewbox: "0 0 " + width + " " + height
            });
            svg.innerHTML = element.innerHTML;
            return svg;
          }();
        };
        var _temp3 = _forOf$1(element.querySelectorAll('image[href]'), function (image) {
          function _temp2() {
            image.setAttribute('href', cache.get(src));
          }
          var src = image.getAttribute('href');
          var _temp = function () {
            if (!cache.has(src)) {
              // Fetch blob from image src
              return Promise.resolve(new Promise(function (resolve) {
                var request = new XMLHttpRequest();
                request.open('GET', src, true);
                request.responseType = 'blob';
                request.onload = function () {
                  return resolve(request.response);
                };
                request.send();
              })).then(function (blob) {
                // Convert blob to dataURL using the FileReader API
                return Promise.resolve(new Promise(function (resolve) {
                  var reader = new FileReader();
                  reader.onload = function (e) {
                    return resolve(e.target.result);
                  };
                  reader.readAsDataURL(blob);
                })).then(function (dataURL) {
                  // Cache dataURL
                  cache.set(src, dataURL);
                });
              });
            }
          }();
          return _temp && _temp.then ? _temp.then(_temp2) : _temp2(_temp);
        });
        // Convert all image to dataURL to maximizime compatibility
        return Promise.resolve(_temp3 && _temp3.then ? _temp3.then(_temp4) : _temp4(_temp3));
      } catch (e) {
        return Promise.reject(e);
      }
    };
  });

  var text = (function (_ref) {
    var debug = _ref.debug,
      fonts = _ref.fonts;
    return function (string, _ref2, _ref3) {
      var x = _ref2.x,
        y = _ref2.y,
        width = _ref2.width,
        height = _ref2.height,
        style = _ref2.style;
      var _ref3$splitText = _ref3.splitText,
        splitText = _ref3$splitText === void 0 ? false : _ref3$splitText;
      try {
        var line = function line(title, v, _temp) {
          var _ref4 = _temp === void 0 ? {} : _temp,
            _ref4$orientation = _ref4.orientation,
            orientation = _ref4$orientation === void 0 ? 'horizontal' : _ref4$orientation,
            _ref4$stroke = _ref4.stroke,
            stroke = _ref4$stroke === void 0 ? 'black' : _ref4$stroke;
          return debug && $('line', {
            title: title,
            'data-value': v,
            x1: orientation === 'horizontal' ? x : x + v,
            x2: orientation === 'horizontal' ? x + width : x + v,
            y1: orientation === 'horizontal' ? y + v : y,
            y2: orientation === 'horizontal' ? y + v : y + height,
            stroke: stroke,
            "class": 'debug'
          }, g);
        };
        if (!string) return Promise.resolve();
        var g = $('g', {
          "class": 'text-fragment'
        });

        // Find font
        var font = findFont(fonts, style);
        if (!font) throw new Error("Cannot find font '" + style.getPropertyValue('font-family') + " " + style.getPropertyValue('font-style') + " " + style.getPropertyValue('font-weight') + "'");

        // Extract CSS props
        var letterSpacing = style.getPropertyValue('letter-spacing');
        var fontSize = parseFloat(style.getPropertyValue('font-size'));

        // Compute metrics
        var baseline = getFontBaseline(font.opentype, fontSize, y);
        var leading = baseline - y;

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
        if (letterSpacing !== 'normal' || splitText) {
          var ls = letterSpacing === 'normal' ? 0 : parseFloat(letterSpacing);

          // Render letter by letter in case of non-default letter-spacing or explicit split
          for (var _iterator = _createForOfIteratorHelperLoose(string), _step; !(_step = _iterator()).done;) {
            var c = _step.value;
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
        return Promise.resolve(g);
      } catch (e) {
        return Promise.reject(e);
      }
    };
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

  const _iteratorSymbol = typeof Symbol !== "undefined" ? Symbol.iterator || (Symbol.iterator = Symbol("Symbol.iterator")) : "@@iterator";
  function _settle(pact, state, value) {
    if (!pact.s) {
      if (value instanceof _Pact) {
        if (value.s) {
          if (state & 1) {
            state = value.s;
          }
          value = value.v;
        } else {
          value.o = _settle.bind(null, pact, state);
          return;
        }
      }
      if (value && value.then) {
        value.then(_settle.bind(null, pact, state), _settle.bind(null, pact, 2));
        return;
      }
      pact.s = state;
      pact.v = value;
      var observer = pact.o;
      if (observer) {
        observer(pact);
      }
    }
  }
  var _Pact = /*#__PURE__*/function () {
    function _Pact() {}
    _Pact.prototype.then = function (onFulfilled, onRejected) {
      var result = new _Pact();
      var state = this.s;
      if (state) {
        var callback = state & 1 ? onFulfilled : onRejected;
        if (callback) {
          try {
            _settle(result, 1, callback(this.v));
          } catch (e) {
            _settle(result, 2, e);
          }
          return result;
        } else {
          return this;
        }
      }
      this.o = function (_this) {
        try {
          var value = _this.v;
          if (_this.s & 1) {
            _settle(result, 1, onFulfilled ? onFulfilled(value) : value);
          } else if (onRejected) {
            _settle(result, 1, onRejected(value));
          } else {
            _settle(result, 2, value);
          }
        } catch (e) {
          _settle(result, 2, e);
        }
      };
      return result;
    };
    return _Pact;
  }();
  function _isSettledPact(thenable) {
    return thenable instanceof _Pact && thenable.s & 1;
  }
  function _forTo(array, body, check) {
    var i = -1,
      pact,
      reject;
    function _cycle(result) {
      try {
        while (++i < array.length && (!check || !check())) {
          result = body(i);
          if (result && result.then) {
            if (_isSettledPact(result)) {
              result = result.v;
            } else {
              result.then(_cycle, reject || (reject = _settle.bind(null, pact = new _Pact(), 2)));
              return;
            }
          }
        }
        if (pact) {
          _settle(pact, 1, result);
        } else {
          pact = result;
        }
      } catch (e) {
        _settle(pact || (pact = new _Pact()), 2, e);
      }
    }
    _cycle();
    return pact;
  }
  function _forOf(target, body, check) {
    if (typeof target[_iteratorSymbol] === "function") {
      var _cycle = function _cycle(result) {
        try {
          while (!(step = iterator.next()).done && (!check || !check())) {
            result = body(step.value);
            if (result && result.then) {
              if (_isSettledPact(result)) {
                result = result.v;
              } else {
                result.then(_cycle, reject || (reject = _settle.bind(null, pact = new _Pact(), 2)));
                return;
              }
            }
          }
          if (pact) {
            _settle(pact, 1, result);
          } else {
            pact = result;
          }
        } catch (e) {
          _settle(pact || (pact = new _Pact()), 2, e);
        }
      };
      var iterator = target[_iteratorSymbol](),
        step,
        pact,
        reject;
      _cycle();
      if (iterator["return"]) {
        var _fixup = function _fixup(value) {
          try {
            if (!step.done) {
              iterator["return"]();
            }
          } catch (e) {}
          return value;
        };
        if (pact && pact.then) {
          return pact.then(_fixup, function (e) {
            throw _fixup(e);
          });
        }
        _fixup();
      }
      return pact;
    }
    // No support for Symbol.iterator
    if (!("length" in target)) {
      throw new TypeError("Object is not iterable");
    }
    // Handle live collections properly
    var values = [];
    for (var i = 0; i < target.length; i++) {
      values.push(target[i]);
    }
    return _forTo(values, function (i) {
      return body(values[i]);
    }, check);
  }
  function _catch(body, recover) {
    try {
      var result = body();
    } catch (e) {
      return recover(e);
    }
    if (result && result.then) {
      return result.then(void 0, recover);
    }
    return result;
  }
  function renderTextDecorationLayer(_ref) {
    var element = _ref.element,
      style = _ref.style,
      font = _ref.font,
      viewBox = _ref.viewBox,
      decoration = _ref.decoration,
      lines = _ref.lines;
    var selectedLines = decoration.lines.filter(function (line) {
      return lines.includes(line);
    });
    if (!selectedLines.length) return;
    var fontSize = parseFloat(style.getPropertyValue('font-size'));
    var g = $('g', {
      "class": 'text-decoration-layer'
    });
    for (var _iterator = _createForOfIteratorHelperLoose(getTextDecorationRects(element, style, font, fontSize)), _step; !(_step = _iterator()).done;) {
      var rect = _step.value;
      var rendered = renderTextDecoration({
        x: rect.x - viewBox.x,
        width: rect.width,
        baseline: getFontBaseline(font, fontSize, rect.y - viewBox.y),
        fontSize: fontSize,
        font: font,
        color: style.getPropertyValue('color'),
        decorations: [_extends({}, decoration, {
          lines: selectedLines
        })]
      });
      if (rendered) g.appendChild(rendered);
    }
    return g.children.length ? g : undefined;
  }
  function index (_temp) {
    var _ref2 = _temp === void 0 ? {} : _temp,
      _ref2$debug = _ref2.debug,
      debug = _ref2$debug === void 0 ? false : _ref2$debug,
      _ref2$ignore = _ref2.ignore,
      ignore = _ref2$ignore === void 0 ? '' : _ref2$ignore,
      _ref2$fonts = _ref2.fonts,
      fonts = _ref2$fonts === void 0 ? [] : _ref2$fonts;
    var cache = new Map();
    var detransformed = new Map();
    var fontFaces = [].concat(fonts);
    var declaredFontCount = fontFaces.length;
    var fontGeneration = 0;

    // Init curried renderers
    var renderers = {};
    for (var k in RENDERERS) {
      renderers[k] = RENDERERS[k]({
        debug: debug,
        fonts: fontFaces,
        cache: cache
      });
    }

    // Restore all removed transformation if any
    var cleanup = function cleanup() {
      for (var _iterator2 = _createForOfIteratorHelperLoose(detransformed), _step2; !(_step2 = _iterator2()).done;) {
        var _step2$value = _step2.value,
          element = _step2$value[0],
          transform = _step2$value[1];
        element.style.transform = transform;
        detransformed["delete"](element);
      }
    };
    return {
      get cache() {
        return cache;
      },
      cleanup: cleanup,
      // Parse FontData objects returned by the Local Font Access API
      addLocalFonts: function addLocalFonts(fontData) {
        try {
          var generation = fontGeneration;
          var identities = new Set(fontFaces.map(function (font) {
            var _font$postscriptName, _font$style, _font$weight;
            return (_font$postscriptName = font.postscriptName) != null ? _font$postscriptName : font.family + "\0" + ((_font$style = font.style) != null ? _font$style : 'normal') + "\0" + ((_font$weight = font.weight) != null ? _font$weight : '400');
          }));
          var pendingIdentities = new Set();
          var candidates = [];
          for (var _i = 0, _Array$from = Array.from(fontData != null ? fontData : []); _i < _Array$from.length; _i++) {
            var data = _Array$from[_i];
            var identity = data == null ? void 0 : data.postscriptName;
            if (identity && (identities.has(identity) || pendingIdentities.has(identity))) continue;
            if (identity) pendingIdentities.add(identity);
            candidates.push(data);
          }
          return Promise.resolve(loadLocalFonts(candidates)).then(function (loaded) {
            if (generation !== fontGeneration) {
              for (var _iterator3 = _createForOfIteratorHelperLoose(loaded), _step3; !(_step3 = _iterator3()).done;) {
                var font = _step3.value;
                delete font.opentype;
              }
              return [];
            }
            var liveIdentities = new Set(fontFaces.map(function (font) {
              var _font$postscriptName2, _font$style2, _font$weight2;
              return (_font$postscriptName2 = font.postscriptName) != null ? _font$postscriptName2 : font.family + "\0" + ((_font$style2 = font.style) != null ? _font$style2 : 'normal') + "\0" + ((_font$weight2 = font.weight) != null ? _font$weight2 : '400');
            }));
            var added = [];
            for (var _iterator4 = _createForOfIteratorHelperLoose(loaded), _step4; !(_step4 = _iterator4()).done;) {
              var _font$postscriptName3;
              var _font = _step4.value;
              var _identity = (_font$postscriptName3 = _font.postscriptName) != null ? _font$postscriptName3 : _font.family + "\0" + _font.style + "\0" + _font.weight;
              if (liveIdentities.has(_identity)) continue;
              liveIdentities.add(_identity);
              added.push(_font);
            }
            fontFaces.push.apply(fontFaces, added);
            return added;
          });
        } catch (e) {
          return Promise.reject(e);
        }
      },
      // Preload all fonts before resolving
      preload: function preload() {
        try {
          var _exit;
          var generation = fontGeneration;
          return Promise.resolve(_forOf(fontFaces, function (font) {
            if (font.opentype) return;
            return Promise.resolve(fetch(font.url)).then(function (response) {
              if (!response.ok) {
                throw new Error("Failed to load font '" + font.url + "': " + (response.status + " " + response.statusText));
              }
              return Promise.resolve(response.arrayBuffer()).then(function (_response$arrayBuffer) {
                var opentype = parseOpentypeFont(_response$arrayBuffer);
                if (generation !== fontGeneration) {
                  _exit = 1;
                  return;
                }
                font.opentype = opentype;
              });
            });
          }, function () {
            return _exit;
          }));
        } catch (e) {
          return Promise.reject(e);
        }
      },
      // Clear cache and delete all resources
      destroy: function destroy() {
        fontGeneration++;
        cache.clear();
        cleanup();
        for (var _iterator5 = _createForOfIteratorHelperLoose(fontFaces), _step5; !(_step5 = _iterator5()).done;) {
          var font = _step5.value;
          delete font.opentype;
        }
        fontFaces.length = declaredFontCount;
      },
      // Render the HTML container as a shadow SVG
      render: function render(root, options, transform) {
        if (options === void 0) {
          options = {};
        }
        try {
          cleanup();
          var viewBox = root.getBoundingClientRect();

          // Create the SVG container
          var svg = $('svg', {
            viewBox: "0 0 " + viewBox.width + " " + viewBox.height,
            width: viewBox.width,
            height: viewBox.height,
            preserveAspectRatio: 'none'
          });
          var defs = $('defs', null, svg);

          // Set context to root SVG.
          // Context will change during walk push/pop
          var Context = function () {
            var stack = [svg];
            var pop = function pop() {
              return stack.length > 0 && stack.pop();
            };
            var push = function push() {
              return stack.push($('g', null, lastOf(stack)));
            };
            return {
              pop: pop,
              push: push,
              get current() {
                return lastOf(stack);
              },
              apply: function apply(depth) {
                var deltaDepth = depth - (stack.length - 1);
                for (var i = 0; i < -deltaDepth; i++) pop();
                for (var _i2 = 0; _i2 < deltaDepth; _i2++) push();
              }
            };
          }();
          var foregroundDecorations = [];

          // Render every children
          return Promise.resolve(walk(root, function (element, depth, index) {
            try {
              var _renderers$element$ta;
              if (ignore && element !== root && element.matches(ignore)) return Promise.resolve();
              Context.apply(depth);

              // Extract geometric and style data from element
              var style = window.getComputedStyle(element);
              var matrix = element !== root && parseTransform(style.getPropertyValue('transform'));
              var opacity = style.getPropertyValue('opacity');
              var mixBlendMode = style.getPropertyValue('mix-blend-mode');
              var clipPath = style.getPropertyValue('clip-path');
              var overflow = style.getPropertyValue('overflow');
              var decoration = getTextDecoration(style);

              // Temporarily remove transformation to simplify coordinates calc
              if (matrix) {
                // WARNING this will cause issues with concurent renderings:
                // <renderer>#cleanup is called before to ensure purity
                detransformed.set(element, element.style.transform);
                // Keep a non-none identity transform so positioned descendants retain
                // the transformed element as their containing block.
                element.style.transform = 'matrix(1, 0, 0, 1, 0, 0)';
              }
              var _element$getBoundingC = element.getBoundingClientRect(),
                x = _element$getBoundingC.x,
                y = _element$getBoundingC.y,
                width = _element$getBoundingC.width,
                height = _element$getBoundingC.height;

              // Create a new context
              if (+opacity !== 1 || matrix || mixBlendMode !== 'normal' || overflow === 'hidden' || clipPath !== 'none' || decoration) Context.push();
              var elementContext = Context.current;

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
                  origin: style.getPropertyValue('transform-origin').split(' ').map(function (v) {
                    return parseFloat(v);
                  })
                }));
              }

              // Handle overflow: hidden
              if (overflow === 'hidden') {
                var _clipPath = $('clipPath', {
                  id: 'clip_' + uid.uid()
                }, defs, [$('rect', {
                  x: x - viewBox.x,
                  y: y - viewBox.y,
                  width: width,
                  height: height
                })]);
                Context.current.setAttribute('clip-path', "url(#" + _clipPath.id + ")");
              }

              // Handle CSS clip-path property
              if (clipPath !== 'none') {
                // WARNING: CSS clip-path implementation is not done yet on arnaudjuracek/svg-to-pdf
                Context.current.setAttribute('style', "clip-path: " + clipPath.replace(/"/g, "'"));
              }

              // Render element
              var render = (_renderers$element$ta = renderers[element.tagName]) != null ? _renderers$element$ta : renderers.div;
              return Promise.resolve(render(element, {
                x: x - viewBox.x,
                y: y - viewBox.y,
                width: width,
                height: height,
                style: style,
                viewBox: viewBox,
                defs: defs
              }, options)).then(function (rendered) {
                function _temp16() {
                  function _temp14() {
                    var _getTextFragments;
                    function _temp12() {
                      if (g.children.length) elementContext.appendChild(g);
                    }
                    // Render text nodes inside the element
                    var g = $('g', {
                      "class": 'text'
                    });
                    var textFragments = (_getTextFragments = getTextFragments(element)) != null ? _getTextFragments : [];
                    var _temp11 = _forOf(textFragments, function (_ref3) {
                      var rect = _ref3.rect,
                        fragment = _ref3.fragment;
                      var _temp10 = _catch(function () {
                        return Promise.resolve(renderers.text(fragment.textContent.trimEnd(), {
                          x: rect.x - viewBox.x,
                          y: rect.y - viewBox.y,
                          width: rect.width,
                          height: rect.height,
                          style: style
                        }, options)).then(function (text) {
                          function _temp9() {
                            if (text) g.appendChild(text);
                          }
                          var _temp8 = function () {
                            if (transform) return Promise.resolve(transform(element, text)).then(function (_transform4) {
                              text = _transform4;
                            });
                          }();
                          return _temp8 && _temp8.then ? _temp8.then(_temp9) : _temp9(_temp8);
                        });
                      }, function (error) {
                        // TODO[improve] error handling
                        console.warn(new Error("Rendering failed for the following text: '" + fragment.textContent + "'", {
                          cause: error
                        }));
                        console.warn(error);
                      });
                      if (_temp10 && _temp10.then) return _temp10.then(function () {});
                    });
                    return _temp11 && _temp11.then ? _temp11.then(_temp12) : _temp12(_temp11);
                  }
                  if (rendered) elementContext.appendChild(rendered);
                  var _temp13 = function () {
                    if (decoration) {
                      var _findFont;
                      var font = (_findFont = findFont(fontFaces, style)) == null ? void 0 : _findFont.opentype;
                      var _temp7 = function () {
                        if (font) {
                          var _temp6 = function _temp6() {
                            if (_below) elementContext.appendChild(_below);
                            if (_above) {
                              foregroundDecorations.push({
                                context: elementContext,
                                rendered: _above
                              });
                            }
                          };
                          var _below = renderTextDecorationLayer({
                            element: element,
                            style: style,
                            font: font,
                            viewBox: viewBox,
                            decoration: decoration,
                            lines: ['underline', 'overline']
                          });
                          var _above = renderTextDecorationLayer({
                            element: element,
                            style: style,
                            font: font,
                            viewBox: viewBox,
                            decoration: decoration,
                            lines: ['line-through']
                          });
                          var _temp5 = function () {
                            if (transform) {
                              var _temp4 = function _temp4() {
                                var _temp2 = function () {
                                  if (_above) return Promise.resolve(transform(element, _above)).then(function (_transform3) {
                                    _above = _transform3;
                                  });
                                }();
                                if (_temp2 && _temp2.then) return _temp2.then(function () {});
                              };
                              var _temp3 = function () {
                                if (_below) return Promise.resolve(transform(element, _below)).then(function (_transform2) {
                                  _below = _transform2;
                                });
                              }();
                              return _temp3 && _temp3.then ? _temp3.then(_temp4) : _temp4(_temp3);
                            }
                          }();
                          return _temp5 && _temp5.then ? _temp5.then(_temp6) : _temp6(_temp5);
                        }
                      }();
                      if (_temp7 && _temp7.then) return _temp7.then(function () {});
                    }
                  }();
                  return _temp13 && _temp13.then ? _temp13.then(_temp14) : _temp14(_temp13);
                }
                var _temp15 = function () {
                  if (transform) return Promise.resolve(transform(element, rendered)).then(function (_transform) {
                    rendered = _transform;
                  });
                }();
                return _temp15 && _temp15.then ? _temp15.then(_temp16) : _temp16(_temp15);
              });
            } catch (e) {
              return Promise.reject(e);
            }
          }, {
            sort: function sort(a, b) {
              var _a$zIndex, _b$zIndex;
              (_a$zIndex = a.zIndex) != null ? _a$zIndex : a.zIndex = getZIndex(a);
              (_b$zIndex = b.zIndex) != null ? _b$zIndex : b.zIndex = getZIndex(b);
              return a.zIndex - b.zIndex;
            }
          })).then(function () {
            for (var _i3 = 0, _foregroundDecoration = foregroundDecorations; _i3 < _foregroundDecoration.length; _i3++) {
              var _foregroundDecoration2 = _foregroundDecoration[_i3],
                context = _foregroundDecoration2.context,
                rendered = _foregroundDecoration2.rendered;
              context.appendChild(rendered);
            }
            cleanup();
            return svg;
          });
        } catch (e) {
          return Promise.reject(e);
        }
      }
    };
  }

  return index;

}));
//# sourceMappingURL=html-to-svg.umd.js.map
