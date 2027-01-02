// schema-sha256: 7254c7757fe7750e63e6cd17c3cb438a7827bdd7ed8c935fe666b695ff6c6795
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// node_modules/ajv/dist/runtime/ucs2length.js
var require_ucs2length = __commonJS({
  "node_modules/ajv/dist/runtime/ucs2length.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    function ucs2length(str) {
      const len = str.length;
      let length = 0;
      let pos = 0;
      let value;
      while (pos < len) {
        length++;
        value = str.charCodeAt(pos++);
        if (value >= 55296 && value <= 56319 && pos < len) {
          value = str.charCodeAt(pos);
          if ((value & 64512) === 56320)
            pos++;
        }
      }
      return length;
    }
    exports.default = ucs2length;
    ucs2length.code = 'require("ajv/dist/runtime/ucs2length").default';
  }
});

// node_modules/ajv-formats/dist/formats.js
var require_formats = __commonJS({
  "node_modules/ajv-formats/dist/formats.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.formatNames = exports.fastFormats = exports.fullFormats = void 0;
    function fmtDef(validate2, compare) {
      return { validate: validate2, compare };
    }
    exports.fullFormats = {
      // date: http://tools.ietf.org/html/rfc3339#section-5.6
      date: fmtDef(date, compareDate),
      // date-time: http://tools.ietf.org/html/rfc3339#section-5.6
      time: fmtDef(getTime(true), compareTime),
      "date-time": fmtDef(getDateTime(true), compareDateTime),
      "iso-time": fmtDef(getTime(), compareIsoTime),
      "iso-date-time": fmtDef(getDateTime(), compareIsoDateTime),
      // duration: https://tools.ietf.org/html/rfc3339#appendix-A
      duration: /^P(?!$)((\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+S)?)?|(\d+W)?)$/,
      uri,
      "uri-reference": /^(?:[a-z][a-z0-9+\-.]*:)?(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'"()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?(?:\?(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i,
      // uri-template: https://tools.ietf.org/html/rfc6570
      "uri-template": /^(?:(?:[^\x00-\x20"'<>%\\^`{|}]|%[0-9a-f]{2})|\{[+#./;?&=,!@|]?(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?(?:,(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?)*\})*$/i,
      // For the source: https://gist.github.com/dperini/729294
      // For test cases: https://mathiasbynens.be/demo/url-regex
      url: /^(?:https?|ftp):\/\/(?:\S+(?::\S*)?@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)(?:\.(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)*(?:\.(?:[a-z\u{00a1}-\u{ffff}]{2,})))(?::\d{2,5})?(?:\/[^\s]*)?$/iu,
      email: /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i,
      hostname: /^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[-0-9a-z]{0,61}[0-9a-z])?)*\.?$/i,
      // optimized https://www.safaribooksonline.com/library/view/regular-expressions-cookbook/9780596802837/ch07s16.html
      ipv4: /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/,
      ipv6: /^((([0-9a-f]{1,4}:){7}([0-9a-f]{1,4}|:))|(([0-9a-f]{1,4}:){6}(:[0-9a-f]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){5}(((:[0-9a-f]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){4}(((:[0-9a-f]{1,4}){1,3})|((:[0-9a-f]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){3}(((:[0-9a-f]{1,4}){1,4})|((:[0-9a-f]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){2}(((:[0-9a-f]{1,4}){1,5})|((:[0-9a-f]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){1}(((:[0-9a-f]{1,4}){1,6})|((:[0-9a-f]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-f]{1,4}){1,7})|((:[0-9a-f]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:)))$/i,
      regex,
      // uuid: http://tools.ietf.org/html/rfc4122
      uuid: /^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
      // JSON-pointer: https://tools.ietf.org/html/rfc6901
      // uri fragment: https://tools.ietf.org/html/rfc3986#appendix-A
      "json-pointer": /^(?:\/(?:[^~/]|~0|~1)*)*$/,
      "json-pointer-uri-fragment": /^#(?:\/(?:[a-z0-9_\-.!$&'()*+,;:=@]|%[0-9a-f]{2}|~0|~1)*)*$/i,
      // relative JSON-pointer: http://tools.ietf.org/html/draft-luff-relative-json-pointer-00
      "relative-json-pointer": /^(?:0|[1-9][0-9]*)(?:#|(?:\/(?:[^~/]|~0|~1)*)*)$/,
      // the following formats are used by the openapi specification: https://spec.openapis.org/oas/v3.0.0#data-types
      // byte: https://github.com/miguelmota/is-base64
      byte,
      // signed 32 bit integer
      int32: { type: "number", validate: validateInt32 },
      // signed 64 bit integer
      int64: { type: "number", validate: validateInt64 },
      // C-type float
      float: { type: "number", validate: validateNumber },
      // C-type double
      double: { type: "number", validate: validateNumber },
      // hint to the UI to hide input strings
      password: true,
      // unchecked string payload
      binary: true
    };
    exports.fastFormats = {
      ...exports.fullFormats,
      date: fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\d$/, compareDate),
      time: fmtDef(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, compareTime),
      "date-time": fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\dt(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, compareDateTime),
      "iso-time": fmtDef(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, compareIsoTime),
      "iso-date-time": fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\d[t\s](?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, compareIsoDateTime),
      // uri: https://github.com/mafintosh/is-my-json-valid/blob/master/formats.js
      uri: /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/)?[^\s]*$/i,
      "uri-reference": /^(?:(?:[a-z][a-z0-9+\-.]*:)?\/?\/)?(?:[^\\\s#][^\s#]*)?(?:#[^\\\s]*)?$/i,
      // email (sources from jsen validator):
      // http://stackoverflow.com/questions/201323/using-a-regular-expression-to-validate-an-email-address#answer-8829363
      // http://www.w3.org/TR/html5/forms.html#valid-e-mail-address (search for 'wilful violation')
      email: /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i
    };
    exports.formatNames = Object.keys(exports.fullFormats);
    function isLeapYear(year) {
      return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    }
    var DATE = /^(\d\d\d\d)-(\d\d)-(\d\d)$/;
    var DAYS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    function date(str) {
      const matches = DATE.exec(str);
      if (!matches)
        return false;
      const year = +matches[1];
      const month = +matches[2];
      const day = +matches[3];
      return month >= 1 && month <= 12 && day >= 1 && day <= (month === 2 && isLeapYear(year) ? 29 : DAYS[month]);
    }
    function compareDate(d1, d2) {
      if (!(d1 && d2))
        return void 0;
      if (d1 > d2)
        return 1;
      if (d1 < d2)
        return -1;
      return 0;
    }
    var TIME = /^(\d\d):(\d\d):(\d\d(?:\.\d+)?)(z|([+-])(\d\d)(?::?(\d\d))?)?$/i;
    function getTime(strictTimeZone) {
      return function time(str) {
        const matches = TIME.exec(str);
        if (!matches)
          return false;
        const hr = +matches[1];
        const min = +matches[2];
        const sec = +matches[3];
        const tz = matches[4];
        const tzSign = matches[5] === "-" ? -1 : 1;
        const tzH = +(matches[6] || 0);
        const tzM = +(matches[7] || 0);
        if (tzH > 23 || tzM > 59 || strictTimeZone && !tz)
          return false;
        if (hr <= 23 && min <= 59 && sec < 60)
          return true;
        const utcMin = min - tzM * tzSign;
        const utcHr = hr - tzH * tzSign - (utcMin < 0 ? 1 : 0);
        return (utcHr === 23 || utcHr === -1) && (utcMin === 59 || utcMin === -1) && sec < 61;
      };
    }
    function compareTime(s1, s2) {
      if (!(s1 && s2))
        return void 0;
      const t1 = (/* @__PURE__ */ new Date("2020-01-01T" + s1)).valueOf();
      const t2 = (/* @__PURE__ */ new Date("2020-01-01T" + s2)).valueOf();
      if (!(t1 && t2))
        return void 0;
      return t1 - t2;
    }
    function compareIsoTime(t1, t2) {
      if (!(t1 && t2))
        return void 0;
      const a1 = TIME.exec(t1);
      const a2 = TIME.exec(t2);
      if (!(a1 && a2))
        return void 0;
      t1 = a1[1] + a1[2] + a1[3];
      t2 = a2[1] + a2[2] + a2[3];
      if (t1 > t2)
        return 1;
      if (t1 < t2)
        return -1;
      return 0;
    }
    var DATE_TIME_SEPARATOR = /t|\s/i;
    function getDateTime(strictTimeZone) {
      const time = getTime(strictTimeZone);
      return function date_time(str) {
        const dateTime = str.split(DATE_TIME_SEPARATOR);
        return dateTime.length === 2 && date(dateTime[0]) && time(dateTime[1]);
      };
    }
    function compareDateTime(dt1, dt2) {
      if (!(dt1 && dt2))
        return void 0;
      const d1 = new Date(dt1).valueOf();
      const d2 = new Date(dt2).valueOf();
      if (!(d1 && d2))
        return void 0;
      return d1 - d2;
    }
    function compareIsoDateTime(dt1, dt2) {
      if (!(dt1 && dt2))
        return void 0;
      const [d1, t1] = dt1.split(DATE_TIME_SEPARATOR);
      const [d2, t2] = dt2.split(DATE_TIME_SEPARATOR);
      const res = compareDate(d1, d2);
      if (res === void 0)
        return void 0;
      return res || compareTime(t1, t2);
    }
    var NOT_URI_FRAGMENT = /\/|:/;
    var URI = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i;
    function uri(str) {
      return NOT_URI_FRAGMENT.test(str) && URI.test(str);
    }
    var BYTE = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/gm;
    function byte(str) {
      BYTE.lastIndex = 0;
      return BYTE.test(str);
    }
    var MIN_INT32 = -(2 ** 31);
    var MAX_INT32 = 2 ** 31 - 1;
    function validateInt32(value) {
      return Number.isInteger(value) && value <= MAX_INT32 && value >= MIN_INT32;
    }
    function validateInt64(value) {
      return Number.isInteger(value);
    }
    function validateNumber() {
      return true;
    }
    var Z_ANCHOR = /[^\\]\\Z/;
    function regex(str) {
      if (Z_ANCHOR.test(str))
        return false;
      try {
        new RegExp(str);
        return true;
      } catch (e) {
        return false;
      }
    }
  }
});

var validate = validate20;
var in_default = validate20;
var schema31 = { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "./schema.json", "title": "UXcamp Europe sharepic generator \u2014 year config", "description": "Event-year configuration. Maintainers change the sharepic only through this file and the assets/<year>/ folder. Every field has a description \u2014 hover it in the GitHub web editor or VS Code. Run `node scripts/check-config.mjs` before committing.", "type": "object", "additionalProperties": false, "required": ["event", "phase", "phases", "features", "caption", "brand", "images", "formats"], "properties": { "$schema": { "type": "string", "description": "Points to the JSON Schema that validates this file in editors. Keep as ./schema.json.", "examples": ["./schema.json"] }, "defaultFormat": { "type": "string", "enum": ["portrait", "square", "story", "landscape", "avatar"], "description": "Format selected when the app opens. Must be an enabled format.", "examples": ["portrait"] }, "event": { "type": "object", "additionalProperties": false, "required": ["name", "url", "hashtag", "hashtags"], "description": "Event identity used in copy and captions.", "properties": { "name": { "type": "string", "minLength": 2, "description": "Event name as it appears in copy.", "examples": ["UXcamp Europe"] }, "year": { "type": "integer", "minimum": 2020, "maximum": 2100, "description": "Optional. Event year; also the assets/<year>/ folder name. Derived from startDate when you set the dates; required without them.", "examples": [2027] }, "dateLine": { "type": "string", "description": "Optional. One-line date and place for the UI and captions. Built from startDate, endDate and place when omitted; required without the dates.", "examples": ["May 15\u201316, 2027, Berlin"] }, "startDate": { "type": "string", "format": "date", "description": "First day of the event (YYYY-MM-DD). With endDate it gives the year, the date line and the phase switch times.", "examples": ["2027-05-15"] }, "endDate": { "type": "string", "format": "date", "description": "Last day of the event (YYYY-MM-DD); the same as startDate for a one-day event.", "examples": ["2027-05-16"] }, "place": { "type": "string", "minLength": 1, "description": "Optional. City, added to the derived date line.", "examples": ["Berlin"] }, "url": { "type": "string", "description": "Event website used in captions; protocol optional.", "examples": ["uxcampeurope.org"] }, "hashtag": { "type": "string", "pattern": "^#([A-Za-z0-9]|\\{yy\\})+$", "description": "Primary (year) hashtag. {yy} becomes the two-digit year.", "examples": ["#uxce{yy}"] }, "hashtags": { "type": "array", "minItems": 1, "maxItems": 6, "items": { "type": "string", "pattern": "^#([A-Za-z0-9]|\\{yy\\})+$", "description": "A hashtag including the #. {yy} becomes the two-digit year.", "examples": ["#uxce{yy}"] }, "description": "Hashtags used in captions, primary first.", "examples": [["#uxce{yy}", "#uxcampeurope"]] } } }, "phase": { "type": "object", "additionalProperties": false, "required": ["mode"], "description": "How the active phase is determined.", "properties": { "mode": { "type": "string", "enum": ["auto", "pre", "live", "post"], "description": '"auto": switch by the dates in phase.auto, or derived from event.startDate and event.endDate when phase.auto is omitted. Manual values force a phase \u2014 set "post" once the event is over. ?phase= in the URL overrides everything, for testing only.', "examples": ["auto"] }, "auto": { "type": "object", "additionalProperties": false, "required": ["liveStart", "postStart"], "description": 'Optional. Switch times for mode "auto" (ignored otherwise). Derived from event.startDate/endDate when omitted; required without them. Before liveStart \u2192 pre; liveStart to postStart \u2192 live; from postStart \u2192 post.', "properties": { "liveStart": { "type": "string", "format": "date-time", "description": "ISO 8601 timestamp with timezone offset (Berlin summer time is +02:00).", "examples": ["2027-05-14T17:00:00+02:00"] }, "postStart": { "type": "string", "format": "date-time", "description": "ISO 8601 timestamp with timezone offset.", "examples": ["2027-05-16T17:00:00+02:00"] } } } } }, "phases": { "type": "object", "additionalProperties": false, "required": ["pre", "live", "post"], "description": "Per-phase content. The active phase comes from `phase` (or ?phase= for testing).", "properties": { "pre": { "$ref": "#/$defs/phaseConfig", "description": "Before the event: from deploy until phase.auto.liveStart." }, "live": { "$ref": "#/$defs/phaseConfig", "description": "During the event." }, "post": { "$ref": "#/$defs/phaseConfig", "description": "After the event (recap)." } } }, "features": { "$ref": "#/$defs/featureToggles" }, "caption": { "type": "object", "additionalProperties": false, "required": ["template"], "description": "Caption offered for copying when features.caption is on.", "properties": { "template": { "type": "string", "minLength": 4, "description": "Placeholders: {tagline}, {eventName}, {eventYear}, {eventDateLine}, {hashtags}, {url}.", "examples": ["{tagline} {eventName} {eventYear} \u2014 {hashtags} \xB7 {url}"] } } }, "site": { "type": "object", "additionalProperties": false, "description": 'Optional website links for the header logo and the footer. Each link is optional; a missing one is simply not shown. Without this block the footer shows only "A tool by <event name>".', "properties": { "homeUrl": { "$ref": "#/$defs/httpsUrl", "description": "Organizer website. The header logo links here and its host is shown in the footer.", "examples": ["https://www.uxcampeurope.org/"] }, "legalNoticeUrl": { "$ref": "#/$defs/httpsUrl", "description": 'Legal notice (Impressum) page. Footer item "Legal notice".', "examples": ["https://www.uxcampeurope.org/legal-notice"] }, "privacyUrl": { "$ref": "#/$defs/httpsUrl", "description": 'Privacy policy page. Footer item "Privacy policy".', "examples": ["https://www.uxcampeurope.org/privacy"] } } }, "brand": { "type": "object", "additionalProperties": false, "required": ["logo", "colors", "fonts", "variants"], "description": "Logo, fonts, color tokens and optional variants.", "properties": { "logo": { "$ref": "#/$defs/filePath", "description": "Logo file drawn into each format's logo box (SVG preferred, PNG works). Per year: lives in assets/<year>/.", "examples": ["assets/2027/logo.png"] }, "logoColor": { "type": "string", "description": "Optional. Name of a brand.colors token. The picture draws the (single-colour) logo tinted with that color (or onAccent: white, or ink on a very light accent); unset draws the logo as it is. Use it when the logo file is white or the wrong color for the picture background.", "examples": ["ink"] }, "colors": { "type": "object", "minProperties": 1, "additionalProperties": { "$ref": "#/$defs/hexColor" }, "description": "Named color tokens. Text boxes reference them by name (their color field), so a rebrand never touches layout.", "examples": [{ "ink": "#141414", "paper": "#FAF7F2", "accent": "#FF4D2E" }] }, "fonts": { "type": "array", "minItems": 1, "items": { "$ref": "#/$defs/font" }, "description": "Self-hosted WOFF2 fonts. The first entry is the heading font and the default for picture text; the page body uses the family of the second entry (or the first if there is only one). Fonts are the same every year, so files live under assets/shared/fonts/ (check the license before adding).", "examples": [[{ "family": "Mulish", "file": "assets/shared/fonts/mulish-latin-900-normal.woff2", "weight": 900 }]] }, "variants": { "type": "array", "minItems": 1, "items": { "$ref": "#/$defs/variant" }, "description": "Mask/color variants offered when features.variants is on. Keep at least one default variant even while the feature is off.", "examples": [[{ "id": "default", "label": "Default" }]] } } }, "images": { "type": "array", "minItems": 1, "maxItems": 9, "description": "Organizer photos offered in the picker (attendees can always upload their own).", "items": { "type": "object", "additionalProperties": false, "required": ["id", "label", "file", "alt"], "properties": { "id": { "type": "string", "pattern": "^[a-z][a-zA-Z0-9]*$", "description": "Stable id; referenced by phases.*.defaultImage.", "examples": ["sketching"] }, "label": { "type": "string", "description": "Short label in the photo picker.", "examples": ["Sketching"] }, "file": { "$ref": "#/$defs/filePath", "description": "Photo file (JPEG recommended).", "examples": ["assets/2027/photos/sketching.jpg"] }, "alt": { "type": "string", "minLength": 8, "description": "Alt text describing the photo (accessibility and the caption block).", "examples": ["Attendees sketching ideas on paper around a table"] } } } }, "formats": { "type": "object", "additionalProperties": false, "required": ["portrait", "square", "story"], "propertyNames": { "pattern": "^(portrait|square|story|landscape|avatar)$" }, "description": 'Output formats. Keep disabled formats fully configured so a maintainer can enable one by flipping "enabled" to true.', "properties": { "portrait": { "$ref": "#/$defs/fullFormat", "description": "1080\xD71350 (4:5) \u2014 the default for Instagram and LinkedIn feeds." }, "square": { "$ref": "#/$defs/fullFormat", "description": "1080\xD71080 square." }, "story": { "$ref": "#/$defs/fullFormat", "description": "1080\xD71920 story. Keep every box at least 250 px away from top and bottom (Instagram overlays UI there)." }, "landscape": { "$ref": "#/$defs/fullFormat", "description": "1200\xD7627 landscape for link previews (off by default)." }, "avatar": { "$ref": "#/$defs/avatarFormat", "description": "Square avatar; its mask draws the brand ring (off by default)." } } } }, "$defs": { "phaseConfig": { "type": "object", "additionalProperties": false, "required": ["defaultImage", "taglines"], "properties": { "headline": { "type": "string", "minLength": 4, "description": "Optional headline drawn in the headline box during this phase. Remove it and the picture reads tagline \u2192 logo; add it back and the line returns \u2014 each format keeps its headline box.", "examples": ["See you at UXcamp Europe 2027"] }, "defaultImage": { "type": "string", "description": "id of the image (images[].id) preselected in this phase.", "examples": ["sketching"] }, "taglines": { "type": "array", "minItems": 1, "maxItems": 12, "items": { "type": "string", "minLength": 2, "description": `One tagline choice, e.g. "I'll be pitching at".`, "examples": ["I'll be pitching at"] }, "description": "Tagline choices offered during this phase.", "examples": [["I'll be pitching at", "Can't wait for"]] }, "features": { "$ref": "#/$defs/featureOverrides" } } }, "featureToggles": { "type": "object", "additionalProperties": false, "required": ["ownName", "roleCompany", "sessionTitle", "customTagline", "variants", "caption"], "description": "Optional features. All off = the simplest three-step flow. When off, a feature must not appear anywhere in the core flow.", "properties": { "gridOverlay": { "type": "boolean", "description": "Show the dashed 3:4 profile-grid lines and their caption on the portrait preview. Off by default.", "examples": [false] }, "stickyPreview": { "type": "boolean", "description": "Keep the poster preview in view while the page scrolls (pinned on phones, sticky beside the controls on desktop). Global only, no per-phase value. Off by default.", "examples": [false] }, "organizerCrop": { "type": "boolean", "description": "Allow cropping (drag, pinch, zoom slider, keys) on organizer photos. Off by default: organizer photos keep the default cover crop; an uploaded photo always gets the crop controls.", "examples": [false] }, "ownName": { "type": "boolean", "description": `Optional "your name" input, drawn in each format's name box.`, "examples": [false] }, "roleCompany": { "type": "boolean", "description": "Optional role/company input, drawn in the role box.", "examples": [false] }, "sessionTitle": { "type": "boolean", "description": "Optional session-title input, drawn in the sessionTitle box.", "examples": [false] }, "customTagline": { "type": "boolean", "description": "Allow writing a free-text tagline instead of picking one.", "examples": [false] }, "variants": { "type": "boolean", "description": "Offer the mask/color variants from brand.variants.", "examples": [false] }, "caption": { "type": "boolean", "description": "Show a ready-to-paste caption and alt text block.", "examples": [false] } } }, "featureOverrides": { "type": "object", "additionalProperties": false, "description": "Per-phase overrides of the global feature toggles; keys you omit fall back to the global value.", "properties": { "ownName": { "type": "boolean", "description": "ownName in this phase only.", "examples": [true] }, "roleCompany": { "type": "boolean", "description": "roleCompany in this phase only.", "examples": [false] }, "sessionTitle": { "type": "boolean", "description": "sessionTitle in this phase only.", "examples": [false] }, "customTagline": { "type": "boolean", "description": "customTagline in this phase only.", "examples": [false] }, "variants": { "type": "boolean", "description": "variants in this phase only.", "examples": [false] }, "caption": { "type": "boolean", "description": "caption in this phase only.", "examples": [false] } } }, "format": { "type": "object", "additionalProperties": false, "required": ["enabled", "width", "height", "export", "photo"], "properties": { "enabled": { "type": "boolean", "description": "Offer this format in the UI and preview when true.", "examples": [true] }, "width": { "type": "integer", "minimum": 200, "maximum": 4096, "description": "Canvas width in px.", "examples": [1080] }, "height": { "type": "integer", "minimum": 200, "maximum": 4096, "description": "Canvas height in px.", "examples": [1350] }, "export": { "$ref": "#/$defs/exportSettings" }, "mask": { "$ref": "#/$defs/filePath", "description": "Optional. Full-canvas PNG overlay with a transparent window where the photo shows. Without it nothing is drawn over the photo.", "examples": ["assets/2027/masks/portrait.png"] }, "background": { "type": "string", "minLength": 2, "description": "Optional. Name of a brand.colors token that fills the whole canvas before the photo. Unset = paper.", "examples": ["accent"] }, "photo": { "$ref": "#/$defs/photoBox", "description": "Photo window; must match the mask's transparent area.", "examples": [{ "x": 0, "y": 0, "width": 1080, "height": 1e3 }] }, "tagline": { "$ref": "#/$defs/textBox", "description": "Box for the chosen tagline." }, "headline": { "$ref": "#/$defs/textBox", "description": "Box for the phase headline." }, "logo": { "$ref": "#/$defs/logoBox", "description": "Logo placement." }, "name": { "$ref": "#/$defs/textBox", "description": "Box for the ownName feature. The config check requires it when the feature is on." }, "role": { "$ref": "#/$defs/textBox", "description": "Box for the roleCompany feature (required when the feature is on)." }, "sessionTitle": { "$ref": "#/$defs/textBox", "description": "Box for the sessionTitle feature (required when the feature is on)." } } }, "fullFormat": { "type": "object", "allOf": [{ "$ref": "#/$defs/format" }], "required": ["tagline", "headline", "logo"], "description": "Format with tagline, headline and logo boxes." }, "avatarFormat": { "type": "object", "allOf": [{ "$ref": "#/$defs/format" }], "required": ["logo"], "description": "Avatar format: photo, ring mask and logo only." }, "photoBox": { "type": "object", "additionalProperties": false, "required": ["x", "y", "width", "height"], "description": "Rectangle the photo fills (cover-crop; the user pans and zooms inside it).", "properties": { "x": { "type": "integer", "minimum": 0, "description": "Left edge in px from the canvas left.", "examples": [0] }, "y": { "type": "integer", "minimum": 0, "description": "Top edge in px from the canvas top.", "examples": [0] }, "width": { "type": "integer", "minimum": 1, "description": "Window width in px.", "examples": [1080] }, "height": { "type": "integer", "minimum": 1, "description": "Window height in px.", "examples": [1e3] } } }, "textBox": { "type": "object", "additionalProperties": false, "required": ["x", "y", "width", "height", "fontSize", "color"], "description": "Text box; autofit shrinks the font from fontSize[0] down to fontSize[1] until the text fits.", "properties": { "x": { "type": "integer", "minimum": 0, "description": "Left edge in px from the canvas left.", "examples": [64] }, "y": { "type": "integer", "minimum": 0, "description": "Top edge in px from the canvas top.", "examples": [1020] }, "width": { "type": "integer", "minimum": 1, "description": "Box width in px.", "examples": [952] }, "height": { "type": "integer", "minimum": 1, "description": "Box height in px.", "examples": [130] }, "fontSize": { "type": "array", "minItems": 2, "maxItems": 2, "items": { "type": "integer", "minimum": 8, "maximum": 400, "description": "A font size in px." }, "description": "[max, min] font size in px.", "examples": [[64, 40]] }, "color": { "type": "string", "minLength": 2, "description": "Color token name from brand.colors, or the reserved name onAccent (white, or ink when white on accent would be below 2:1).", "examples": ["ink"] }, "family": { "type": "string", "description": "Font family from brand.fonts; omit to use the first font.", "examples": ["Inter"] }, "align": { "type": "string", "enum": ["left", "center", "right"], "description": "Horizontal alignment inside the box.", "examples": ["left"] }, "transform": { "type": "string", "enum": ["uppercase"], "description": "Optional. Only the picture shows the text in capitals; the config and the page keep normal spelling.", "examples": ["uppercase"] }, "lineHeight": { "type": "number", "minimum": 0.8, "maximum": 2, "description": "Line-height multiplier.", "examples": [1.15] } } }, "logoBox": { "type": "object", "additionalProperties": false, "required": ["x", "y", "width", "height"], "description": "Logo area; the logo is drawn contained (aspect ratio kept).", "properties": { "x": { "type": "integer", "minimum": 0, "description": "Left edge in px from the canvas left.", "examples": [820] }, "y": { "type": "integer", "minimum": 0, "description": "Top edge in px from the canvas top.", "examples": [1160] }, "width": { "type": "integer", "minimum": 1, "description": "Box width in px.", "examples": [196] }, "height": { "type": "integer", "minimum": 1, "description": "Box height in px.", "examples": [80] } } }, "exportSettings": { "type": "object", "additionalProperties": false, "required": ["mimeType"], "description": "Export settings for this format.", "properties": { "mimeType": { "type": "string", "enum": ["image/jpeg", "image/png"], "description": "JPEG for photo-based images (smaller files); PNG only for graphics-only formats.", "examples": ["image/jpeg"] }, "quality": { "type": "number", "exclusiveMinimum": 0.5, "maximum": 1, "description": "JPEG quality; ignored for PNG.", "examples": [0.9] } } }, "font": { "type": "object", "additionalProperties": false, "required": ["family", "file", "weight"], "properties": { "family": { "type": "string", "minLength": 2, "description": "Family name; text boxes select it via their family field.", "examples": ["Inter"] }, "file": { "$ref": "#/$defs/filePath", "description": "WOFF2 file, normally under assets/shared/fonts/ (fonts are the same every year).", "examples": ["assets/shared/fonts/poppins-latin-500-normal.woff2"] }, "weight": { "type": "integer", "minimum": 100, "maximum": 900, "description": "CSS font weight for this file (400 regular, 700 bold).", "examples": [700] } } }, "variant": { "type": "object", "additionalProperties": false, "required": ["id", "label"], "properties": { "id": { "type": "string", "pattern": "^[a-z][a-zA-Z0-9]*$", "description": "Stable variant id.", "examples": ["default"] }, "label": { "type": "string", "description": "Label shown in the variant picker.", "examples": ["Default"] }, "maskOverrides": { "type": "object", "minProperties": 1, "additionalProperties": { "$ref": "#/$defs/filePath" }, "description": "Per-format mask file overrides, keyed by format name (portrait, square, \u2026).", "examples": [{ "portrait": "assets/2027/masks/portrait-invert.png" }] }, "colorOverrides": { "type": "object", "minProperties": 1, "additionalProperties": { "$ref": "#/$defs/hexColor" }, "description": "Color token overrides for this variant, keyed by token name.", "examples": [{ "ink": "#FFFFFF" }] } } }, "httpsUrl": { "type": "string", "pattern": "^https://[^\\s]+$", "description": "Absolute https:// link." }, "filePath": { "type": "string", "pattern": "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$", "description": "Path relative to the repo root, inside assets/<year>/ (changes every year) or assets/shared/ (same every year, e.g. fonts). Must exist \u2014 the config check verifies it.", "examples": ["assets/2027/logo.png", "assets/shared/fonts/poppins-latin-500-normal.woff2"] }, "hexColor": { "type": "string", "pattern": "^#[0-9a-fA-F]{6}$", "description": "Hex color, 6 digits.", "examples": ["#FF4D2E"] } } };
var schema34 = { "type": "object", "additionalProperties": false, "required": ["ownName", "roleCompany", "sessionTitle", "customTagline", "variants", "caption"], "description": "Optional features. All off = the simplest three-step flow. When off, a feature must not appear anywhere in the core flow.", "properties": { "gridOverlay": { "type": "boolean", "description": "Show the dashed 3:4 profile-grid lines and their caption on the portrait preview. Off by default.", "examples": [false] }, "stickyPreview": { "type": "boolean", "description": "Keep the poster preview in view while the page scrolls (pinned on phones, sticky beside the controls on desktop). Global only, no per-phase value. Off by default.", "examples": [false] }, "organizerCrop": { "type": "boolean", "description": "Allow cropping (drag, pinch, zoom slider, keys) on organizer photos. Off by default: organizer photos keep the default cover crop; an uploaded photo always gets the crop controls.", "examples": [false] }, "ownName": { "type": "boolean", "description": `Optional "your name" input, drawn in each format's name box.`, "examples": [false] }, "roleCompany": { "type": "boolean", "description": "Optional role/company input, drawn in the role box.", "examples": [false] }, "sessionTitle": { "type": "boolean", "description": "Optional session-title input, drawn in the sessionTitle box.", "examples": [false] }, "customTagline": { "type": "boolean", "description": "Allow writing a free-text tagline instead of picking one.", "examples": [false] }, "variants": { "type": "boolean", "description": "Offer the mask/color variants from brand.variants.", "examples": [false] }, "caption": { "type": "boolean", "description": "Show a ready-to-paste caption and alt text block.", "examples": [false] } } };
var func1 = Object.prototype.hasOwnProperty;
var func3 = require_ucs2length().default;
var formats0 = require_formats().fullFormats.date;
var formats4 = require_formats().fullFormats["date-time"];
var pattern4 = new RegExp("^#([A-Za-z0-9]|\\{yy\\})+$", "u");
var pattern6 = new RegExp("^https://[^\\s]+$", "u");
var pattern9 = new RegExp("^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$", "u");
var pattern10 = new RegExp("^#[0-9a-fA-F]{6}$", "u");
var pattern12 = new RegExp("^[a-z][a-zA-Z0-9]*$", "u");
var pattern17 = new RegExp("^(portrait|square|story|landscape|avatar)$", "u");
function validate21(data, { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate21.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = void 0;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = void 0;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.defaultImage === void 0) {
      const err0 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "defaultImage" }, message: "must have required property 'defaultImage'" };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.taglines === void 0) {
      const err1 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "taglines" }, message: "must have required property 'taglines'" };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(key0 === "headline" || key0 === "defaultImage" || key0 === "taglines" || key0 === "features")) {
        const err2 = { instancePath, schemaPath: "#/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key0 }, message: "must NOT have additional properties" };
        if (vErrors === null) {
          vErrors = [err2];
        } else {
          vErrors.push(err2);
        }
        errors++;
      }
    }
    if (data.headline !== void 0) {
      let data0 = data.headline;
      if (typeof data0 === "string") {
        if (func3(data0) < 4) {
          const err3 = { instancePath: instancePath + "/headline", schemaPath: "#/properties/headline/minLength", keyword: "minLength", params: { limit: 4 }, message: "must NOT have fewer than 4 characters" };
          if (vErrors === null) {
            vErrors = [err3];
          } else {
            vErrors.push(err3);
          }
          errors++;
        }
      } else {
        const err4 = { instancePath: instancePath + "/headline", schemaPath: "#/properties/headline/type", keyword: "type", params: { type: "string" }, message: "must be string" };
        if (vErrors === null) {
          vErrors = [err4];
        } else {
          vErrors.push(err4);
        }
        errors++;
      }
    }
    if (data.defaultImage !== void 0) {
      if (typeof data.defaultImage !== "string") {
        const err5 = { instancePath: instancePath + "/defaultImage", schemaPath: "#/properties/defaultImage/type", keyword: "type", params: { type: "string" }, message: "must be string" };
        if (vErrors === null) {
          vErrors = [err5];
        } else {
          vErrors.push(err5);
        }
        errors++;
      }
    }
    if (data.taglines !== void 0) {
      let data2 = data.taglines;
      if (Array.isArray(data2)) {
        if (data2.length > 12) {
          const err6 = { instancePath: instancePath + "/taglines", schemaPath: "#/properties/taglines/maxItems", keyword: "maxItems", params: { limit: 12 }, message: "must NOT have more than 12 items" };
          if (vErrors === null) {
            vErrors = [err6];
          } else {
            vErrors.push(err6);
          }
          errors++;
        }
        if (data2.length < 1) {
          const err7 = { instancePath: instancePath + "/taglines", schemaPath: "#/properties/taglines/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" };
          if (vErrors === null) {
            vErrors = [err7];
          } else {
            vErrors.push(err7);
          }
          errors++;
        }
        const len0 = data2.length;
        for (let i0 = 0; i0 < len0; i0++) {
          let data3 = data2[i0];
          if (typeof data3 === "string") {
            if (func3(data3) < 2) {
              const err8 = { instancePath: instancePath + "/taglines/" + i0, schemaPath: "#/properties/taglines/items/minLength", keyword: "minLength", params: { limit: 2 }, message: "must NOT have fewer than 2 characters" };
              if (vErrors === null) {
                vErrors = [err8];
              } else {
                vErrors.push(err8);
              }
              errors++;
            }
          } else {
            const err9 = { instancePath: instancePath + "/taglines/" + i0, schemaPath: "#/properties/taglines/items/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err9];
            } else {
              vErrors.push(err9);
            }
            errors++;
          }
        }
      } else {
        const err10 = { instancePath: instancePath + "/taglines", schemaPath: "#/properties/taglines/type", keyword: "type", params: { type: "array" }, message: "must be array" };
        if (vErrors === null) {
          vErrors = [err10];
        } else {
          vErrors.push(err10);
        }
        errors++;
      }
    }
    if (data.features !== void 0) {
      let data4 = data.features;
      if (data4 && typeof data4 == "object" && !Array.isArray(data4)) {
        for (const key1 in data4) {
          if (!(key1 === "ownName" || key1 === "roleCompany" || key1 === "sessionTitle" || key1 === "customTagline" || key1 === "variants" || key1 === "caption")) {
            const err11 = { instancePath: instancePath + "/features", schemaPath: "#/$defs/featureOverrides/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key1 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err11];
            } else {
              vErrors.push(err11);
            }
            errors++;
          }
        }
        if (data4.ownName !== void 0) {
          if (typeof data4.ownName !== "boolean") {
            const err12 = { instancePath: instancePath + "/features/ownName", schemaPath: "#/$defs/featureOverrides/properties/ownName/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err12];
            } else {
              vErrors.push(err12);
            }
            errors++;
          }
        }
        if (data4.roleCompany !== void 0) {
          if (typeof data4.roleCompany !== "boolean") {
            const err13 = { instancePath: instancePath + "/features/roleCompany", schemaPath: "#/$defs/featureOverrides/properties/roleCompany/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err13];
            } else {
              vErrors.push(err13);
            }
            errors++;
          }
        }
        if (data4.sessionTitle !== void 0) {
          if (typeof data4.sessionTitle !== "boolean") {
            const err14 = { instancePath: instancePath + "/features/sessionTitle", schemaPath: "#/$defs/featureOverrides/properties/sessionTitle/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err14];
            } else {
              vErrors.push(err14);
            }
            errors++;
          }
        }
        if (data4.customTagline !== void 0) {
          if (typeof data4.customTagline !== "boolean") {
            const err15 = { instancePath: instancePath + "/features/customTagline", schemaPath: "#/$defs/featureOverrides/properties/customTagline/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err15];
            } else {
              vErrors.push(err15);
            }
            errors++;
          }
        }
        if (data4.variants !== void 0) {
          if (typeof data4.variants !== "boolean") {
            const err16 = { instancePath: instancePath + "/features/variants", schemaPath: "#/$defs/featureOverrides/properties/variants/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err16];
            } else {
              vErrors.push(err16);
            }
            errors++;
          }
        }
        if (data4.caption !== void 0) {
          if (typeof data4.caption !== "boolean") {
            const err17 = { instancePath: instancePath + "/features/caption", schemaPath: "#/$defs/featureOverrides/properties/caption/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err17];
            } else {
              vErrors.push(err17);
            }
            errors++;
          }
        }
      } else {
        const err18 = { instancePath: instancePath + "/features", schemaPath: "#/$defs/featureOverrides/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err18];
        } else {
          vErrors.push(err18);
        }
        errors++;
      }
    }
  } else {
    const err19 = { instancePath, schemaPath: "#/type", keyword: "type", params: { type: "object" }, message: "must be object" };
    if (vErrors === null) {
      vErrors = [err19];
    } else {
      vErrors.push(err19);
    }
    errors++;
  }
  validate21.errors = vErrors;
  return errors === 0;
}
validate21.evaluated = { "props": true, "dynamicProps": false, "dynamicItems": false };
function validate25(data, { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate25.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = void 0;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = void 0;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.family === void 0) {
      const err0 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "family" }, message: "must have required property 'family'" };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.file === void 0) {
      const err1 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "file" }, message: "must have required property 'file'" };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.weight === void 0) {
      const err2 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "weight" }, message: "must have required property 'weight'" };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(key0 === "family" || key0 === "file" || key0 === "weight")) {
        const err3 = { instancePath, schemaPath: "#/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key0 }, message: "must NOT have additional properties" };
        if (vErrors === null) {
          vErrors = [err3];
        } else {
          vErrors.push(err3);
        }
        errors++;
      }
    }
    if (data.family !== void 0) {
      let data0 = data.family;
      if (typeof data0 === "string") {
        if (func3(data0) < 2) {
          const err4 = { instancePath: instancePath + "/family", schemaPath: "#/properties/family/minLength", keyword: "minLength", params: { limit: 2 }, message: "must NOT have fewer than 2 characters" };
          if (vErrors === null) {
            vErrors = [err4];
          } else {
            vErrors.push(err4);
          }
          errors++;
        }
      } else {
        const err5 = { instancePath: instancePath + "/family", schemaPath: "#/properties/family/type", keyword: "type", params: { type: "string" }, message: "must be string" };
        if (vErrors === null) {
          vErrors = [err5];
        } else {
          vErrors.push(err5);
        }
        errors++;
      }
    }
    if (data.file !== void 0) {
      let data1 = data.file;
      if (typeof data1 === "string") {
        if (!pattern9.test(data1)) {
          const err6 = { instancePath: instancePath + "/file", schemaPath: "#/$defs/filePath/pattern", keyword: "pattern", params: { pattern: "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$" }, message: 'must match pattern "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$"' };
          if (vErrors === null) {
            vErrors = [err6];
          } else {
            vErrors.push(err6);
          }
          errors++;
        }
      } else {
        const err7 = { instancePath: instancePath + "/file", schemaPath: "#/$defs/filePath/type", keyword: "type", params: { type: "string" }, message: "must be string" };
        if (vErrors === null) {
          vErrors = [err7];
        } else {
          vErrors.push(err7);
        }
        errors++;
      }
    }
    if (data.weight !== void 0) {
      let data2 = data.weight;
      if (!(typeof data2 == "number" && (!(data2 % 1) && !isNaN(data2)) && isFinite(data2))) {
        const err8 = { instancePath: instancePath + "/weight", schemaPath: "#/properties/weight/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
        if (vErrors === null) {
          vErrors = [err8];
        } else {
          vErrors.push(err8);
        }
        errors++;
      }
      if (typeof data2 == "number" && isFinite(data2)) {
        if (data2 > 900 || isNaN(data2)) {
          const err9 = { instancePath: instancePath + "/weight", schemaPath: "#/properties/weight/maximum", keyword: "maximum", params: { comparison: "<=", limit: 900 }, message: "must be <= 900" };
          if (vErrors === null) {
            vErrors = [err9];
          } else {
            vErrors.push(err9);
          }
          errors++;
        }
        if (data2 < 100 || isNaN(data2)) {
          const err10 = { instancePath: instancePath + "/weight", schemaPath: "#/properties/weight/minimum", keyword: "minimum", params: { comparison: ">=", limit: 100 }, message: "must be >= 100" };
          if (vErrors === null) {
            vErrors = [err10];
          } else {
            vErrors.push(err10);
          }
          errors++;
        }
      }
    }
  } else {
    const err11 = { instancePath, schemaPath: "#/type", keyword: "type", params: { type: "object" }, message: "must be object" };
    if (vErrors === null) {
      vErrors = [err11];
    } else {
      vErrors.push(err11);
    }
    errors++;
  }
  validate25.errors = vErrors;
  return errors === 0;
}
validate25.evaluated = { "props": true, "dynamicProps": false, "dynamicItems": false };
function validate27(data, { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate27.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = void 0;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = void 0;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.id === void 0) {
      const err0 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "id" }, message: "must have required property 'id'" };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.label === void 0) {
      const err1 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "label" }, message: "must have required property 'label'" };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(key0 === "id" || key0 === "label" || key0 === "maskOverrides" || key0 === "colorOverrides")) {
        const err2 = { instancePath, schemaPath: "#/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key0 }, message: "must NOT have additional properties" };
        if (vErrors === null) {
          vErrors = [err2];
        } else {
          vErrors.push(err2);
        }
        errors++;
      }
    }
    if (data.id !== void 0) {
      let data0 = data.id;
      if (typeof data0 === "string") {
        if (!pattern12.test(data0)) {
          const err3 = { instancePath: instancePath + "/id", schemaPath: "#/properties/id/pattern", keyword: "pattern", params: { pattern: "^[a-z][a-zA-Z0-9]*$" }, message: 'must match pattern "^[a-z][a-zA-Z0-9]*$"' };
          if (vErrors === null) {
            vErrors = [err3];
          } else {
            vErrors.push(err3);
          }
          errors++;
        }
      } else {
        const err4 = { instancePath: instancePath + "/id", schemaPath: "#/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" };
        if (vErrors === null) {
          vErrors = [err4];
        } else {
          vErrors.push(err4);
        }
        errors++;
      }
    }
    if (data.label !== void 0) {
      if (typeof data.label !== "string") {
        const err5 = { instancePath: instancePath + "/label", schemaPath: "#/properties/label/type", keyword: "type", params: { type: "string" }, message: "must be string" };
        if (vErrors === null) {
          vErrors = [err5];
        } else {
          vErrors.push(err5);
        }
        errors++;
      }
    }
    if (data.maskOverrides !== void 0) {
      let data2 = data.maskOverrides;
      if (data2 && typeof data2 == "object" && !Array.isArray(data2)) {
        if (Object.keys(data2).length < 1) {
          const err6 = { instancePath: instancePath + "/maskOverrides", schemaPath: "#/properties/maskOverrides/minProperties", keyword: "minProperties", params: { limit: 1 }, message: "must NOT have fewer than 1 properties" };
          if (vErrors === null) {
            vErrors = [err6];
          } else {
            vErrors.push(err6);
          }
          errors++;
        }
        for (const key1 in data2) {
          let data3 = data2[key1];
          if (typeof data3 === "string") {
            if (!pattern9.test(data3)) {
              const err7 = { instancePath: instancePath + "/maskOverrides/" + key1.replace(/~/g, "~0").replace(/\//g, "~1"), schemaPath: "#/$defs/filePath/pattern", keyword: "pattern", params: { pattern: "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$" }, message: 'must match pattern "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$"' };
              if (vErrors === null) {
                vErrors = [err7];
              } else {
                vErrors.push(err7);
              }
              errors++;
            }
          } else {
            const err8 = { instancePath: instancePath + "/maskOverrides/" + key1.replace(/~/g, "~0").replace(/\//g, "~1"), schemaPath: "#/$defs/filePath/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err8];
            } else {
              vErrors.push(err8);
            }
            errors++;
          }
        }
      } else {
        const err9 = { instancePath: instancePath + "/maskOverrides", schemaPath: "#/properties/maskOverrides/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err9];
        } else {
          vErrors.push(err9);
        }
        errors++;
      }
    }
    if (data.colorOverrides !== void 0) {
      let data4 = data.colorOverrides;
      if (data4 && typeof data4 == "object" && !Array.isArray(data4)) {
        if (Object.keys(data4).length < 1) {
          const err10 = { instancePath: instancePath + "/colorOverrides", schemaPath: "#/properties/colorOverrides/minProperties", keyword: "minProperties", params: { limit: 1 }, message: "must NOT have fewer than 1 properties" };
          if (vErrors === null) {
            vErrors = [err10];
          } else {
            vErrors.push(err10);
          }
          errors++;
        }
        for (const key2 in data4) {
          let data5 = data4[key2];
          if (typeof data5 === "string") {
            if (!pattern10.test(data5)) {
              const err11 = { instancePath: instancePath + "/colorOverrides/" + key2.replace(/~/g, "~0").replace(/\//g, "~1"), schemaPath: "#/$defs/hexColor/pattern", keyword: "pattern", params: { pattern: "^#[0-9a-fA-F]{6}$" }, message: 'must match pattern "^#[0-9a-fA-F]{6}$"' };
              if (vErrors === null) {
                vErrors = [err11];
              } else {
                vErrors.push(err11);
              }
              errors++;
            }
          } else {
            const err12 = { instancePath: instancePath + "/colorOverrides/" + key2.replace(/~/g, "~0").replace(/\//g, "~1"), schemaPath: "#/$defs/hexColor/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err12];
            } else {
              vErrors.push(err12);
            }
            errors++;
          }
        }
      } else {
        const err13 = { instancePath: instancePath + "/colorOverrides", schemaPath: "#/properties/colorOverrides/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err13];
        } else {
          vErrors.push(err13);
        }
        errors++;
      }
    }
  } else {
    const err14 = { instancePath, schemaPath: "#/type", keyword: "type", params: { type: "object" }, message: "must be object" };
    if (vErrors === null) {
      vErrors = [err14];
    } else {
      vErrors.push(err14);
    }
    errors++;
  }
  validate27.errors = vErrors;
  return errors === 0;
}
validate27.evaluated = { "props": true, "dynamicProps": false, "dynamicItems": false };
var schema47 = { "type": "object", "additionalProperties": false, "required": ["enabled", "width", "height", "export", "photo"], "properties": { "enabled": { "type": "boolean", "description": "Offer this format in the UI and preview when true.", "examples": [true] }, "width": { "type": "integer", "minimum": 200, "maximum": 4096, "description": "Canvas width in px.", "examples": [1080] }, "height": { "type": "integer", "minimum": 200, "maximum": 4096, "description": "Canvas height in px.", "examples": [1350] }, "export": { "$ref": "#/$defs/exportSettings" }, "mask": { "$ref": "#/$defs/filePath", "description": "Optional. Full-canvas PNG overlay with a transparent window where the photo shows. Without it nothing is drawn over the photo.", "examples": ["assets/2027/masks/portrait.png"] }, "background": { "type": "string", "minLength": 2, "description": "Optional. Name of a brand.colors token that fills the whole canvas before the photo. Unset = paper.", "examples": ["accent"] }, "photo": { "$ref": "#/$defs/photoBox", "description": "Photo window; must match the mask's transparent area.", "examples": [{ "x": 0, "y": 0, "width": 1080, "height": 1e3 }] }, "tagline": { "$ref": "#/$defs/textBox", "description": "Box for the chosen tagline." }, "headline": { "$ref": "#/$defs/textBox", "description": "Box for the phase headline." }, "logo": { "$ref": "#/$defs/logoBox", "description": "Logo placement." }, "name": { "$ref": "#/$defs/textBox", "description": "Box for the ownName feature. The config check requires it when the feature is on." }, "role": { "$ref": "#/$defs/textBox", "description": "Box for the roleCompany feature (required when the feature is on)." }, "sessionTitle": { "$ref": "#/$defs/textBox", "description": "Box for the sessionTitle feature (required when the feature is on)." } } };
var schema48 = { "type": "object", "additionalProperties": false, "required": ["mimeType"], "description": "Export settings for this format.", "properties": { "mimeType": { "type": "string", "enum": ["image/jpeg", "image/png"], "description": "JPEG for photo-based images (smaller files); PNG only for graphics-only formats.", "examples": ["image/jpeg"] }, "quality": { "type": "number", "exclusiveMinimum": 0.5, "maximum": 1, "description": "JPEG quality; ignored for PNG.", "examples": [0.9] } } };
var schema51 = { "type": "object", "additionalProperties": false, "required": ["x", "y", "width", "height", "fontSize", "color"], "description": "Text box; autofit shrinks the font from fontSize[0] down to fontSize[1] until the text fits.", "properties": { "x": { "type": "integer", "minimum": 0, "description": "Left edge in px from the canvas left.", "examples": [64] }, "y": { "type": "integer", "minimum": 0, "description": "Top edge in px from the canvas top.", "examples": [1020] }, "width": { "type": "integer", "minimum": 1, "description": "Box width in px.", "examples": [952] }, "height": { "type": "integer", "minimum": 1, "description": "Box height in px.", "examples": [130] }, "fontSize": { "type": "array", "minItems": 2, "maxItems": 2, "items": { "type": "integer", "minimum": 8, "maximum": 400, "description": "A font size in px." }, "description": "[max, min] font size in px.", "examples": [[64, 40]] }, "color": { "type": "string", "minLength": 2, "description": "Color token name from brand.colors, or the reserved name onAccent (white, or ink when white on accent would be below 2:1).", "examples": ["ink"] }, "family": { "type": "string", "description": "Font family from brand.fonts; omit to use the first font.", "examples": ["Inter"] }, "align": { "type": "string", "enum": ["left", "center", "right"], "description": "Horizontal alignment inside the box.", "examples": ["left"] }, "transform": { "type": "string", "enum": ["uppercase"], "description": "Optional. Only the picture shows the text in capitals; the config and the page keep normal spelling.", "examples": ["uppercase"] }, "lineHeight": { "type": "number", "minimum": 0.8, "maximum": 2, "description": "Line-height multiplier.", "examples": [1.15] } } };
function validate30(data, { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate30.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = void 0;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = void 0;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.enabled === void 0) {
      const err0 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "enabled" }, message: "must have required property 'enabled'" };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.width === void 0) {
      const err1 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "width" }, message: "must have required property 'width'" };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.height === void 0) {
      const err2 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "height" }, message: "must have required property 'height'" };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
    if (data.export === void 0) {
      const err3 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "export" }, message: "must have required property 'export'" };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
    }
    if (data.photo === void 0) {
      const err4 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "photo" }, message: "must have required property 'photo'" };
      if (vErrors === null) {
        vErrors = [err4];
      } else {
        vErrors.push(err4);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!func1.call(schema47.properties, key0)) {
        const err5 = { instancePath, schemaPath: "#/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key0 }, message: "must NOT have additional properties" };
        if (vErrors === null) {
          vErrors = [err5];
        } else {
          vErrors.push(err5);
        }
        errors++;
      }
    }
    if (data.enabled !== void 0) {
      if (typeof data.enabled !== "boolean") {
        const err6 = { instancePath: instancePath + "/enabled", schemaPath: "#/properties/enabled/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
        if (vErrors === null) {
          vErrors = [err6];
        } else {
          vErrors.push(err6);
        }
        errors++;
      }
    }
    if (data.width !== void 0) {
      let data1 = data.width;
      if (!(typeof data1 == "number" && (!(data1 % 1) && !isNaN(data1)) && isFinite(data1))) {
        const err7 = { instancePath: instancePath + "/width", schemaPath: "#/properties/width/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
        if (vErrors === null) {
          vErrors = [err7];
        } else {
          vErrors.push(err7);
        }
        errors++;
      }
      if (typeof data1 == "number" && isFinite(data1)) {
        if (data1 > 4096 || isNaN(data1)) {
          const err8 = { instancePath: instancePath + "/width", schemaPath: "#/properties/width/maximum", keyword: "maximum", params: { comparison: "<=", limit: 4096 }, message: "must be <= 4096" };
          if (vErrors === null) {
            vErrors = [err8];
          } else {
            vErrors.push(err8);
          }
          errors++;
        }
        if (data1 < 200 || isNaN(data1)) {
          const err9 = { instancePath: instancePath + "/width", schemaPath: "#/properties/width/minimum", keyword: "minimum", params: { comparison: ">=", limit: 200 }, message: "must be >= 200" };
          if (vErrors === null) {
            vErrors = [err9];
          } else {
            vErrors.push(err9);
          }
          errors++;
        }
      }
    }
    if (data.height !== void 0) {
      let data2 = data.height;
      if (!(typeof data2 == "number" && (!(data2 % 1) && !isNaN(data2)) && isFinite(data2))) {
        const err10 = { instancePath: instancePath + "/height", schemaPath: "#/properties/height/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
        if (vErrors === null) {
          vErrors = [err10];
        } else {
          vErrors.push(err10);
        }
        errors++;
      }
      if (typeof data2 == "number" && isFinite(data2)) {
        if (data2 > 4096 || isNaN(data2)) {
          const err11 = { instancePath: instancePath + "/height", schemaPath: "#/properties/height/maximum", keyword: "maximum", params: { comparison: "<=", limit: 4096 }, message: "must be <= 4096" };
          if (vErrors === null) {
            vErrors = [err11];
          } else {
            vErrors.push(err11);
          }
          errors++;
        }
        if (data2 < 200 || isNaN(data2)) {
          const err12 = { instancePath: instancePath + "/height", schemaPath: "#/properties/height/minimum", keyword: "minimum", params: { comparison: ">=", limit: 200 }, message: "must be >= 200" };
          if (vErrors === null) {
            vErrors = [err12];
          } else {
            vErrors.push(err12);
          }
          errors++;
        }
      }
    }
    if (data.export !== void 0) {
      let data3 = data.export;
      if (data3 && typeof data3 == "object" && !Array.isArray(data3)) {
        if (data3.mimeType === void 0) {
          const err13 = { instancePath: instancePath + "/export", schemaPath: "#/$defs/exportSettings/required", keyword: "required", params: { missingProperty: "mimeType" }, message: "must have required property 'mimeType'" };
          if (vErrors === null) {
            vErrors = [err13];
          } else {
            vErrors.push(err13);
          }
          errors++;
        }
        for (const key1 in data3) {
          if (!(key1 === "mimeType" || key1 === "quality")) {
            const err14 = { instancePath: instancePath + "/export", schemaPath: "#/$defs/exportSettings/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key1 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err14];
            } else {
              vErrors.push(err14);
            }
            errors++;
          }
        }
        if (data3.mimeType !== void 0) {
          let data4 = data3.mimeType;
          if (typeof data4 !== "string") {
            const err15 = { instancePath: instancePath + "/export/mimeType", schemaPath: "#/$defs/exportSettings/properties/mimeType/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err15];
            } else {
              vErrors.push(err15);
            }
            errors++;
          }
          if (!(data4 === "image/jpeg" || data4 === "image/png")) {
            const err16 = { instancePath: instancePath + "/export/mimeType", schemaPath: "#/$defs/exportSettings/properties/mimeType/enum", keyword: "enum", params: { allowedValues: schema48.properties.mimeType.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err16];
            } else {
              vErrors.push(err16);
            }
            errors++;
          }
        }
        if (data3.quality !== void 0) {
          let data5 = data3.quality;
          if (typeof data5 == "number" && isFinite(data5)) {
            if (data5 > 1 || isNaN(data5)) {
              const err17 = { instancePath: instancePath + "/export/quality", schemaPath: "#/$defs/exportSettings/properties/quality/maximum", keyword: "maximum", params: { comparison: "<=", limit: 1 }, message: "must be <= 1" };
              if (vErrors === null) {
                vErrors = [err17];
              } else {
                vErrors.push(err17);
              }
              errors++;
            }
            if (data5 <= 0.5 || isNaN(data5)) {
              const err18 = { instancePath: instancePath + "/export/quality", schemaPath: "#/$defs/exportSettings/properties/quality/exclusiveMinimum", keyword: "exclusiveMinimum", params: { comparison: ">", limit: 0.5 }, message: "must be > 0.5" };
              if (vErrors === null) {
                vErrors = [err18];
              } else {
                vErrors.push(err18);
              }
              errors++;
            }
          } else {
            const err19 = { instancePath: instancePath + "/export/quality", schemaPath: "#/$defs/exportSettings/properties/quality/type", keyword: "type", params: { type: "number" }, message: "must be number" };
            if (vErrors === null) {
              vErrors = [err19];
            } else {
              vErrors.push(err19);
            }
            errors++;
          }
        }
      } else {
        const err20 = { instancePath: instancePath + "/export", schemaPath: "#/$defs/exportSettings/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err20];
        } else {
          vErrors.push(err20);
        }
        errors++;
      }
    }
    if (data.mask !== void 0) {
      let data6 = data.mask;
      if (typeof data6 === "string") {
        if (!pattern9.test(data6)) {
          const err21 = { instancePath: instancePath + "/mask", schemaPath: "#/$defs/filePath/pattern", keyword: "pattern", params: { pattern: "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$" }, message: 'must match pattern "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$"' };
          if (vErrors === null) {
            vErrors = [err21];
          } else {
            vErrors.push(err21);
          }
          errors++;
        }
      } else {
        const err22 = { instancePath: instancePath + "/mask", schemaPath: "#/$defs/filePath/type", keyword: "type", params: { type: "string" }, message: "must be string" };
        if (vErrors === null) {
          vErrors = [err22];
        } else {
          vErrors.push(err22);
        }
        errors++;
      }
    }
    if (data.background !== void 0) {
      let data7 = data.background;
      if (typeof data7 === "string") {
        if (func3(data7) < 2) {
          const err23 = { instancePath: instancePath + "/background", schemaPath: "#/properties/background/minLength", keyword: "minLength", params: { limit: 2 }, message: "must NOT have fewer than 2 characters" };
          if (vErrors === null) {
            vErrors = [err23];
          } else {
            vErrors.push(err23);
          }
          errors++;
        }
      } else {
        const err24 = { instancePath: instancePath + "/background", schemaPath: "#/properties/background/type", keyword: "type", params: { type: "string" }, message: "must be string" };
        if (vErrors === null) {
          vErrors = [err24];
        } else {
          vErrors.push(err24);
        }
        errors++;
      }
    }
    if (data.photo !== void 0) {
      let data8 = data.photo;
      if (data8 && typeof data8 == "object" && !Array.isArray(data8)) {
        if (data8.x === void 0) {
          const err25 = { instancePath: instancePath + "/photo", schemaPath: "#/$defs/photoBox/required", keyword: "required", params: { missingProperty: "x" }, message: "must have required property 'x'" };
          if (vErrors === null) {
            vErrors = [err25];
          } else {
            vErrors.push(err25);
          }
          errors++;
        }
        if (data8.y === void 0) {
          const err26 = { instancePath: instancePath + "/photo", schemaPath: "#/$defs/photoBox/required", keyword: "required", params: { missingProperty: "y" }, message: "must have required property 'y'" };
          if (vErrors === null) {
            vErrors = [err26];
          } else {
            vErrors.push(err26);
          }
          errors++;
        }
        if (data8.width === void 0) {
          const err27 = { instancePath: instancePath + "/photo", schemaPath: "#/$defs/photoBox/required", keyword: "required", params: { missingProperty: "width" }, message: "must have required property 'width'" };
          if (vErrors === null) {
            vErrors = [err27];
          } else {
            vErrors.push(err27);
          }
          errors++;
        }
        if (data8.height === void 0) {
          const err28 = { instancePath: instancePath + "/photo", schemaPath: "#/$defs/photoBox/required", keyword: "required", params: { missingProperty: "height" }, message: "must have required property 'height'" };
          if (vErrors === null) {
            vErrors = [err28];
          } else {
            vErrors.push(err28);
          }
          errors++;
        }
        for (const key2 in data8) {
          if (!(key2 === "x" || key2 === "y" || key2 === "width" || key2 === "height")) {
            const err29 = { instancePath: instancePath + "/photo", schemaPath: "#/$defs/photoBox/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key2 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err29];
            } else {
              vErrors.push(err29);
            }
            errors++;
          }
        }
        if (data8.x !== void 0) {
          let data9 = data8.x;
          if (!(typeof data9 == "number" && (!(data9 % 1) && !isNaN(data9)) && isFinite(data9))) {
            const err30 = { instancePath: instancePath + "/photo/x", schemaPath: "#/$defs/photoBox/properties/x/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err30];
            } else {
              vErrors.push(err30);
            }
            errors++;
          }
          if (typeof data9 == "number" && isFinite(data9)) {
            if (data9 < 0 || isNaN(data9)) {
              const err31 = { instancePath: instancePath + "/photo/x", schemaPath: "#/$defs/photoBox/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err31];
              } else {
                vErrors.push(err31);
              }
              errors++;
            }
          }
        }
        if (data8.y !== void 0) {
          let data10 = data8.y;
          if (!(typeof data10 == "number" && (!(data10 % 1) && !isNaN(data10)) && isFinite(data10))) {
            const err32 = { instancePath: instancePath + "/photo/y", schemaPath: "#/$defs/photoBox/properties/y/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err32];
            } else {
              vErrors.push(err32);
            }
            errors++;
          }
          if (typeof data10 == "number" && isFinite(data10)) {
            if (data10 < 0 || isNaN(data10)) {
              const err33 = { instancePath: instancePath + "/photo/y", schemaPath: "#/$defs/photoBox/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err33];
              } else {
                vErrors.push(err33);
              }
              errors++;
            }
          }
        }
        if (data8.width !== void 0) {
          let data11 = data8.width;
          if (!(typeof data11 == "number" && (!(data11 % 1) && !isNaN(data11)) && isFinite(data11))) {
            const err34 = { instancePath: instancePath + "/photo/width", schemaPath: "#/$defs/photoBox/properties/width/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err34];
            } else {
              vErrors.push(err34);
            }
            errors++;
          }
          if (typeof data11 == "number" && isFinite(data11)) {
            if (data11 < 1 || isNaN(data11)) {
              const err35 = { instancePath: instancePath + "/photo/width", schemaPath: "#/$defs/photoBox/properties/width/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err35];
              } else {
                vErrors.push(err35);
              }
              errors++;
            }
          }
        }
        if (data8.height !== void 0) {
          let data12 = data8.height;
          if (!(typeof data12 == "number" && (!(data12 % 1) && !isNaN(data12)) && isFinite(data12))) {
            const err36 = { instancePath: instancePath + "/photo/height", schemaPath: "#/$defs/photoBox/properties/height/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err36];
            } else {
              vErrors.push(err36);
            }
            errors++;
          }
          if (typeof data12 == "number" && isFinite(data12)) {
            if (data12 < 1 || isNaN(data12)) {
              const err37 = { instancePath: instancePath + "/photo/height", schemaPath: "#/$defs/photoBox/properties/height/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err37];
              } else {
                vErrors.push(err37);
              }
              errors++;
            }
          }
        }
      } else {
        const err38 = { instancePath: instancePath + "/photo", schemaPath: "#/$defs/photoBox/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err38];
        } else {
          vErrors.push(err38);
        }
        errors++;
      }
    }
    if (data.tagline !== void 0) {
      let data13 = data.tagline;
      if (data13 && typeof data13 == "object" && !Array.isArray(data13)) {
        if (data13.x === void 0) {
          const err39 = { instancePath: instancePath + "/tagline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "x" }, message: "must have required property 'x'" };
          if (vErrors === null) {
            vErrors = [err39];
          } else {
            vErrors.push(err39);
          }
          errors++;
        }
        if (data13.y === void 0) {
          const err40 = { instancePath: instancePath + "/tagline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "y" }, message: "must have required property 'y'" };
          if (vErrors === null) {
            vErrors = [err40];
          } else {
            vErrors.push(err40);
          }
          errors++;
        }
        if (data13.width === void 0) {
          const err41 = { instancePath: instancePath + "/tagline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "width" }, message: "must have required property 'width'" };
          if (vErrors === null) {
            vErrors = [err41];
          } else {
            vErrors.push(err41);
          }
          errors++;
        }
        if (data13.height === void 0) {
          const err42 = { instancePath: instancePath + "/tagline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "height" }, message: "must have required property 'height'" };
          if (vErrors === null) {
            vErrors = [err42];
          } else {
            vErrors.push(err42);
          }
          errors++;
        }
        if (data13.fontSize === void 0) {
          const err43 = { instancePath: instancePath + "/tagline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "fontSize" }, message: "must have required property 'fontSize'" };
          if (vErrors === null) {
            vErrors = [err43];
          } else {
            vErrors.push(err43);
          }
          errors++;
        }
        if (data13.color === void 0) {
          const err44 = { instancePath: instancePath + "/tagline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "color" }, message: "must have required property 'color'" };
          if (vErrors === null) {
            vErrors = [err44];
          } else {
            vErrors.push(err44);
          }
          errors++;
        }
        for (const key3 in data13) {
          if (!func1.call(schema51.properties, key3)) {
            const err45 = { instancePath: instancePath + "/tagline", schemaPath: "#/$defs/textBox/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key3 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err45];
            } else {
              vErrors.push(err45);
            }
            errors++;
          }
        }
        if (data13.x !== void 0) {
          let data14 = data13.x;
          if (!(typeof data14 == "number" && (!(data14 % 1) && !isNaN(data14)) && isFinite(data14))) {
            const err46 = { instancePath: instancePath + "/tagline/x", schemaPath: "#/$defs/textBox/properties/x/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err46];
            } else {
              vErrors.push(err46);
            }
            errors++;
          }
          if (typeof data14 == "number" && isFinite(data14)) {
            if (data14 < 0 || isNaN(data14)) {
              const err47 = { instancePath: instancePath + "/tagline/x", schemaPath: "#/$defs/textBox/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err47];
              } else {
                vErrors.push(err47);
              }
              errors++;
            }
          }
        }
        if (data13.y !== void 0) {
          let data15 = data13.y;
          if (!(typeof data15 == "number" && (!(data15 % 1) && !isNaN(data15)) && isFinite(data15))) {
            const err48 = { instancePath: instancePath + "/tagline/y", schemaPath: "#/$defs/textBox/properties/y/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err48];
            } else {
              vErrors.push(err48);
            }
            errors++;
          }
          if (typeof data15 == "number" && isFinite(data15)) {
            if (data15 < 0 || isNaN(data15)) {
              const err49 = { instancePath: instancePath + "/tagline/y", schemaPath: "#/$defs/textBox/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err49];
              } else {
                vErrors.push(err49);
              }
              errors++;
            }
          }
        }
        if (data13.width !== void 0) {
          let data16 = data13.width;
          if (!(typeof data16 == "number" && (!(data16 % 1) && !isNaN(data16)) && isFinite(data16))) {
            const err50 = { instancePath: instancePath + "/tagline/width", schemaPath: "#/$defs/textBox/properties/width/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err50];
            } else {
              vErrors.push(err50);
            }
            errors++;
          }
          if (typeof data16 == "number" && isFinite(data16)) {
            if (data16 < 1 || isNaN(data16)) {
              const err51 = { instancePath: instancePath + "/tagline/width", schemaPath: "#/$defs/textBox/properties/width/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err51];
              } else {
                vErrors.push(err51);
              }
              errors++;
            }
          }
        }
        if (data13.height !== void 0) {
          let data17 = data13.height;
          if (!(typeof data17 == "number" && (!(data17 % 1) && !isNaN(data17)) && isFinite(data17))) {
            const err52 = { instancePath: instancePath + "/tagline/height", schemaPath: "#/$defs/textBox/properties/height/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err52];
            } else {
              vErrors.push(err52);
            }
            errors++;
          }
          if (typeof data17 == "number" && isFinite(data17)) {
            if (data17 < 1 || isNaN(data17)) {
              const err53 = { instancePath: instancePath + "/tagline/height", schemaPath: "#/$defs/textBox/properties/height/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err53];
              } else {
                vErrors.push(err53);
              }
              errors++;
            }
          }
        }
        if (data13.fontSize !== void 0) {
          let data18 = data13.fontSize;
          if (Array.isArray(data18)) {
            if (data18.length > 2) {
              const err54 = { instancePath: instancePath + "/tagline/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/maxItems", keyword: "maxItems", params: { limit: 2 }, message: "must NOT have more than 2 items" };
              if (vErrors === null) {
                vErrors = [err54];
              } else {
                vErrors.push(err54);
              }
              errors++;
            }
            if (data18.length < 2) {
              const err55 = { instancePath: instancePath + "/tagline/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/minItems", keyword: "minItems", params: { limit: 2 }, message: "must NOT have fewer than 2 items" };
              if (vErrors === null) {
                vErrors = [err55];
              } else {
                vErrors.push(err55);
              }
              errors++;
            }
            const len0 = data18.length;
            for (let i0 = 0; i0 < len0; i0++) {
              let data19 = data18[i0];
              if (!(typeof data19 == "number" && (!(data19 % 1) && !isNaN(data19)) && isFinite(data19))) {
                const err56 = { instancePath: instancePath + "/tagline/fontSize/" + i0, schemaPath: "#/$defs/textBox/properties/fontSize/items/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
                if (vErrors === null) {
                  vErrors = [err56];
                } else {
                  vErrors.push(err56);
                }
                errors++;
              }
              if (typeof data19 == "number" && isFinite(data19)) {
                if (data19 > 400 || isNaN(data19)) {
                  const err57 = { instancePath: instancePath + "/tagline/fontSize/" + i0, schemaPath: "#/$defs/textBox/properties/fontSize/items/maximum", keyword: "maximum", params: { comparison: "<=", limit: 400 }, message: "must be <= 400" };
                  if (vErrors === null) {
                    vErrors = [err57];
                  } else {
                    vErrors.push(err57);
                  }
                  errors++;
                }
                if (data19 < 8 || isNaN(data19)) {
                  const err58 = { instancePath: instancePath + "/tagline/fontSize/" + i0, schemaPath: "#/$defs/textBox/properties/fontSize/items/minimum", keyword: "minimum", params: { comparison: ">=", limit: 8 }, message: "must be >= 8" };
                  if (vErrors === null) {
                    vErrors = [err58];
                  } else {
                    vErrors.push(err58);
                  }
                  errors++;
                }
              }
            }
          } else {
            const err59 = { instancePath: instancePath + "/tagline/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/type", keyword: "type", params: { type: "array" }, message: "must be array" };
            if (vErrors === null) {
              vErrors = [err59];
            } else {
              vErrors.push(err59);
            }
            errors++;
          }
        }
        if (data13.color !== void 0) {
          let data20 = data13.color;
          if (typeof data20 === "string") {
            if (func3(data20) < 2) {
              const err60 = { instancePath: instancePath + "/tagline/color", schemaPath: "#/$defs/textBox/properties/color/minLength", keyword: "minLength", params: { limit: 2 }, message: "must NOT have fewer than 2 characters" };
              if (vErrors === null) {
                vErrors = [err60];
              } else {
                vErrors.push(err60);
              }
              errors++;
            }
          } else {
            const err61 = { instancePath: instancePath + "/tagline/color", schemaPath: "#/$defs/textBox/properties/color/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err61];
            } else {
              vErrors.push(err61);
            }
            errors++;
          }
        }
        if (data13.family !== void 0) {
          if (typeof data13.family !== "string") {
            const err62 = { instancePath: instancePath + "/tagline/family", schemaPath: "#/$defs/textBox/properties/family/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err62];
            } else {
              vErrors.push(err62);
            }
            errors++;
          }
        }
        if (data13.align !== void 0) {
          let data22 = data13.align;
          if (typeof data22 !== "string") {
            const err63 = { instancePath: instancePath + "/tagline/align", schemaPath: "#/$defs/textBox/properties/align/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err63];
            } else {
              vErrors.push(err63);
            }
            errors++;
          }
          if (!(data22 === "left" || data22 === "center" || data22 === "right")) {
            const err64 = { instancePath: instancePath + "/tagline/align", schemaPath: "#/$defs/textBox/properties/align/enum", keyword: "enum", params: { allowedValues: schema51.properties.align.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err64];
            } else {
              vErrors.push(err64);
            }
            errors++;
          }
        }
        if (data13.transform !== void 0) {
          let data23 = data13.transform;
          if (typeof data23 !== "string") {
            const err65 = { instancePath: instancePath + "/tagline/transform", schemaPath: "#/$defs/textBox/properties/transform/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err65];
            } else {
              vErrors.push(err65);
            }
            errors++;
          }
          if (!(data23 === "uppercase")) {
            const err66 = { instancePath: instancePath + "/tagline/transform", schemaPath: "#/$defs/textBox/properties/transform/enum", keyword: "enum", params: { allowedValues: schema51.properties.transform.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err66];
            } else {
              vErrors.push(err66);
            }
            errors++;
          }
        }
        if (data13.lineHeight !== void 0) {
          let data24 = data13.lineHeight;
          if (typeof data24 == "number" && isFinite(data24)) {
            if (data24 > 2 || isNaN(data24)) {
              const err67 = { instancePath: instancePath + "/tagline/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/maximum", keyword: "maximum", params: { comparison: "<=", limit: 2 }, message: "must be <= 2" };
              if (vErrors === null) {
                vErrors = [err67];
              } else {
                vErrors.push(err67);
              }
              errors++;
            }
            if (data24 < 0.8 || isNaN(data24)) {
              const err68 = { instancePath: instancePath + "/tagline/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0.8 }, message: "must be >= 0.8" };
              if (vErrors === null) {
                vErrors = [err68];
              } else {
                vErrors.push(err68);
              }
              errors++;
            }
          } else {
            const err69 = { instancePath: instancePath + "/tagline/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/type", keyword: "type", params: { type: "number" }, message: "must be number" };
            if (vErrors === null) {
              vErrors = [err69];
            } else {
              vErrors.push(err69);
            }
            errors++;
          }
        }
      } else {
        const err70 = { instancePath: instancePath + "/tagline", schemaPath: "#/$defs/textBox/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err70];
        } else {
          vErrors.push(err70);
        }
        errors++;
      }
    }
    if (data.headline !== void 0) {
      let data25 = data.headline;
      if (data25 && typeof data25 == "object" && !Array.isArray(data25)) {
        if (data25.x === void 0) {
          const err71 = { instancePath: instancePath + "/headline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "x" }, message: "must have required property 'x'" };
          if (vErrors === null) {
            vErrors = [err71];
          } else {
            vErrors.push(err71);
          }
          errors++;
        }
        if (data25.y === void 0) {
          const err72 = { instancePath: instancePath + "/headline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "y" }, message: "must have required property 'y'" };
          if (vErrors === null) {
            vErrors = [err72];
          } else {
            vErrors.push(err72);
          }
          errors++;
        }
        if (data25.width === void 0) {
          const err73 = { instancePath: instancePath + "/headline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "width" }, message: "must have required property 'width'" };
          if (vErrors === null) {
            vErrors = [err73];
          } else {
            vErrors.push(err73);
          }
          errors++;
        }
        if (data25.height === void 0) {
          const err74 = { instancePath: instancePath + "/headline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "height" }, message: "must have required property 'height'" };
          if (vErrors === null) {
            vErrors = [err74];
          } else {
            vErrors.push(err74);
          }
          errors++;
        }
        if (data25.fontSize === void 0) {
          const err75 = { instancePath: instancePath + "/headline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "fontSize" }, message: "must have required property 'fontSize'" };
          if (vErrors === null) {
            vErrors = [err75];
          } else {
            vErrors.push(err75);
          }
          errors++;
        }
        if (data25.color === void 0) {
          const err76 = { instancePath: instancePath + "/headline", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "color" }, message: "must have required property 'color'" };
          if (vErrors === null) {
            vErrors = [err76];
          } else {
            vErrors.push(err76);
          }
          errors++;
        }
        for (const key4 in data25) {
          if (!func1.call(schema51.properties, key4)) {
            const err77 = { instancePath: instancePath + "/headline", schemaPath: "#/$defs/textBox/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key4 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err77];
            } else {
              vErrors.push(err77);
            }
            errors++;
          }
        }
        if (data25.x !== void 0) {
          let data26 = data25.x;
          if (!(typeof data26 == "number" && (!(data26 % 1) && !isNaN(data26)) && isFinite(data26))) {
            const err78 = { instancePath: instancePath + "/headline/x", schemaPath: "#/$defs/textBox/properties/x/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err78];
            } else {
              vErrors.push(err78);
            }
            errors++;
          }
          if (typeof data26 == "number" && isFinite(data26)) {
            if (data26 < 0 || isNaN(data26)) {
              const err79 = { instancePath: instancePath + "/headline/x", schemaPath: "#/$defs/textBox/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err79];
              } else {
                vErrors.push(err79);
              }
              errors++;
            }
          }
        }
        if (data25.y !== void 0) {
          let data27 = data25.y;
          if (!(typeof data27 == "number" && (!(data27 % 1) && !isNaN(data27)) && isFinite(data27))) {
            const err80 = { instancePath: instancePath + "/headline/y", schemaPath: "#/$defs/textBox/properties/y/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err80];
            } else {
              vErrors.push(err80);
            }
            errors++;
          }
          if (typeof data27 == "number" && isFinite(data27)) {
            if (data27 < 0 || isNaN(data27)) {
              const err81 = { instancePath: instancePath + "/headline/y", schemaPath: "#/$defs/textBox/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err81];
              } else {
                vErrors.push(err81);
              }
              errors++;
            }
          }
        }
        if (data25.width !== void 0) {
          let data28 = data25.width;
          if (!(typeof data28 == "number" && (!(data28 % 1) && !isNaN(data28)) && isFinite(data28))) {
            const err82 = { instancePath: instancePath + "/headline/width", schemaPath: "#/$defs/textBox/properties/width/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err82];
            } else {
              vErrors.push(err82);
            }
            errors++;
          }
          if (typeof data28 == "number" && isFinite(data28)) {
            if (data28 < 1 || isNaN(data28)) {
              const err83 = { instancePath: instancePath + "/headline/width", schemaPath: "#/$defs/textBox/properties/width/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err83];
              } else {
                vErrors.push(err83);
              }
              errors++;
            }
          }
        }
        if (data25.height !== void 0) {
          let data29 = data25.height;
          if (!(typeof data29 == "number" && (!(data29 % 1) && !isNaN(data29)) && isFinite(data29))) {
            const err84 = { instancePath: instancePath + "/headline/height", schemaPath: "#/$defs/textBox/properties/height/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err84];
            } else {
              vErrors.push(err84);
            }
            errors++;
          }
          if (typeof data29 == "number" && isFinite(data29)) {
            if (data29 < 1 || isNaN(data29)) {
              const err85 = { instancePath: instancePath + "/headline/height", schemaPath: "#/$defs/textBox/properties/height/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err85];
              } else {
                vErrors.push(err85);
              }
              errors++;
            }
          }
        }
        if (data25.fontSize !== void 0) {
          let data30 = data25.fontSize;
          if (Array.isArray(data30)) {
            if (data30.length > 2) {
              const err86 = { instancePath: instancePath + "/headline/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/maxItems", keyword: "maxItems", params: { limit: 2 }, message: "must NOT have more than 2 items" };
              if (vErrors === null) {
                vErrors = [err86];
              } else {
                vErrors.push(err86);
              }
              errors++;
            }
            if (data30.length < 2) {
              const err87 = { instancePath: instancePath + "/headline/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/minItems", keyword: "minItems", params: { limit: 2 }, message: "must NOT have fewer than 2 items" };
              if (vErrors === null) {
                vErrors = [err87];
              } else {
                vErrors.push(err87);
              }
              errors++;
            }
            const len1 = data30.length;
            for (let i1 = 0; i1 < len1; i1++) {
              let data31 = data30[i1];
              if (!(typeof data31 == "number" && (!(data31 % 1) && !isNaN(data31)) && isFinite(data31))) {
                const err88 = { instancePath: instancePath + "/headline/fontSize/" + i1, schemaPath: "#/$defs/textBox/properties/fontSize/items/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
                if (vErrors === null) {
                  vErrors = [err88];
                } else {
                  vErrors.push(err88);
                }
                errors++;
              }
              if (typeof data31 == "number" && isFinite(data31)) {
                if (data31 > 400 || isNaN(data31)) {
                  const err89 = { instancePath: instancePath + "/headline/fontSize/" + i1, schemaPath: "#/$defs/textBox/properties/fontSize/items/maximum", keyword: "maximum", params: { comparison: "<=", limit: 400 }, message: "must be <= 400" };
                  if (vErrors === null) {
                    vErrors = [err89];
                  } else {
                    vErrors.push(err89);
                  }
                  errors++;
                }
                if (data31 < 8 || isNaN(data31)) {
                  const err90 = { instancePath: instancePath + "/headline/fontSize/" + i1, schemaPath: "#/$defs/textBox/properties/fontSize/items/minimum", keyword: "minimum", params: { comparison: ">=", limit: 8 }, message: "must be >= 8" };
                  if (vErrors === null) {
                    vErrors = [err90];
                  } else {
                    vErrors.push(err90);
                  }
                  errors++;
                }
              }
            }
          } else {
            const err91 = { instancePath: instancePath + "/headline/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/type", keyword: "type", params: { type: "array" }, message: "must be array" };
            if (vErrors === null) {
              vErrors = [err91];
            } else {
              vErrors.push(err91);
            }
            errors++;
          }
        }
        if (data25.color !== void 0) {
          let data32 = data25.color;
          if (typeof data32 === "string") {
            if (func3(data32) < 2) {
              const err92 = { instancePath: instancePath + "/headline/color", schemaPath: "#/$defs/textBox/properties/color/minLength", keyword: "minLength", params: { limit: 2 }, message: "must NOT have fewer than 2 characters" };
              if (vErrors === null) {
                vErrors = [err92];
              } else {
                vErrors.push(err92);
              }
              errors++;
            }
          } else {
            const err93 = { instancePath: instancePath + "/headline/color", schemaPath: "#/$defs/textBox/properties/color/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err93];
            } else {
              vErrors.push(err93);
            }
            errors++;
          }
        }
        if (data25.family !== void 0) {
          if (typeof data25.family !== "string") {
            const err94 = { instancePath: instancePath + "/headline/family", schemaPath: "#/$defs/textBox/properties/family/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err94];
            } else {
              vErrors.push(err94);
            }
            errors++;
          }
        }
        if (data25.align !== void 0) {
          let data34 = data25.align;
          if (typeof data34 !== "string") {
            const err95 = { instancePath: instancePath + "/headline/align", schemaPath: "#/$defs/textBox/properties/align/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err95];
            } else {
              vErrors.push(err95);
            }
            errors++;
          }
          if (!(data34 === "left" || data34 === "center" || data34 === "right")) {
            const err96 = { instancePath: instancePath + "/headline/align", schemaPath: "#/$defs/textBox/properties/align/enum", keyword: "enum", params: { allowedValues: schema51.properties.align.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err96];
            } else {
              vErrors.push(err96);
            }
            errors++;
          }
        }
        if (data25.transform !== void 0) {
          let data35 = data25.transform;
          if (typeof data35 !== "string") {
            const err97 = { instancePath: instancePath + "/headline/transform", schemaPath: "#/$defs/textBox/properties/transform/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err97];
            } else {
              vErrors.push(err97);
            }
            errors++;
          }
          if (!(data35 === "uppercase")) {
            const err98 = { instancePath: instancePath + "/headline/transform", schemaPath: "#/$defs/textBox/properties/transform/enum", keyword: "enum", params: { allowedValues: schema51.properties.transform.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err98];
            } else {
              vErrors.push(err98);
            }
            errors++;
          }
        }
        if (data25.lineHeight !== void 0) {
          let data36 = data25.lineHeight;
          if (typeof data36 == "number" && isFinite(data36)) {
            if (data36 > 2 || isNaN(data36)) {
              const err99 = { instancePath: instancePath + "/headline/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/maximum", keyword: "maximum", params: { comparison: "<=", limit: 2 }, message: "must be <= 2" };
              if (vErrors === null) {
                vErrors = [err99];
              } else {
                vErrors.push(err99);
              }
              errors++;
            }
            if (data36 < 0.8 || isNaN(data36)) {
              const err100 = { instancePath: instancePath + "/headline/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0.8 }, message: "must be >= 0.8" };
              if (vErrors === null) {
                vErrors = [err100];
              } else {
                vErrors.push(err100);
              }
              errors++;
            }
          } else {
            const err101 = { instancePath: instancePath + "/headline/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/type", keyword: "type", params: { type: "number" }, message: "must be number" };
            if (vErrors === null) {
              vErrors = [err101];
            } else {
              vErrors.push(err101);
            }
            errors++;
          }
        }
      } else {
        const err102 = { instancePath: instancePath + "/headline", schemaPath: "#/$defs/textBox/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err102];
        } else {
          vErrors.push(err102);
        }
        errors++;
      }
    }
    if (data.logo !== void 0) {
      let data37 = data.logo;
      if (data37 && typeof data37 == "object" && !Array.isArray(data37)) {
        if (data37.x === void 0) {
          const err103 = { instancePath: instancePath + "/logo", schemaPath: "#/$defs/logoBox/required", keyword: "required", params: { missingProperty: "x" }, message: "must have required property 'x'" };
          if (vErrors === null) {
            vErrors = [err103];
          } else {
            vErrors.push(err103);
          }
          errors++;
        }
        if (data37.y === void 0) {
          const err104 = { instancePath: instancePath + "/logo", schemaPath: "#/$defs/logoBox/required", keyword: "required", params: { missingProperty: "y" }, message: "must have required property 'y'" };
          if (vErrors === null) {
            vErrors = [err104];
          } else {
            vErrors.push(err104);
          }
          errors++;
        }
        if (data37.width === void 0) {
          const err105 = { instancePath: instancePath + "/logo", schemaPath: "#/$defs/logoBox/required", keyword: "required", params: { missingProperty: "width" }, message: "must have required property 'width'" };
          if (vErrors === null) {
            vErrors = [err105];
          } else {
            vErrors.push(err105);
          }
          errors++;
        }
        if (data37.height === void 0) {
          const err106 = { instancePath: instancePath + "/logo", schemaPath: "#/$defs/logoBox/required", keyword: "required", params: { missingProperty: "height" }, message: "must have required property 'height'" };
          if (vErrors === null) {
            vErrors = [err106];
          } else {
            vErrors.push(err106);
          }
          errors++;
        }
        for (const key5 in data37) {
          if (!(key5 === "x" || key5 === "y" || key5 === "width" || key5 === "height")) {
            const err107 = { instancePath: instancePath + "/logo", schemaPath: "#/$defs/logoBox/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key5 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err107];
            } else {
              vErrors.push(err107);
            }
            errors++;
          }
        }
        if (data37.x !== void 0) {
          let data38 = data37.x;
          if (!(typeof data38 == "number" && (!(data38 % 1) && !isNaN(data38)) && isFinite(data38))) {
            const err108 = { instancePath: instancePath + "/logo/x", schemaPath: "#/$defs/logoBox/properties/x/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err108];
            } else {
              vErrors.push(err108);
            }
            errors++;
          }
          if (typeof data38 == "number" && isFinite(data38)) {
            if (data38 < 0 || isNaN(data38)) {
              const err109 = { instancePath: instancePath + "/logo/x", schemaPath: "#/$defs/logoBox/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err109];
              } else {
                vErrors.push(err109);
              }
              errors++;
            }
          }
        }
        if (data37.y !== void 0) {
          let data39 = data37.y;
          if (!(typeof data39 == "number" && (!(data39 % 1) && !isNaN(data39)) && isFinite(data39))) {
            const err110 = { instancePath: instancePath + "/logo/y", schemaPath: "#/$defs/logoBox/properties/y/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err110];
            } else {
              vErrors.push(err110);
            }
            errors++;
          }
          if (typeof data39 == "number" && isFinite(data39)) {
            if (data39 < 0 || isNaN(data39)) {
              const err111 = { instancePath: instancePath + "/logo/y", schemaPath: "#/$defs/logoBox/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err111];
              } else {
                vErrors.push(err111);
              }
              errors++;
            }
          }
        }
        if (data37.width !== void 0) {
          let data40 = data37.width;
          if (!(typeof data40 == "number" && (!(data40 % 1) && !isNaN(data40)) && isFinite(data40))) {
            const err112 = { instancePath: instancePath + "/logo/width", schemaPath: "#/$defs/logoBox/properties/width/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err112];
            } else {
              vErrors.push(err112);
            }
            errors++;
          }
          if (typeof data40 == "number" && isFinite(data40)) {
            if (data40 < 1 || isNaN(data40)) {
              const err113 = { instancePath: instancePath + "/logo/width", schemaPath: "#/$defs/logoBox/properties/width/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err113];
              } else {
                vErrors.push(err113);
              }
              errors++;
            }
          }
        }
        if (data37.height !== void 0) {
          let data41 = data37.height;
          if (!(typeof data41 == "number" && (!(data41 % 1) && !isNaN(data41)) && isFinite(data41))) {
            const err114 = { instancePath: instancePath + "/logo/height", schemaPath: "#/$defs/logoBox/properties/height/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err114];
            } else {
              vErrors.push(err114);
            }
            errors++;
          }
          if (typeof data41 == "number" && isFinite(data41)) {
            if (data41 < 1 || isNaN(data41)) {
              const err115 = { instancePath: instancePath + "/logo/height", schemaPath: "#/$defs/logoBox/properties/height/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err115];
              } else {
                vErrors.push(err115);
              }
              errors++;
            }
          }
        }
      } else {
        const err116 = { instancePath: instancePath + "/logo", schemaPath: "#/$defs/logoBox/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err116];
        } else {
          vErrors.push(err116);
        }
        errors++;
      }
    }
    if (data.name !== void 0) {
      let data42 = data.name;
      if (data42 && typeof data42 == "object" && !Array.isArray(data42)) {
        if (data42.x === void 0) {
          const err117 = { instancePath: instancePath + "/name", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "x" }, message: "must have required property 'x'" };
          if (vErrors === null) {
            vErrors = [err117];
          } else {
            vErrors.push(err117);
          }
          errors++;
        }
        if (data42.y === void 0) {
          const err118 = { instancePath: instancePath + "/name", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "y" }, message: "must have required property 'y'" };
          if (vErrors === null) {
            vErrors = [err118];
          } else {
            vErrors.push(err118);
          }
          errors++;
        }
        if (data42.width === void 0) {
          const err119 = { instancePath: instancePath + "/name", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "width" }, message: "must have required property 'width'" };
          if (vErrors === null) {
            vErrors = [err119];
          } else {
            vErrors.push(err119);
          }
          errors++;
        }
        if (data42.height === void 0) {
          const err120 = { instancePath: instancePath + "/name", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "height" }, message: "must have required property 'height'" };
          if (vErrors === null) {
            vErrors = [err120];
          } else {
            vErrors.push(err120);
          }
          errors++;
        }
        if (data42.fontSize === void 0) {
          const err121 = { instancePath: instancePath + "/name", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "fontSize" }, message: "must have required property 'fontSize'" };
          if (vErrors === null) {
            vErrors = [err121];
          } else {
            vErrors.push(err121);
          }
          errors++;
        }
        if (data42.color === void 0) {
          const err122 = { instancePath: instancePath + "/name", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "color" }, message: "must have required property 'color'" };
          if (vErrors === null) {
            vErrors = [err122];
          } else {
            vErrors.push(err122);
          }
          errors++;
        }
        for (const key6 in data42) {
          if (!func1.call(schema51.properties, key6)) {
            const err123 = { instancePath: instancePath + "/name", schemaPath: "#/$defs/textBox/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key6 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err123];
            } else {
              vErrors.push(err123);
            }
            errors++;
          }
        }
        if (data42.x !== void 0) {
          let data43 = data42.x;
          if (!(typeof data43 == "number" && (!(data43 % 1) && !isNaN(data43)) && isFinite(data43))) {
            const err124 = { instancePath: instancePath + "/name/x", schemaPath: "#/$defs/textBox/properties/x/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err124];
            } else {
              vErrors.push(err124);
            }
            errors++;
          }
          if (typeof data43 == "number" && isFinite(data43)) {
            if (data43 < 0 || isNaN(data43)) {
              const err125 = { instancePath: instancePath + "/name/x", schemaPath: "#/$defs/textBox/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err125];
              } else {
                vErrors.push(err125);
              }
              errors++;
            }
          }
        }
        if (data42.y !== void 0) {
          let data44 = data42.y;
          if (!(typeof data44 == "number" && (!(data44 % 1) && !isNaN(data44)) && isFinite(data44))) {
            const err126 = { instancePath: instancePath + "/name/y", schemaPath: "#/$defs/textBox/properties/y/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err126];
            } else {
              vErrors.push(err126);
            }
            errors++;
          }
          if (typeof data44 == "number" && isFinite(data44)) {
            if (data44 < 0 || isNaN(data44)) {
              const err127 = { instancePath: instancePath + "/name/y", schemaPath: "#/$defs/textBox/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err127];
              } else {
                vErrors.push(err127);
              }
              errors++;
            }
          }
        }
        if (data42.width !== void 0) {
          let data45 = data42.width;
          if (!(typeof data45 == "number" && (!(data45 % 1) && !isNaN(data45)) && isFinite(data45))) {
            const err128 = { instancePath: instancePath + "/name/width", schemaPath: "#/$defs/textBox/properties/width/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err128];
            } else {
              vErrors.push(err128);
            }
            errors++;
          }
          if (typeof data45 == "number" && isFinite(data45)) {
            if (data45 < 1 || isNaN(data45)) {
              const err129 = { instancePath: instancePath + "/name/width", schemaPath: "#/$defs/textBox/properties/width/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err129];
              } else {
                vErrors.push(err129);
              }
              errors++;
            }
          }
        }
        if (data42.height !== void 0) {
          let data46 = data42.height;
          if (!(typeof data46 == "number" && (!(data46 % 1) && !isNaN(data46)) && isFinite(data46))) {
            const err130 = { instancePath: instancePath + "/name/height", schemaPath: "#/$defs/textBox/properties/height/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err130];
            } else {
              vErrors.push(err130);
            }
            errors++;
          }
          if (typeof data46 == "number" && isFinite(data46)) {
            if (data46 < 1 || isNaN(data46)) {
              const err131 = { instancePath: instancePath + "/name/height", schemaPath: "#/$defs/textBox/properties/height/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err131];
              } else {
                vErrors.push(err131);
              }
              errors++;
            }
          }
        }
        if (data42.fontSize !== void 0) {
          let data47 = data42.fontSize;
          if (Array.isArray(data47)) {
            if (data47.length > 2) {
              const err132 = { instancePath: instancePath + "/name/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/maxItems", keyword: "maxItems", params: { limit: 2 }, message: "must NOT have more than 2 items" };
              if (vErrors === null) {
                vErrors = [err132];
              } else {
                vErrors.push(err132);
              }
              errors++;
            }
            if (data47.length < 2) {
              const err133 = { instancePath: instancePath + "/name/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/minItems", keyword: "minItems", params: { limit: 2 }, message: "must NOT have fewer than 2 items" };
              if (vErrors === null) {
                vErrors = [err133];
              } else {
                vErrors.push(err133);
              }
              errors++;
            }
            const len2 = data47.length;
            for (let i2 = 0; i2 < len2; i2++) {
              let data48 = data47[i2];
              if (!(typeof data48 == "number" && (!(data48 % 1) && !isNaN(data48)) && isFinite(data48))) {
                const err134 = { instancePath: instancePath + "/name/fontSize/" + i2, schemaPath: "#/$defs/textBox/properties/fontSize/items/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
                if (vErrors === null) {
                  vErrors = [err134];
                } else {
                  vErrors.push(err134);
                }
                errors++;
              }
              if (typeof data48 == "number" && isFinite(data48)) {
                if (data48 > 400 || isNaN(data48)) {
                  const err135 = { instancePath: instancePath + "/name/fontSize/" + i2, schemaPath: "#/$defs/textBox/properties/fontSize/items/maximum", keyword: "maximum", params: { comparison: "<=", limit: 400 }, message: "must be <= 400" };
                  if (vErrors === null) {
                    vErrors = [err135];
                  } else {
                    vErrors.push(err135);
                  }
                  errors++;
                }
                if (data48 < 8 || isNaN(data48)) {
                  const err136 = { instancePath: instancePath + "/name/fontSize/" + i2, schemaPath: "#/$defs/textBox/properties/fontSize/items/minimum", keyword: "minimum", params: { comparison: ">=", limit: 8 }, message: "must be >= 8" };
                  if (vErrors === null) {
                    vErrors = [err136];
                  } else {
                    vErrors.push(err136);
                  }
                  errors++;
                }
              }
            }
          } else {
            const err137 = { instancePath: instancePath + "/name/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/type", keyword: "type", params: { type: "array" }, message: "must be array" };
            if (vErrors === null) {
              vErrors = [err137];
            } else {
              vErrors.push(err137);
            }
            errors++;
          }
        }
        if (data42.color !== void 0) {
          let data49 = data42.color;
          if (typeof data49 === "string") {
            if (func3(data49) < 2) {
              const err138 = { instancePath: instancePath + "/name/color", schemaPath: "#/$defs/textBox/properties/color/minLength", keyword: "minLength", params: { limit: 2 }, message: "must NOT have fewer than 2 characters" };
              if (vErrors === null) {
                vErrors = [err138];
              } else {
                vErrors.push(err138);
              }
              errors++;
            }
          } else {
            const err139 = { instancePath: instancePath + "/name/color", schemaPath: "#/$defs/textBox/properties/color/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err139];
            } else {
              vErrors.push(err139);
            }
            errors++;
          }
        }
        if (data42.family !== void 0) {
          if (typeof data42.family !== "string") {
            const err140 = { instancePath: instancePath + "/name/family", schemaPath: "#/$defs/textBox/properties/family/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err140];
            } else {
              vErrors.push(err140);
            }
            errors++;
          }
        }
        if (data42.align !== void 0) {
          let data51 = data42.align;
          if (typeof data51 !== "string") {
            const err141 = { instancePath: instancePath + "/name/align", schemaPath: "#/$defs/textBox/properties/align/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err141];
            } else {
              vErrors.push(err141);
            }
            errors++;
          }
          if (!(data51 === "left" || data51 === "center" || data51 === "right")) {
            const err142 = { instancePath: instancePath + "/name/align", schemaPath: "#/$defs/textBox/properties/align/enum", keyword: "enum", params: { allowedValues: schema51.properties.align.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err142];
            } else {
              vErrors.push(err142);
            }
            errors++;
          }
        }
        if (data42.transform !== void 0) {
          let data52 = data42.transform;
          if (typeof data52 !== "string") {
            const err143 = { instancePath: instancePath + "/name/transform", schemaPath: "#/$defs/textBox/properties/transform/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err143];
            } else {
              vErrors.push(err143);
            }
            errors++;
          }
          if (!(data52 === "uppercase")) {
            const err144 = { instancePath: instancePath + "/name/transform", schemaPath: "#/$defs/textBox/properties/transform/enum", keyword: "enum", params: { allowedValues: schema51.properties.transform.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err144];
            } else {
              vErrors.push(err144);
            }
            errors++;
          }
        }
        if (data42.lineHeight !== void 0) {
          let data53 = data42.lineHeight;
          if (typeof data53 == "number" && isFinite(data53)) {
            if (data53 > 2 || isNaN(data53)) {
              const err145 = { instancePath: instancePath + "/name/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/maximum", keyword: "maximum", params: { comparison: "<=", limit: 2 }, message: "must be <= 2" };
              if (vErrors === null) {
                vErrors = [err145];
              } else {
                vErrors.push(err145);
              }
              errors++;
            }
            if (data53 < 0.8 || isNaN(data53)) {
              const err146 = { instancePath: instancePath + "/name/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0.8 }, message: "must be >= 0.8" };
              if (vErrors === null) {
                vErrors = [err146];
              } else {
                vErrors.push(err146);
              }
              errors++;
            }
          } else {
            const err147 = { instancePath: instancePath + "/name/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/type", keyword: "type", params: { type: "number" }, message: "must be number" };
            if (vErrors === null) {
              vErrors = [err147];
            } else {
              vErrors.push(err147);
            }
            errors++;
          }
        }
      } else {
        const err148 = { instancePath: instancePath + "/name", schemaPath: "#/$defs/textBox/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err148];
        } else {
          vErrors.push(err148);
        }
        errors++;
      }
    }
    if (data.role !== void 0) {
      let data54 = data.role;
      if (data54 && typeof data54 == "object" && !Array.isArray(data54)) {
        if (data54.x === void 0) {
          const err149 = { instancePath: instancePath + "/role", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "x" }, message: "must have required property 'x'" };
          if (vErrors === null) {
            vErrors = [err149];
          } else {
            vErrors.push(err149);
          }
          errors++;
        }
        if (data54.y === void 0) {
          const err150 = { instancePath: instancePath + "/role", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "y" }, message: "must have required property 'y'" };
          if (vErrors === null) {
            vErrors = [err150];
          } else {
            vErrors.push(err150);
          }
          errors++;
        }
        if (data54.width === void 0) {
          const err151 = { instancePath: instancePath + "/role", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "width" }, message: "must have required property 'width'" };
          if (vErrors === null) {
            vErrors = [err151];
          } else {
            vErrors.push(err151);
          }
          errors++;
        }
        if (data54.height === void 0) {
          const err152 = { instancePath: instancePath + "/role", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "height" }, message: "must have required property 'height'" };
          if (vErrors === null) {
            vErrors = [err152];
          } else {
            vErrors.push(err152);
          }
          errors++;
        }
        if (data54.fontSize === void 0) {
          const err153 = { instancePath: instancePath + "/role", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "fontSize" }, message: "must have required property 'fontSize'" };
          if (vErrors === null) {
            vErrors = [err153];
          } else {
            vErrors.push(err153);
          }
          errors++;
        }
        if (data54.color === void 0) {
          const err154 = { instancePath: instancePath + "/role", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "color" }, message: "must have required property 'color'" };
          if (vErrors === null) {
            vErrors = [err154];
          } else {
            vErrors.push(err154);
          }
          errors++;
        }
        for (const key7 in data54) {
          if (!func1.call(schema51.properties, key7)) {
            const err155 = { instancePath: instancePath + "/role", schemaPath: "#/$defs/textBox/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key7 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err155];
            } else {
              vErrors.push(err155);
            }
            errors++;
          }
        }
        if (data54.x !== void 0) {
          let data55 = data54.x;
          if (!(typeof data55 == "number" && (!(data55 % 1) && !isNaN(data55)) && isFinite(data55))) {
            const err156 = { instancePath: instancePath + "/role/x", schemaPath: "#/$defs/textBox/properties/x/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err156];
            } else {
              vErrors.push(err156);
            }
            errors++;
          }
          if (typeof data55 == "number" && isFinite(data55)) {
            if (data55 < 0 || isNaN(data55)) {
              const err157 = { instancePath: instancePath + "/role/x", schemaPath: "#/$defs/textBox/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err157];
              } else {
                vErrors.push(err157);
              }
              errors++;
            }
          }
        }
        if (data54.y !== void 0) {
          let data56 = data54.y;
          if (!(typeof data56 == "number" && (!(data56 % 1) && !isNaN(data56)) && isFinite(data56))) {
            const err158 = { instancePath: instancePath + "/role/y", schemaPath: "#/$defs/textBox/properties/y/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err158];
            } else {
              vErrors.push(err158);
            }
            errors++;
          }
          if (typeof data56 == "number" && isFinite(data56)) {
            if (data56 < 0 || isNaN(data56)) {
              const err159 = { instancePath: instancePath + "/role/y", schemaPath: "#/$defs/textBox/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err159];
              } else {
                vErrors.push(err159);
              }
              errors++;
            }
          }
        }
        if (data54.width !== void 0) {
          let data57 = data54.width;
          if (!(typeof data57 == "number" && (!(data57 % 1) && !isNaN(data57)) && isFinite(data57))) {
            const err160 = { instancePath: instancePath + "/role/width", schemaPath: "#/$defs/textBox/properties/width/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err160];
            } else {
              vErrors.push(err160);
            }
            errors++;
          }
          if (typeof data57 == "number" && isFinite(data57)) {
            if (data57 < 1 || isNaN(data57)) {
              const err161 = { instancePath: instancePath + "/role/width", schemaPath: "#/$defs/textBox/properties/width/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err161];
              } else {
                vErrors.push(err161);
              }
              errors++;
            }
          }
        }
        if (data54.height !== void 0) {
          let data58 = data54.height;
          if (!(typeof data58 == "number" && (!(data58 % 1) && !isNaN(data58)) && isFinite(data58))) {
            const err162 = { instancePath: instancePath + "/role/height", schemaPath: "#/$defs/textBox/properties/height/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err162];
            } else {
              vErrors.push(err162);
            }
            errors++;
          }
          if (typeof data58 == "number" && isFinite(data58)) {
            if (data58 < 1 || isNaN(data58)) {
              const err163 = { instancePath: instancePath + "/role/height", schemaPath: "#/$defs/textBox/properties/height/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err163];
              } else {
                vErrors.push(err163);
              }
              errors++;
            }
          }
        }
        if (data54.fontSize !== void 0) {
          let data59 = data54.fontSize;
          if (Array.isArray(data59)) {
            if (data59.length > 2) {
              const err164 = { instancePath: instancePath + "/role/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/maxItems", keyword: "maxItems", params: { limit: 2 }, message: "must NOT have more than 2 items" };
              if (vErrors === null) {
                vErrors = [err164];
              } else {
                vErrors.push(err164);
              }
              errors++;
            }
            if (data59.length < 2) {
              const err165 = { instancePath: instancePath + "/role/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/minItems", keyword: "minItems", params: { limit: 2 }, message: "must NOT have fewer than 2 items" };
              if (vErrors === null) {
                vErrors = [err165];
              } else {
                vErrors.push(err165);
              }
              errors++;
            }
            const len3 = data59.length;
            for (let i3 = 0; i3 < len3; i3++) {
              let data60 = data59[i3];
              if (!(typeof data60 == "number" && (!(data60 % 1) && !isNaN(data60)) && isFinite(data60))) {
                const err166 = { instancePath: instancePath + "/role/fontSize/" + i3, schemaPath: "#/$defs/textBox/properties/fontSize/items/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
                if (vErrors === null) {
                  vErrors = [err166];
                } else {
                  vErrors.push(err166);
                }
                errors++;
              }
              if (typeof data60 == "number" && isFinite(data60)) {
                if (data60 > 400 || isNaN(data60)) {
                  const err167 = { instancePath: instancePath + "/role/fontSize/" + i3, schemaPath: "#/$defs/textBox/properties/fontSize/items/maximum", keyword: "maximum", params: { comparison: "<=", limit: 400 }, message: "must be <= 400" };
                  if (vErrors === null) {
                    vErrors = [err167];
                  } else {
                    vErrors.push(err167);
                  }
                  errors++;
                }
                if (data60 < 8 || isNaN(data60)) {
                  const err168 = { instancePath: instancePath + "/role/fontSize/" + i3, schemaPath: "#/$defs/textBox/properties/fontSize/items/minimum", keyword: "minimum", params: { comparison: ">=", limit: 8 }, message: "must be >= 8" };
                  if (vErrors === null) {
                    vErrors = [err168];
                  } else {
                    vErrors.push(err168);
                  }
                  errors++;
                }
              }
            }
          } else {
            const err169 = { instancePath: instancePath + "/role/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/type", keyword: "type", params: { type: "array" }, message: "must be array" };
            if (vErrors === null) {
              vErrors = [err169];
            } else {
              vErrors.push(err169);
            }
            errors++;
          }
        }
        if (data54.color !== void 0) {
          let data61 = data54.color;
          if (typeof data61 === "string") {
            if (func3(data61) < 2) {
              const err170 = { instancePath: instancePath + "/role/color", schemaPath: "#/$defs/textBox/properties/color/minLength", keyword: "minLength", params: { limit: 2 }, message: "must NOT have fewer than 2 characters" };
              if (vErrors === null) {
                vErrors = [err170];
              } else {
                vErrors.push(err170);
              }
              errors++;
            }
          } else {
            const err171 = { instancePath: instancePath + "/role/color", schemaPath: "#/$defs/textBox/properties/color/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err171];
            } else {
              vErrors.push(err171);
            }
            errors++;
          }
        }
        if (data54.family !== void 0) {
          if (typeof data54.family !== "string") {
            const err172 = { instancePath: instancePath + "/role/family", schemaPath: "#/$defs/textBox/properties/family/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err172];
            } else {
              vErrors.push(err172);
            }
            errors++;
          }
        }
        if (data54.align !== void 0) {
          let data63 = data54.align;
          if (typeof data63 !== "string") {
            const err173 = { instancePath: instancePath + "/role/align", schemaPath: "#/$defs/textBox/properties/align/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err173];
            } else {
              vErrors.push(err173);
            }
            errors++;
          }
          if (!(data63 === "left" || data63 === "center" || data63 === "right")) {
            const err174 = { instancePath: instancePath + "/role/align", schemaPath: "#/$defs/textBox/properties/align/enum", keyword: "enum", params: { allowedValues: schema51.properties.align.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err174];
            } else {
              vErrors.push(err174);
            }
            errors++;
          }
        }
        if (data54.transform !== void 0) {
          let data64 = data54.transform;
          if (typeof data64 !== "string") {
            const err175 = { instancePath: instancePath + "/role/transform", schemaPath: "#/$defs/textBox/properties/transform/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err175];
            } else {
              vErrors.push(err175);
            }
            errors++;
          }
          if (!(data64 === "uppercase")) {
            const err176 = { instancePath: instancePath + "/role/transform", schemaPath: "#/$defs/textBox/properties/transform/enum", keyword: "enum", params: { allowedValues: schema51.properties.transform.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err176];
            } else {
              vErrors.push(err176);
            }
            errors++;
          }
        }
        if (data54.lineHeight !== void 0) {
          let data65 = data54.lineHeight;
          if (typeof data65 == "number" && isFinite(data65)) {
            if (data65 > 2 || isNaN(data65)) {
              const err177 = { instancePath: instancePath + "/role/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/maximum", keyword: "maximum", params: { comparison: "<=", limit: 2 }, message: "must be <= 2" };
              if (vErrors === null) {
                vErrors = [err177];
              } else {
                vErrors.push(err177);
              }
              errors++;
            }
            if (data65 < 0.8 || isNaN(data65)) {
              const err178 = { instancePath: instancePath + "/role/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0.8 }, message: "must be >= 0.8" };
              if (vErrors === null) {
                vErrors = [err178];
              } else {
                vErrors.push(err178);
              }
              errors++;
            }
          } else {
            const err179 = { instancePath: instancePath + "/role/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/type", keyword: "type", params: { type: "number" }, message: "must be number" };
            if (vErrors === null) {
              vErrors = [err179];
            } else {
              vErrors.push(err179);
            }
            errors++;
          }
        }
      } else {
        const err180 = { instancePath: instancePath + "/role", schemaPath: "#/$defs/textBox/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err180];
        } else {
          vErrors.push(err180);
        }
        errors++;
      }
    }
    if (data.sessionTitle !== void 0) {
      let data66 = data.sessionTitle;
      if (data66 && typeof data66 == "object" && !Array.isArray(data66)) {
        if (data66.x === void 0) {
          const err181 = { instancePath: instancePath + "/sessionTitle", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "x" }, message: "must have required property 'x'" };
          if (vErrors === null) {
            vErrors = [err181];
          } else {
            vErrors.push(err181);
          }
          errors++;
        }
        if (data66.y === void 0) {
          const err182 = { instancePath: instancePath + "/sessionTitle", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "y" }, message: "must have required property 'y'" };
          if (vErrors === null) {
            vErrors = [err182];
          } else {
            vErrors.push(err182);
          }
          errors++;
        }
        if (data66.width === void 0) {
          const err183 = { instancePath: instancePath + "/sessionTitle", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "width" }, message: "must have required property 'width'" };
          if (vErrors === null) {
            vErrors = [err183];
          } else {
            vErrors.push(err183);
          }
          errors++;
        }
        if (data66.height === void 0) {
          const err184 = { instancePath: instancePath + "/sessionTitle", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "height" }, message: "must have required property 'height'" };
          if (vErrors === null) {
            vErrors = [err184];
          } else {
            vErrors.push(err184);
          }
          errors++;
        }
        if (data66.fontSize === void 0) {
          const err185 = { instancePath: instancePath + "/sessionTitle", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "fontSize" }, message: "must have required property 'fontSize'" };
          if (vErrors === null) {
            vErrors = [err185];
          } else {
            vErrors.push(err185);
          }
          errors++;
        }
        if (data66.color === void 0) {
          const err186 = { instancePath: instancePath + "/sessionTitle", schemaPath: "#/$defs/textBox/required", keyword: "required", params: { missingProperty: "color" }, message: "must have required property 'color'" };
          if (vErrors === null) {
            vErrors = [err186];
          } else {
            vErrors.push(err186);
          }
          errors++;
        }
        for (const key8 in data66) {
          if (!func1.call(schema51.properties, key8)) {
            const err187 = { instancePath: instancePath + "/sessionTitle", schemaPath: "#/$defs/textBox/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key8 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err187];
            } else {
              vErrors.push(err187);
            }
            errors++;
          }
        }
        if (data66.x !== void 0) {
          let data67 = data66.x;
          if (!(typeof data67 == "number" && (!(data67 % 1) && !isNaN(data67)) && isFinite(data67))) {
            const err188 = { instancePath: instancePath + "/sessionTitle/x", schemaPath: "#/$defs/textBox/properties/x/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err188];
            } else {
              vErrors.push(err188);
            }
            errors++;
          }
          if (typeof data67 == "number" && isFinite(data67)) {
            if (data67 < 0 || isNaN(data67)) {
              const err189 = { instancePath: instancePath + "/sessionTitle/x", schemaPath: "#/$defs/textBox/properties/x/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err189];
              } else {
                vErrors.push(err189);
              }
              errors++;
            }
          }
        }
        if (data66.y !== void 0) {
          let data68 = data66.y;
          if (!(typeof data68 == "number" && (!(data68 % 1) && !isNaN(data68)) && isFinite(data68))) {
            const err190 = { instancePath: instancePath + "/sessionTitle/y", schemaPath: "#/$defs/textBox/properties/y/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err190];
            } else {
              vErrors.push(err190);
            }
            errors++;
          }
          if (typeof data68 == "number" && isFinite(data68)) {
            if (data68 < 0 || isNaN(data68)) {
              const err191 = { instancePath: instancePath + "/sessionTitle/y", schemaPath: "#/$defs/textBox/properties/y/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0 }, message: "must be >= 0" };
              if (vErrors === null) {
                vErrors = [err191];
              } else {
                vErrors.push(err191);
              }
              errors++;
            }
          }
        }
        if (data66.width !== void 0) {
          let data69 = data66.width;
          if (!(typeof data69 == "number" && (!(data69 % 1) && !isNaN(data69)) && isFinite(data69))) {
            const err192 = { instancePath: instancePath + "/sessionTitle/width", schemaPath: "#/$defs/textBox/properties/width/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err192];
            } else {
              vErrors.push(err192);
            }
            errors++;
          }
          if (typeof data69 == "number" && isFinite(data69)) {
            if (data69 < 1 || isNaN(data69)) {
              const err193 = { instancePath: instancePath + "/sessionTitle/width", schemaPath: "#/$defs/textBox/properties/width/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err193];
              } else {
                vErrors.push(err193);
              }
              errors++;
            }
          }
        }
        if (data66.height !== void 0) {
          let data70 = data66.height;
          if (!(typeof data70 == "number" && (!(data70 % 1) && !isNaN(data70)) && isFinite(data70))) {
            const err194 = { instancePath: instancePath + "/sessionTitle/height", schemaPath: "#/$defs/textBox/properties/height/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err194];
            } else {
              vErrors.push(err194);
            }
            errors++;
          }
          if (typeof data70 == "number" && isFinite(data70)) {
            if (data70 < 1 || isNaN(data70)) {
              const err195 = { instancePath: instancePath + "/sessionTitle/height", schemaPath: "#/$defs/textBox/properties/height/minimum", keyword: "minimum", params: { comparison: ">=", limit: 1 }, message: "must be >= 1" };
              if (vErrors === null) {
                vErrors = [err195];
              } else {
                vErrors.push(err195);
              }
              errors++;
            }
          }
        }
        if (data66.fontSize !== void 0) {
          let data71 = data66.fontSize;
          if (Array.isArray(data71)) {
            if (data71.length > 2) {
              const err196 = { instancePath: instancePath + "/sessionTitle/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/maxItems", keyword: "maxItems", params: { limit: 2 }, message: "must NOT have more than 2 items" };
              if (vErrors === null) {
                vErrors = [err196];
              } else {
                vErrors.push(err196);
              }
              errors++;
            }
            if (data71.length < 2) {
              const err197 = { instancePath: instancePath + "/sessionTitle/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/minItems", keyword: "minItems", params: { limit: 2 }, message: "must NOT have fewer than 2 items" };
              if (vErrors === null) {
                vErrors = [err197];
              } else {
                vErrors.push(err197);
              }
              errors++;
            }
            const len4 = data71.length;
            for (let i4 = 0; i4 < len4; i4++) {
              let data72 = data71[i4];
              if (!(typeof data72 == "number" && (!(data72 % 1) && !isNaN(data72)) && isFinite(data72))) {
                const err198 = { instancePath: instancePath + "/sessionTitle/fontSize/" + i4, schemaPath: "#/$defs/textBox/properties/fontSize/items/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
                if (vErrors === null) {
                  vErrors = [err198];
                } else {
                  vErrors.push(err198);
                }
                errors++;
              }
              if (typeof data72 == "number" && isFinite(data72)) {
                if (data72 > 400 || isNaN(data72)) {
                  const err199 = { instancePath: instancePath + "/sessionTitle/fontSize/" + i4, schemaPath: "#/$defs/textBox/properties/fontSize/items/maximum", keyword: "maximum", params: { comparison: "<=", limit: 400 }, message: "must be <= 400" };
                  if (vErrors === null) {
                    vErrors = [err199];
                  } else {
                    vErrors.push(err199);
                  }
                  errors++;
                }
                if (data72 < 8 || isNaN(data72)) {
                  const err200 = { instancePath: instancePath + "/sessionTitle/fontSize/" + i4, schemaPath: "#/$defs/textBox/properties/fontSize/items/minimum", keyword: "minimum", params: { comparison: ">=", limit: 8 }, message: "must be >= 8" };
                  if (vErrors === null) {
                    vErrors = [err200];
                  } else {
                    vErrors.push(err200);
                  }
                  errors++;
                }
              }
            }
          } else {
            const err201 = { instancePath: instancePath + "/sessionTitle/fontSize", schemaPath: "#/$defs/textBox/properties/fontSize/type", keyword: "type", params: { type: "array" }, message: "must be array" };
            if (vErrors === null) {
              vErrors = [err201];
            } else {
              vErrors.push(err201);
            }
            errors++;
          }
        }
        if (data66.color !== void 0) {
          let data73 = data66.color;
          if (typeof data73 === "string") {
            if (func3(data73) < 2) {
              const err202 = { instancePath: instancePath + "/sessionTitle/color", schemaPath: "#/$defs/textBox/properties/color/minLength", keyword: "minLength", params: { limit: 2 }, message: "must NOT have fewer than 2 characters" };
              if (vErrors === null) {
                vErrors = [err202];
              } else {
                vErrors.push(err202);
              }
              errors++;
            }
          } else {
            const err203 = { instancePath: instancePath + "/sessionTitle/color", schemaPath: "#/$defs/textBox/properties/color/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err203];
            } else {
              vErrors.push(err203);
            }
            errors++;
          }
        }
        if (data66.family !== void 0) {
          if (typeof data66.family !== "string") {
            const err204 = { instancePath: instancePath + "/sessionTitle/family", schemaPath: "#/$defs/textBox/properties/family/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err204];
            } else {
              vErrors.push(err204);
            }
            errors++;
          }
        }
        if (data66.align !== void 0) {
          let data75 = data66.align;
          if (typeof data75 !== "string") {
            const err205 = { instancePath: instancePath + "/sessionTitle/align", schemaPath: "#/$defs/textBox/properties/align/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err205];
            } else {
              vErrors.push(err205);
            }
            errors++;
          }
          if (!(data75 === "left" || data75 === "center" || data75 === "right")) {
            const err206 = { instancePath: instancePath + "/sessionTitle/align", schemaPath: "#/$defs/textBox/properties/align/enum", keyword: "enum", params: { allowedValues: schema51.properties.align.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err206];
            } else {
              vErrors.push(err206);
            }
            errors++;
          }
        }
        if (data66.transform !== void 0) {
          let data76 = data66.transform;
          if (typeof data76 !== "string") {
            const err207 = { instancePath: instancePath + "/sessionTitle/transform", schemaPath: "#/$defs/textBox/properties/transform/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err207];
            } else {
              vErrors.push(err207);
            }
            errors++;
          }
          if (!(data76 === "uppercase")) {
            const err208 = { instancePath: instancePath + "/sessionTitle/transform", schemaPath: "#/$defs/textBox/properties/transform/enum", keyword: "enum", params: { allowedValues: schema51.properties.transform.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err208];
            } else {
              vErrors.push(err208);
            }
            errors++;
          }
        }
        if (data66.lineHeight !== void 0) {
          let data77 = data66.lineHeight;
          if (typeof data77 == "number" && isFinite(data77)) {
            if (data77 > 2 || isNaN(data77)) {
              const err209 = { instancePath: instancePath + "/sessionTitle/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/maximum", keyword: "maximum", params: { comparison: "<=", limit: 2 }, message: "must be <= 2" };
              if (vErrors === null) {
                vErrors = [err209];
              } else {
                vErrors.push(err209);
              }
              errors++;
            }
            if (data77 < 0.8 || isNaN(data77)) {
              const err210 = { instancePath: instancePath + "/sessionTitle/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/minimum", keyword: "minimum", params: { comparison: ">=", limit: 0.8 }, message: "must be >= 0.8" };
              if (vErrors === null) {
                vErrors = [err210];
              } else {
                vErrors.push(err210);
              }
              errors++;
            }
          } else {
            const err211 = { instancePath: instancePath + "/sessionTitle/lineHeight", schemaPath: "#/$defs/textBox/properties/lineHeight/type", keyword: "type", params: { type: "number" }, message: "must be number" };
            if (vErrors === null) {
              vErrors = [err211];
            } else {
              vErrors.push(err211);
            }
            errors++;
          }
        }
      } else {
        const err212 = { instancePath: instancePath + "/sessionTitle", schemaPath: "#/$defs/textBox/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err212];
        } else {
          vErrors.push(err212);
        }
        errors++;
      }
    }
  } else {
    const err213 = { instancePath, schemaPath: "#/type", keyword: "type", params: { type: "object" }, message: "must be object" };
    if (vErrors === null) {
      vErrors = [err213];
    } else {
      vErrors.push(err213);
    }
    errors++;
  }
  validate30.errors = vErrors;
  return errors === 0;
}
validate30.evaluated = { "props": true, "dynamicProps": false, "dynamicItems": false };
function validate29(data, { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate29.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = void 0;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = void 0;
  }
  if (!validate30(data, { instancePath, parentData, parentDataProperty, rootData, dynamicAnchors })) {
    vErrors = vErrors === null ? validate30.errors : vErrors.concat(validate30.errors);
    errors = vErrors.length;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.tagline === void 0) {
      const err0 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "tagline" }, message: "must have required property 'tagline'" };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.headline === void 0) {
      const err1 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "headline" }, message: "must have required property 'headline'" };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.logo === void 0) {
      const err2 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "logo" }, message: "must have required property 'logo'" };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
  } else {
    const err3 = { instancePath, schemaPath: "#/type", keyword: "type", params: { type: "object" }, message: "must be object" };
    if (vErrors === null) {
      vErrors = [err3];
    } else {
      vErrors.push(err3);
    }
    errors++;
  }
  validate29.errors = vErrors;
  return errors === 0;
}
validate29.evaluated = { "props": true, "dynamicProps": false, "dynamicItems": false };
function validate36(data, { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate36.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = void 0;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = void 0;
  }
  if (!validate30(data, { instancePath, parentData, parentDataProperty, rootData, dynamicAnchors })) {
    vErrors = vErrors === null ? validate30.errors : vErrors.concat(validate30.errors);
    errors = vErrors.length;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.logo === void 0) {
      const err0 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "logo" }, message: "must have required property 'logo'" };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
  } else {
    const err1 = { instancePath, schemaPath: "#/type", keyword: "type", params: { type: "object" }, message: "must be object" };
    if (vErrors === null) {
      vErrors = [err1];
    } else {
      vErrors.push(err1);
    }
    errors++;
  }
  validate36.errors = vErrors;
  return errors === 0;
}
validate36.evaluated = { "props": true, "dynamicProps": false, "dynamicItems": false };
function validate20(data, { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}) {
  ;
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate20.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = void 0;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = void 0;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.event === void 0) {
      const err0 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "event" }, message: "must have required property 'event'" };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.phase === void 0) {
      const err1 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "phase" }, message: "must have required property 'phase'" };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.phases === void 0) {
      const err2 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "phases" }, message: "must have required property 'phases'" };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
    if (data.features === void 0) {
      const err3 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "features" }, message: "must have required property 'features'" };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
    }
    if (data.caption === void 0) {
      const err4 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "caption" }, message: "must have required property 'caption'" };
      if (vErrors === null) {
        vErrors = [err4];
      } else {
        vErrors.push(err4);
      }
      errors++;
    }
    if (data.brand === void 0) {
      const err5 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "brand" }, message: "must have required property 'brand'" };
      if (vErrors === null) {
        vErrors = [err5];
      } else {
        vErrors.push(err5);
      }
      errors++;
    }
    if (data.images === void 0) {
      const err6 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "images" }, message: "must have required property 'images'" };
      if (vErrors === null) {
        vErrors = [err6];
      } else {
        vErrors.push(err6);
      }
      errors++;
    }
    if (data.formats === void 0) {
      const err7 = { instancePath, schemaPath: "#/required", keyword: "required", params: { missingProperty: "formats" }, message: "must have required property 'formats'" };
      if (vErrors === null) {
        vErrors = [err7];
      } else {
        vErrors.push(err7);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!func1.call(schema31.properties, key0)) {
        const err8 = { instancePath, schemaPath: "#/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key0 }, message: "must NOT have additional properties" };
        if (vErrors === null) {
          vErrors = [err8];
        } else {
          vErrors.push(err8);
        }
        errors++;
      }
    }
    if (data.$schema !== void 0) {
      if (typeof data.$schema !== "string") {
        const err9 = { instancePath: instancePath + "/$schema", schemaPath: "#/properties/%24schema/type", keyword: "type", params: { type: "string" }, message: "must be string" };
        if (vErrors === null) {
          vErrors = [err9];
        } else {
          vErrors.push(err9);
        }
        errors++;
      }
    }
    if (data.defaultFormat !== void 0) {
      let data1 = data.defaultFormat;
      if (typeof data1 !== "string") {
        const err10 = { instancePath: instancePath + "/defaultFormat", schemaPath: "#/properties/defaultFormat/type", keyword: "type", params: { type: "string" }, message: "must be string" };
        if (vErrors === null) {
          vErrors = [err10];
        } else {
          vErrors.push(err10);
        }
        errors++;
      }
      if (!(data1 === "portrait" || data1 === "square" || data1 === "story" || data1 === "landscape" || data1 === "avatar")) {
        const err11 = { instancePath: instancePath + "/defaultFormat", schemaPath: "#/properties/defaultFormat/enum", keyword: "enum", params: { allowedValues: schema31.properties.defaultFormat.enum }, message: "must be equal to one of the allowed values" };
        if (vErrors === null) {
          vErrors = [err11];
        } else {
          vErrors.push(err11);
        }
        errors++;
      }
    }
    if (data.event !== void 0) {
      let data2 = data.event;
      if (data2 && typeof data2 == "object" && !Array.isArray(data2)) {
        if (data2.name === void 0) {
          const err12 = { instancePath: instancePath + "/event", schemaPath: "#/properties/event/required", keyword: "required", params: { missingProperty: "name" }, message: "must have required property 'name'" };
          if (vErrors === null) {
            vErrors = [err12];
          } else {
            vErrors.push(err12);
          }
          errors++;
        }
        if (data2.url === void 0) {
          const err13 = { instancePath: instancePath + "/event", schemaPath: "#/properties/event/required", keyword: "required", params: { missingProperty: "url" }, message: "must have required property 'url'" };
          if (vErrors === null) {
            vErrors = [err13];
          } else {
            vErrors.push(err13);
          }
          errors++;
        }
        if (data2.hashtag === void 0) {
          const err14 = { instancePath: instancePath + "/event", schemaPath: "#/properties/event/required", keyword: "required", params: { missingProperty: "hashtag" }, message: "must have required property 'hashtag'" };
          if (vErrors === null) {
            vErrors = [err14];
          } else {
            vErrors.push(err14);
          }
          errors++;
        }
        if (data2.hashtags === void 0) {
          const err15 = { instancePath: instancePath + "/event", schemaPath: "#/properties/event/required", keyword: "required", params: { missingProperty: "hashtags" }, message: "must have required property 'hashtags'" };
          if (vErrors === null) {
            vErrors = [err15];
          } else {
            vErrors.push(err15);
          }
          errors++;
        }
        for (const key1 in data2) {
          if (!func1.call(schema31.properties.event.properties, key1)) {
            const err16 = { instancePath: instancePath + "/event", schemaPath: "#/properties/event/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key1 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err16];
            } else {
              vErrors.push(err16);
            }
            errors++;
          }
        }
        if (data2.name !== void 0) {
          let data3 = data2.name;
          if (typeof data3 === "string") {
            if (func3(data3) < 2) {
              const err17 = { instancePath: instancePath + "/event/name", schemaPath: "#/properties/event/properties/name/minLength", keyword: "minLength", params: { limit: 2 }, message: "must NOT have fewer than 2 characters" };
              if (vErrors === null) {
                vErrors = [err17];
              } else {
                vErrors.push(err17);
              }
              errors++;
            }
          } else {
            const err18 = { instancePath: instancePath + "/event/name", schemaPath: "#/properties/event/properties/name/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err18];
            } else {
              vErrors.push(err18);
            }
            errors++;
          }
        }
        if (data2.year !== void 0) {
          let data4 = data2.year;
          if (!(typeof data4 == "number" && (!(data4 % 1) && !isNaN(data4)) && isFinite(data4))) {
            const err19 = { instancePath: instancePath + "/event/year", schemaPath: "#/properties/event/properties/year/type", keyword: "type", params: { type: "integer" }, message: "must be integer" };
            if (vErrors === null) {
              vErrors = [err19];
            } else {
              vErrors.push(err19);
            }
            errors++;
          }
          if (typeof data4 == "number" && isFinite(data4)) {
            if (data4 > 2100 || isNaN(data4)) {
              const err20 = { instancePath: instancePath + "/event/year", schemaPath: "#/properties/event/properties/year/maximum", keyword: "maximum", params: { comparison: "<=", limit: 2100 }, message: "must be <= 2100" };
              if (vErrors === null) {
                vErrors = [err20];
              } else {
                vErrors.push(err20);
              }
              errors++;
            }
            if (data4 < 2020 || isNaN(data4)) {
              const err21 = { instancePath: instancePath + "/event/year", schemaPath: "#/properties/event/properties/year/minimum", keyword: "minimum", params: { comparison: ">=", limit: 2020 }, message: "must be >= 2020" };
              if (vErrors === null) {
                vErrors = [err21];
              } else {
                vErrors.push(err21);
              }
              errors++;
            }
          }
        }
        if (data2.dateLine !== void 0) {
          if (typeof data2.dateLine !== "string") {
            const err22 = { instancePath: instancePath + "/event/dateLine", schemaPath: "#/properties/event/properties/dateLine/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err22];
            } else {
              vErrors.push(err22);
            }
            errors++;
          }
        }
        if (data2.startDate !== void 0) {
          let data6 = data2.startDate;
          if (typeof data6 === "string") {
            if (!formats0.validate(data6)) {
              const err23 = { instancePath: instancePath + "/event/startDate", schemaPath: "#/properties/event/properties/startDate/format", keyword: "format", params: { format: "date" }, message: 'must match format "date"' };
              if (vErrors === null) {
                vErrors = [err23];
              } else {
                vErrors.push(err23);
              }
              errors++;
            }
          } else {
            const err24 = { instancePath: instancePath + "/event/startDate", schemaPath: "#/properties/event/properties/startDate/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err24];
            } else {
              vErrors.push(err24);
            }
            errors++;
          }
        }
        if (data2.endDate !== void 0) {
          let data7 = data2.endDate;
          if (typeof data7 === "string") {
            if (!formats0.validate(data7)) {
              const err25 = { instancePath: instancePath + "/event/endDate", schemaPath: "#/properties/event/properties/endDate/format", keyword: "format", params: { format: "date" }, message: 'must match format "date"' };
              if (vErrors === null) {
                vErrors = [err25];
              } else {
                vErrors.push(err25);
              }
              errors++;
            }
          } else {
            const err26 = { instancePath: instancePath + "/event/endDate", schemaPath: "#/properties/event/properties/endDate/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err26];
            } else {
              vErrors.push(err26);
            }
            errors++;
          }
        }
        if (data2.place !== void 0) {
          let data8 = data2.place;
          if (typeof data8 === "string") {
            if (func3(data8) < 1) {
              const err27 = { instancePath: instancePath + "/event/place", schemaPath: "#/properties/event/properties/place/minLength", keyword: "minLength", params: { limit: 1 }, message: "must NOT have fewer than 1 characters" };
              if (vErrors === null) {
                vErrors = [err27];
              } else {
                vErrors.push(err27);
              }
              errors++;
            }
          } else {
            const err28 = { instancePath: instancePath + "/event/place", schemaPath: "#/properties/event/properties/place/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err28];
            } else {
              vErrors.push(err28);
            }
            errors++;
          }
        }
        if (data2.url !== void 0) {
          if (typeof data2.url !== "string") {
            const err29 = { instancePath: instancePath + "/event/url", schemaPath: "#/properties/event/properties/url/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err29];
            } else {
              vErrors.push(err29);
            }
            errors++;
          }
        }
        if (data2.hashtag !== void 0) {
          let data10 = data2.hashtag;
          if (typeof data10 === "string") {
            if (!pattern4.test(data10)) {
              const err30 = { instancePath: instancePath + "/event/hashtag", schemaPath: "#/properties/event/properties/hashtag/pattern", keyword: "pattern", params: { pattern: "^#([A-Za-z0-9]|\\{yy\\})+$" }, message: 'must match pattern "^#([A-Za-z0-9]|\\{yy\\})+$"' };
              if (vErrors === null) {
                vErrors = [err30];
              } else {
                vErrors.push(err30);
              }
              errors++;
            }
          } else {
            const err31 = { instancePath: instancePath + "/event/hashtag", schemaPath: "#/properties/event/properties/hashtag/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err31];
            } else {
              vErrors.push(err31);
            }
            errors++;
          }
        }
        if (data2.hashtags !== void 0) {
          let data11 = data2.hashtags;
          if (Array.isArray(data11)) {
            if (data11.length > 6) {
              const err32 = { instancePath: instancePath + "/event/hashtags", schemaPath: "#/properties/event/properties/hashtags/maxItems", keyword: "maxItems", params: { limit: 6 }, message: "must NOT have more than 6 items" };
              if (vErrors === null) {
                vErrors = [err32];
              } else {
                vErrors.push(err32);
              }
              errors++;
            }
            if (data11.length < 1) {
              const err33 = { instancePath: instancePath + "/event/hashtags", schemaPath: "#/properties/event/properties/hashtags/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" };
              if (vErrors === null) {
                vErrors = [err33];
              } else {
                vErrors.push(err33);
              }
              errors++;
            }
            const len0 = data11.length;
            for (let i0 = 0; i0 < len0; i0++) {
              let data12 = data11[i0];
              if (typeof data12 === "string") {
                if (!pattern4.test(data12)) {
                  const err34 = { instancePath: instancePath + "/event/hashtags/" + i0, schemaPath: "#/properties/event/properties/hashtags/items/pattern", keyword: "pattern", params: { pattern: "^#([A-Za-z0-9]|\\{yy\\})+$" }, message: 'must match pattern "^#([A-Za-z0-9]|\\{yy\\})+$"' };
                  if (vErrors === null) {
                    vErrors = [err34];
                  } else {
                    vErrors.push(err34);
                  }
                  errors++;
                }
              } else {
                const err35 = { instancePath: instancePath + "/event/hashtags/" + i0, schemaPath: "#/properties/event/properties/hashtags/items/type", keyword: "type", params: { type: "string" }, message: "must be string" };
                if (vErrors === null) {
                  vErrors = [err35];
                } else {
                  vErrors.push(err35);
                }
                errors++;
              }
            }
          } else {
            const err36 = { instancePath: instancePath + "/event/hashtags", schemaPath: "#/properties/event/properties/hashtags/type", keyword: "type", params: { type: "array" }, message: "must be array" };
            if (vErrors === null) {
              vErrors = [err36];
            } else {
              vErrors.push(err36);
            }
            errors++;
          }
        }
      } else {
        const err37 = { instancePath: instancePath + "/event", schemaPath: "#/properties/event/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err37];
        } else {
          vErrors.push(err37);
        }
        errors++;
      }
    }
    if (data.phase !== void 0) {
      let data13 = data.phase;
      if (data13 && typeof data13 == "object" && !Array.isArray(data13)) {
        if (data13.mode === void 0) {
          const err38 = { instancePath: instancePath + "/phase", schemaPath: "#/properties/phase/required", keyword: "required", params: { missingProperty: "mode" }, message: "must have required property 'mode'" };
          if (vErrors === null) {
            vErrors = [err38];
          } else {
            vErrors.push(err38);
          }
          errors++;
        }
        for (const key2 in data13) {
          if (!(key2 === "mode" || key2 === "auto")) {
            const err39 = { instancePath: instancePath + "/phase", schemaPath: "#/properties/phase/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key2 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err39];
            } else {
              vErrors.push(err39);
            }
            errors++;
          }
        }
        if (data13.mode !== void 0) {
          let data14 = data13.mode;
          if (typeof data14 !== "string") {
            const err40 = { instancePath: instancePath + "/phase/mode", schemaPath: "#/properties/phase/properties/mode/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err40];
            } else {
              vErrors.push(err40);
            }
            errors++;
          }
          if (!(data14 === "auto" || data14 === "pre" || data14 === "live" || data14 === "post")) {
            const err41 = { instancePath: instancePath + "/phase/mode", schemaPath: "#/properties/phase/properties/mode/enum", keyword: "enum", params: { allowedValues: schema31.properties.phase.properties.mode.enum }, message: "must be equal to one of the allowed values" };
            if (vErrors === null) {
              vErrors = [err41];
            } else {
              vErrors.push(err41);
            }
            errors++;
          }
        }
        if (data13.auto !== void 0) {
          let data15 = data13.auto;
          if (data15 && typeof data15 == "object" && !Array.isArray(data15)) {
            if (data15.liveStart === void 0) {
              const err42 = { instancePath: instancePath + "/phase/auto", schemaPath: "#/properties/phase/properties/auto/required", keyword: "required", params: { missingProperty: "liveStart" }, message: "must have required property 'liveStart'" };
              if (vErrors === null) {
                vErrors = [err42];
              } else {
                vErrors.push(err42);
              }
              errors++;
            }
            if (data15.postStart === void 0) {
              const err43 = { instancePath: instancePath + "/phase/auto", schemaPath: "#/properties/phase/properties/auto/required", keyword: "required", params: { missingProperty: "postStart" }, message: "must have required property 'postStart'" };
              if (vErrors === null) {
                vErrors = [err43];
              } else {
                vErrors.push(err43);
              }
              errors++;
            }
            for (const key3 in data15) {
              if (!(key3 === "liveStart" || key3 === "postStart")) {
                const err44 = { instancePath: instancePath + "/phase/auto", schemaPath: "#/properties/phase/properties/auto/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key3 }, message: "must NOT have additional properties" };
                if (vErrors === null) {
                  vErrors = [err44];
                } else {
                  vErrors.push(err44);
                }
                errors++;
              }
            }
            if (data15.liveStart !== void 0) {
              let data16 = data15.liveStart;
              if (typeof data16 === "string") {
                if (!formats4.validate(data16)) {
                  const err45 = { instancePath: instancePath + "/phase/auto/liveStart", schemaPath: "#/properties/phase/properties/auto/properties/liveStart/format", keyword: "format", params: { format: "date-time" }, message: 'must match format "date-time"' };
                  if (vErrors === null) {
                    vErrors = [err45];
                  } else {
                    vErrors.push(err45);
                  }
                  errors++;
                }
              } else {
                const err46 = { instancePath: instancePath + "/phase/auto/liveStart", schemaPath: "#/properties/phase/properties/auto/properties/liveStart/type", keyword: "type", params: { type: "string" }, message: "must be string" };
                if (vErrors === null) {
                  vErrors = [err46];
                } else {
                  vErrors.push(err46);
                }
                errors++;
              }
            }
            if (data15.postStart !== void 0) {
              let data17 = data15.postStart;
              if (typeof data17 === "string") {
                if (!formats4.validate(data17)) {
                  const err47 = { instancePath: instancePath + "/phase/auto/postStart", schemaPath: "#/properties/phase/properties/auto/properties/postStart/format", keyword: "format", params: { format: "date-time" }, message: 'must match format "date-time"' };
                  if (vErrors === null) {
                    vErrors = [err47];
                  } else {
                    vErrors.push(err47);
                  }
                  errors++;
                }
              } else {
                const err48 = { instancePath: instancePath + "/phase/auto/postStart", schemaPath: "#/properties/phase/properties/auto/properties/postStart/type", keyword: "type", params: { type: "string" }, message: "must be string" };
                if (vErrors === null) {
                  vErrors = [err48];
                } else {
                  vErrors.push(err48);
                }
                errors++;
              }
            }
          } else {
            const err49 = { instancePath: instancePath + "/phase/auto", schemaPath: "#/properties/phase/properties/auto/type", keyword: "type", params: { type: "object" }, message: "must be object" };
            if (vErrors === null) {
              vErrors = [err49];
            } else {
              vErrors.push(err49);
            }
            errors++;
          }
        }
      } else {
        const err50 = { instancePath: instancePath + "/phase", schemaPath: "#/properties/phase/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err50];
        } else {
          vErrors.push(err50);
        }
        errors++;
      }
    }
    if (data.phases !== void 0) {
      let data18 = data.phases;
      if (data18 && typeof data18 == "object" && !Array.isArray(data18)) {
        if (data18.pre === void 0) {
          const err51 = { instancePath: instancePath + "/phases", schemaPath: "#/properties/phases/required", keyword: "required", params: { missingProperty: "pre" }, message: "must have required property 'pre'" };
          if (vErrors === null) {
            vErrors = [err51];
          } else {
            vErrors.push(err51);
          }
          errors++;
        }
        if (data18.live === void 0) {
          const err52 = { instancePath: instancePath + "/phases", schemaPath: "#/properties/phases/required", keyword: "required", params: { missingProperty: "live" }, message: "must have required property 'live'" };
          if (vErrors === null) {
            vErrors = [err52];
          } else {
            vErrors.push(err52);
          }
          errors++;
        }
        if (data18.post === void 0) {
          const err53 = { instancePath: instancePath + "/phases", schemaPath: "#/properties/phases/required", keyword: "required", params: { missingProperty: "post" }, message: "must have required property 'post'" };
          if (vErrors === null) {
            vErrors = [err53];
          } else {
            vErrors.push(err53);
          }
          errors++;
        }
        for (const key4 in data18) {
          if (!(key4 === "pre" || key4 === "live" || key4 === "post")) {
            const err54 = { instancePath: instancePath + "/phases", schemaPath: "#/properties/phases/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key4 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err54];
            } else {
              vErrors.push(err54);
            }
            errors++;
          }
        }
        if (data18.pre !== void 0) {
          if (!validate21(data18.pre, { instancePath: instancePath + "/phases/pre", parentData: data18, parentDataProperty: "pre", rootData, dynamicAnchors })) {
            vErrors = vErrors === null ? validate21.errors : vErrors.concat(validate21.errors);
            errors = vErrors.length;
          }
        }
        if (data18.live !== void 0) {
          if (!validate21(data18.live, { instancePath: instancePath + "/phases/live", parentData: data18, parentDataProperty: "live", rootData, dynamicAnchors })) {
            vErrors = vErrors === null ? validate21.errors : vErrors.concat(validate21.errors);
            errors = vErrors.length;
          }
        }
        if (data18.post !== void 0) {
          if (!validate21(data18.post, { instancePath: instancePath + "/phases/post", parentData: data18, parentDataProperty: "post", rootData, dynamicAnchors })) {
            vErrors = vErrors === null ? validate21.errors : vErrors.concat(validate21.errors);
            errors = vErrors.length;
          }
        }
      } else {
        const err55 = { instancePath: instancePath + "/phases", schemaPath: "#/properties/phases/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err55];
        } else {
          vErrors.push(err55);
        }
        errors++;
      }
    }
    if (data.features !== void 0) {
      let data22 = data.features;
      if (data22 && typeof data22 == "object" && !Array.isArray(data22)) {
        if (data22.ownName === void 0) {
          const err56 = { instancePath: instancePath + "/features", schemaPath: "#/$defs/featureToggles/required", keyword: "required", params: { missingProperty: "ownName" }, message: "must have required property 'ownName'" };
          if (vErrors === null) {
            vErrors = [err56];
          } else {
            vErrors.push(err56);
          }
          errors++;
        }
        if (data22.roleCompany === void 0) {
          const err57 = { instancePath: instancePath + "/features", schemaPath: "#/$defs/featureToggles/required", keyword: "required", params: { missingProperty: "roleCompany" }, message: "must have required property 'roleCompany'" };
          if (vErrors === null) {
            vErrors = [err57];
          } else {
            vErrors.push(err57);
          }
          errors++;
        }
        if (data22.sessionTitle === void 0) {
          const err58 = { instancePath: instancePath + "/features", schemaPath: "#/$defs/featureToggles/required", keyword: "required", params: { missingProperty: "sessionTitle" }, message: "must have required property 'sessionTitle'" };
          if (vErrors === null) {
            vErrors = [err58];
          } else {
            vErrors.push(err58);
          }
          errors++;
        }
        if (data22.customTagline === void 0) {
          const err59 = { instancePath: instancePath + "/features", schemaPath: "#/$defs/featureToggles/required", keyword: "required", params: { missingProperty: "customTagline" }, message: "must have required property 'customTagline'" };
          if (vErrors === null) {
            vErrors = [err59];
          } else {
            vErrors.push(err59);
          }
          errors++;
        }
        if (data22.variants === void 0) {
          const err60 = { instancePath: instancePath + "/features", schemaPath: "#/$defs/featureToggles/required", keyword: "required", params: { missingProperty: "variants" }, message: "must have required property 'variants'" };
          if (vErrors === null) {
            vErrors = [err60];
          } else {
            vErrors.push(err60);
          }
          errors++;
        }
        if (data22.caption === void 0) {
          const err61 = { instancePath: instancePath + "/features", schemaPath: "#/$defs/featureToggles/required", keyword: "required", params: { missingProperty: "caption" }, message: "must have required property 'caption'" };
          if (vErrors === null) {
            vErrors = [err61];
          } else {
            vErrors.push(err61);
          }
          errors++;
        }
        for (const key5 in data22) {
          if (!func1.call(schema34.properties, key5)) {
            const err62 = { instancePath: instancePath + "/features", schemaPath: "#/$defs/featureToggles/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key5 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err62];
            } else {
              vErrors.push(err62);
            }
            errors++;
          }
        }
        if (data22.gridOverlay !== void 0) {
          if (typeof data22.gridOverlay !== "boolean") {
            const err63 = { instancePath: instancePath + "/features/gridOverlay", schemaPath: "#/$defs/featureToggles/properties/gridOverlay/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err63];
            } else {
              vErrors.push(err63);
            }
            errors++;
          }
        }
        if (data22.stickyPreview !== void 0) {
          if (typeof data22.stickyPreview !== "boolean") {
            const err64 = { instancePath: instancePath + "/features/stickyPreview", schemaPath: "#/$defs/featureToggles/properties/stickyPreview/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err64];
            } else {
              vErrors.push(err64);
            }
            errors++;
          }
        }
        if (data22.organizerCrop !== void 0) {
          if (typeof data22.organizerCrop !== "boolean") {
            const err65 = { instancePath: instancePath + "/features/organizerCrop", schemaPath: "#/$defs/featureToggles/properties/organizerCrop/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err65];
            } else {
              vErrors.push(err65);
            }
            errors++;
          }
        }
        if (data22.ownName !== void 0) {
          if (typeof data22.ownName !== "boolean") {
            const err66 = { instancePath: instancePath + "/features/ownName", schemaPath: "#/$defs/featureToggles/properties/ownName/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err66];
            } else {
              vErrors.push(err66);
            }
            errors++;
          }
        }
        if (data22.roleCompany !== void 0) {
          if (typeof data22.roleCompany !== "boolean") {
            const err67 = { instancePath: instancePath + "/features/roleCompany", schemaPath: "#/$defs/featureToggles/properties/roleCompany/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err67];
            } else {
              vErrors.push(err67);
            }
            errors++;
          }
        }
        if (data22.sessionTitle !== void 0) {
          if (typeof data22.sessionTitle !== "boolean") {
            const err68 = { instancePath: instancePath + "/features/sessionTitle", schemaPath: "#/$defs/featureToggles/properties/sessionTitle/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err68];
            } else {
              vErrors.push(err68);
            }
            errors++;
          }
        }
        if (data22.customTagline !== void 0) {
          if (typeof data22.customTagline !== "boolean") {
            const err69 = { instancePath: instancePath + "/features/customTagline", schemaPath: "#/$defs/featureToggles/properties/customTagline/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err69];
            } else {
              vErrors.push(err69);
            }
            errors++;
          }
        }
        if (data22.variants !== void 0) {
          if (typeof data22.variants !== "boolean") {
            const err70 = { instancePath: instancePath + "/features/variants", schemaPath: "#/$defs/featureToggles/properties/variants/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err70];
            } else {
              vErrors.push(err70);
            }
            errors++;
          }
        }
        if (data22.caption !== void 0) {
          if (typeof data22.caption !== "boolean") {
            const err71 = { instancePath: instancePath + "/features/caption", schemaPath: "#/$defs/featureToggles/properties/caption/type", keyword: "type", params: { type: "boolean" }, message: "must be boolean" };
            if (vErrors === null) {
              vErrors = [err71];
            } else {
              vErrors.push(err71);
            }
            errors++;
          }
        }
      } else {
        const err72 = { instancePath: instancePath + "/features", schemaPath: "#/$defs/featureToggles/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err72];
        } else {
          vErrors.push(err72);
        }
        errors++;
      }
    }
    if (data.caption !== void 0) {
      let data32 = data.caption;
      if (data32 && typeof data32 == "object" && !Array.isArray(data32)) {
        if (data32.template === void 0) {
          const err73 = { instancePath: instancePath + "/caption", schemaPath: "#/properties/caption/required", keyword: "required", params: { missingProperty: "template" }, message: "must have required property 'template'" };
          if (vErrors === null) {
            vErrors = [err73];
          } else {
            vErrors.push(err73);
          }
          errors++;
        }
        for (const key6 in data32) {
          if (!(key6 === "template")) {
            const err74 = { instancePath: instancePath + "/caption", schemaPath: "#/properties/caption/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key6 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err74];
            } else {
              vErrors.push(err74);
            }
            errors++;
          }
        }
        if (data32.template !== void 0) {
          let data33 = data32.template;
          if (typeof data33 === "string") {
            if (func3(data33) < 4) {
              const err75 = { instancePath: instancePath + "/caption/template", schemaPath: "#/properties/caption/properties/template/minLength", keyword: "minLength", params: { limit: 4 }, message: "must NOT have fewer than 4 characters" };
              if (vErrors === null) {
                vErrors = [err75];
              } else {
                vErrors.push(err75);
              }
              errors++;
            }
          } else {
            const err76 = { instancePath: instancePath + "/caption/template", schemaPath: "#/properties/caption/properties/template/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err76];
            } else {
              vErrors.push(err76);
            }
            errors++;
          }
        }
      } else {
        const err77 = { instancePath: instancePath + "/caption", schemaPath: "#/properties/caption/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err77];
        } else {
          vErrors.push(err77);
        }
        errors++;
      }
    }
    if (data.site !== void 0) {
      let data34 = data.site;
      if (data34 && typeof data34 == "object" && !Array.isArray(data34)) {
        for (const key7 in data34) {
          if (!(key7 === "homeUrl" || key7 === "legalNoticeUrl" || key7 === "privacyUrl")) {
            const err78 = { instancePath: instancePath + "/site", schemaPath: "#/properties/site/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key7 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err78];
            } else {
              vErrors.push(err78);
            }
            errors++;
          }
        }
        if (data34.homeUrl !== void 0) {
          let data35 = data34.homeUrl;
          if (typeof data35 === "string") {
            if (!pattern6.test(data35)) {
              const err79 = { instancePath: instancePath + "/site/homeUrl", schemaPath: "#/$defs/httpsUrl/pattern", keyword: "pattern", params: { pattern: "^https://[^\\s]+$" }, message: 'must match pattern "^https://[^\\s]+$"' };
              if (vErrors === null) {
                vErrors = [err79];
              } else {
                vErrors.push(err79);
              }
              errors++;
            }
          } else {
            const err80 = { instancePath: instancePath + "/site/homeUrl", schemaPath: "#/$defs/httpsUrl/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err80];
            } else {
              vErrors.push(err80);
            }
            errors++;
          }
        }
        if (data34.legalNoticeUrl !== void 0) {
          let data36 = data34.legalNoticeUrl;
          if (typeof data36 === "string") {
            if (!pattern6.test(data36)) {
              const err81 = { instancePath: instancePath + "/site/legalNoticeUrl", schemaPath: "#/$defs/httpsUrl/pattern", keyword: "pattern", params: { pattern: "^https://[^\\s]+$" }, message: 'must match pattern "^https://[^\\s]+$"' };
              if (vErrors === null) {
                vErrors = [err81];
              } else {
                vErrors.push(err81);
              }
              errors++;
            }
          } else {
            const err82 = { instancePath: instancePath + "/site/legalNoticeUrl", schemaPath: "#/$defs/httpsUrl/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err82];
            } else {
              vErrors.push(err82);
            }
            errors++;
          }
        }
        if (data34.privacyUrl !== void 0) {
          let data37 = data34.privacyUrl;
          if (typeof data37 === "string") {
            if (!pattern6.test(data37)) {
              const err83 = { instancePath: instancePath + "/site/privacyUrl", schemaPath: "#/$defs/httpsUrl/pattern", keyword: "pattern", params: { pattern: "^https://[^\\s]+$" }, message: 'must match pattern "^https://[^\\s]+$"' };
              if (vErrors === null) {
                vErrors = [err83];
              } else {
                vErrors.push(err83);
              }
              errors++;
            }
          } else {
            const err84 = { instancePath: instancePath + "/site/privacyUrl", schemaPath: "#/$defs/httpsUrl/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err84];
            } else {
              vErrors.push(err84);
            }
            errors++;
          }
        }
      } else {
        const err85 = { instancePath: instancePath + "/site", schemaPath: "#/properties/site/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err85];
        } else {
          vErrors.push(err85);
        }
        errors++;
      }
    }
    if (data.brand !== void 0) {
      let data38 = data.brand;
      if (data38 && typeof data38 == "object" && !Array.isArray(data38)) {
        if (data38.logo === void 0) {
          const err86 = { instancePath: instancePath + "/brand", schemaPath: "#/properties/brand/required", keyword: "required", params: { missingProperty: "logo" }, message: "must have required property 'logo'" };
          if (vErrors === null) {
            vErrors = [err86];
          } else {
            vErrors.push(err86);
          }
          errors++;
        }
        if (data38.colors === void 0) {
          const err87 = { instancePath: instancePath + "/brand", schemaPath: "#/properties/brand/required", keyword: "required", params: { missingProperty: "colors" }, message: "must have required property 'colors'" };
          if (vErrors === null) {
            vErrors = [err87];
          } else {
            vErrors.push(err87);
          }
          errors++;
        }
        if (data38.fonts === void 0) {
          const err88 = { instancePath: instancePath + "/brand", schemaPath: "#/properties/brand/required", keyword: "required", params: { missingProperty: "fonts" }, message: "must have required property 'fonts'" };
          if (vErrors === null) {
            vErrors = [err88];
          } else {
            vErrors.push(err88);
          }
          errors++;
        }
        if (data38.variants === void 0) {
          const err89 = { instancePath: instancePath + "/brand", schemaPath: "#/properties/brand/required", keyword: "required", params: { missingProperty: "variants" }, message: "must have required property 'variants'" };
          if (vErrors === null) {
            vErrors = [err89];
          } else {
            vErrors.push(err89);
          }
          errors++;
        }
        for (const key8 in data38) {
          if (!(key8 === "logo" || key8 === "logoColor" || key8 === "colors" || key8 === "fonts" || key8 === "variants")) {
            const err90 = { instancePath: instancePath + "/brand", schemaPath: "#/properties/brand/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key8 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err90];
            } else {
              vErrors.push(err90);
            }
            errors++;
          }
        }
        if (data38.logo !== void 0) {
          let data39 = data38.logo;
          if (typeof data39 === "string") {
            if (!pattern9.test(data39)) {
              const err91 = { instancePath: instancePath + "/brand/logo", schemaPath: "#/$defs/filePath/pattern", keyword: "pattern", params: { pattern: "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$" }, message: 'must match pattern "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$"' };
              if (vErrors === null) {
                vErrors = [err91];
              } else {
                vErrors.push(err91);
              }
              errors++;
            }
          } else {
            const err92 = { instancePath: instancePath + "/brand/logo", schemaPath: "#/$defs/filePath/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err92];
            } else {
              vErrors.push(err92);
            }
            errors++;
          }
        }
        if (data38.logoColor !== void 0) {
          if (typeof data38.logoColor !== "string") {
            const err93 = { instancePath: instancePath + "/brand/logoColor", schemaPath: "#/properties/brand/properties/logoColor/type", keyword: "type", params: { type: "string" }, message: "must be string" };
            if (vErrors === null) {
              vErrors = [err93];
            } else {
              vErrors.push(err93);
            }
            errors++;
          }
        }
        if (data38.colors !== void 0) {
          let data41 = data38.colors;
          if (data41 && typeof data41 == "object" && !Array.isArray(data41)) {
            if (Object.keys(data41).length < 1) {
              const err94 = { instancePath: instancePath + "/brand/colors", schemaPath: "#/properties/brand/properties/colors/minProperties", keyword: "minProperties", params: { limit: 1 }, message: "must NOT have fewer than 1 properties" };
              if (vErrors === null) {
                vErrors = [err94];
              } else {
                vErrors.push(err94);
              }
              errors++;
            }
            for (const key9 in data41) {
              let data42 = data41[key9];
              if (typeof data42 === "string") {
                if (!pattern10.test(data42)) {
                  const err95 = { instancePath: instancePath + "/brand/colors/" + key9.replace(/~/g, "~0").replace(/\//g, "~1"), schemaPath: "#/$defs/hexColor/pattern", keyword: "pattern", params: { pattern: "^#[0-9a-fA-F]{6}$" }, message: 'must match pattern "^#[0-9a-fA-F]{6}$"' };
                  if (vErrors === null) {
                    vErrors = [err95];
                  } else {
                    vErrors.push(err95);
                  }
                  errors++;
                }
              } else {
                const err96 = { instancePath: instancePath + "/brand/colors/" + key9.replace(/~/g, "~0").replace(/\//g, "~1"), schemaPath: "#/$defs/hexColor/type", keyword: "type", params: { type: "string" }, message: "must be string" };
                if (vErrors === null) {
                  vErrors = [err96];
                } else {
                  vErrors.push(err96);
                }
                errors++;
              }
            }
          } else {
            const err97 = { instancePath: instancePath + "/brand/colors", schemaPath: "#/properties/brand/properties/colors/type", keyword: "type", params: { type: "object" }, message: "must be object" };
            if (vErrors === null) {
              vErrors = [err97];
            } else {
              vErrors.push(err97);
            }
            errors++;
          }
        }
        if (data38.fonts !== void 0) {
          let data43 = data38.fonts;
          if (Array.isArray(data43)) {
            if (data43.length < 1) {
              const err98 = { instancePath: instancePath + "/brand/fonts", schemaPath: "#/properties/brand/properties/fonts/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" };
              if (vErrors === null) {
                vErrors = [err98];
              } else {
                vErrors.push(err98);
              }
              errors++;
            }
            const len1 = data43.length;
            for (let i1 = 0; i1 < len1; i1++) {
              if (!validate25(data43[i1], { instancePath: instancePath + "/brand/fonts/" + i1, parentData: data43, parentDataProperty: i1, rootData, dynamicAnchors })) {
                vErrors = vErrors === null ? validate25.errors : vErrors.concat(validate25.errors);
                errors = vErrors.length;
              }
            }
          } else {
            const err99 = { instancePath: instancePath + "/brand/fonts", schemaPath: "#/properties/brand/properties/fonts/type", keyword: "type", params: { type: "array" }, message: "must be array" };
            if (vErrors === null) {
              vErrors = [err99];
            } else {
              vErrors.push(err99);
            }
            errors++;
          }
        }
        if (data38.variants !== void 0) {
          let data45 = data38.variants;
          if (Array.isArray(data45)) {
            if (data45.length < 1) {
              const err100 = { instancePath: instancePath + "/brand/variants", schemaPath: "#/properties/brand/properties/variants/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" };
              if (vErrors === null) {
                vErrors = [err100];
              } else {
                vErrors.push(err100);
              }
              errors++;
            }
            const len2 = data45.length;
            for (let i2 = 0; i2 < len2; i2++) {
              if (!validate27(data45[i2], { instancePath: instancePath + "/brand/variants/" + i2, parentData: data45, parentDataProperty: i2, rootData, dynamicAnchors })) {
                vErrors = vErrors === null ? validate27.errors : vErrors.concat(validate27.errors);
                errors = vErrors.length;
              }
            }
          } else {
            const err101 = { instancePath: instancePath + "/brand/variants", schemaPath: "#/properties/brand/properties/variants/type", keyword: "type", params: { type: "array" }, message: "must be array" };
            if (vErrors === null) {
              vErrors = [err101];
            } else {
              vErrors.push(err101);
            }
            errors++;
          }
        }
      } else {
        const err102 = { instancePath: instancePath + "/brand", schemaPath: "#/properties/brand/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err102];
        } else {
          vErrors.push(err102);
        }
        errors++;
      }
    }
    if (data.images !== void 0) {
      let data47 = data.images;
      if (Array.isArray(data47)) {
        if (data47.length > 9) {
          const err103 = { instancePath: instancePath + "/images", schemaPath: "#/properties/images/maxItems", keyword: "maxItems", params: { limit: 9 }, message: "must NOT have more than 9 items" };
          if (vErrors === null) {
            vErrors = [err103];
          } else {
            vErrors.push(err103);
          }
          errors++;
        }
        if (data47.length < 1) {
          const err104 = { instancePath: instancePath + "/images", schemaPath: "#/properties/images/minItems", keyword: "minItems", params: { limit: 1 }, message: "must NOT have fewer than 1 items" };
          if (vErrors === null) {
            vErrors = [err104];
          } else {
            vErrors.push(err104);
          }
          errors++;
        }
        const len3 = data47.length;
        for (let i3 = 0; i3 < len3; i3++) {
          let data48 = data47[i3];
          if (data48 && typeof data48 == "object" && !Array.isArray(data48)) {
            if (data48.id === void 0) {
              const err105 = { instancePath: instancePath + "/images/" + i3, schemaPath: "#/properties/images/items/required", keyword: "required", params: { missingProperty: "id" }, message: "must have required property 'id'" };
              if (vErrors === null) {
                vErrors = [err105];
              } else {
                vErrors.push(err105);
              }
              errors++;
            }
            if (data48.label === void 0) {
              const err106 = { instancePath: instancePath + "/images/" + i3, schemaPath: "#/properties/images/items/required", keyword: "required", params: { missingProperty: "label" }, message: "must have required property 'label'" };
              if (vErrors === null) {
                vErrors = [err106];
              } else {
                vErrors.push(err106);
              }
              errors++;
            }
            if (data48.file === void 0) {
              const err107 = { instancePath: instancePath + "/images/" + i3, schemaPath: "#/properties/images/items/required", keyword: "required", params: { missingProperty: "file" }, message: "must have required property 'file'" };
              if (vErrors === null) {
                vErrors = [err107];
              } else {
                vErrors.push(err107);
              }
              errors++;
            }
            if (data48.alt === void 0) {
              const err108 = { instancePath: instancePath + "/images/" + i3, schemaPath: "#/properties/images/items/required", keyword: "required", params: { missingProperty: "alt" }, message: "must have required property 'alt'" };
              if (vErrors === null) {
                vErrors = [err108];
              } else {
                vErrors.push(err108);
              }
              errors++;
            }
            for (const key10 in data48) {
              if (!(key10 === "id" || key10 === "label" || key10 === "file" || key10 === "alt")) {
                const err109 = { instancePath: instancePath + "/images/" + i3, schemaPath: "#/properties/images/items/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key10 }, message: "must NOT have additional properties" };
                if (vErrors === null) {
                  vErrors = [err109];
                } else {
                  vErrors.push(err109);
                }
                errors++;
              }
            }
            if (data48.id !== void 0) {
              let data49 = data48.id;
              if (typeof data49 === "string") {
                if (!pattern12.test(data49)) {
                  const err110 = { instancePath: instancePath + "/images/" + i3 + "/id", schemaPath: "#/properties/images/items/properties/id/pattern", keyword: "pattern", params: { pattern: "^[a-z][a-zA-Z0-9]*$" }, message: 'must match pattern "^[a-z][a-zA-Z0-9]*$"' };
                  if (vErrors === null) {
                    vErrors = [err110];
                  } else {
                    vErrors.push(err110);
                  }
                  errors++;
                }
              } else {
                const err111 = { instancePath: instancePath + "/images/" + i3 + "/id", schemaPath: "#/properties/images/items/properties/id/type", keyword: "type", params: { type: "string" }, message: "must be string" };
                if (vErrors === null) {
                  vErrors = [err111];
                } else {
                  vErrors.push(err111);
                }
                errors++;
              }
            }
            if (data48.label !== void 0) {
              if (typeof data48.label !== "string") {
                const err112 = { instancePath: instancePath + "/images/" + i3 + "/label", schemaPath: "#/properties/images/items/properties/label/type", keyword: "type", params: { type: "string" }, message: "must be string" };
                if (vErrors === null) {
                  vErrors = [err112];
                } else {
                  vErrors.push(err112);
                }
                errors++;
              }
            }
            if (data48.file !== void 0) {
              let data51 = data48.file;
              if (typeof data51 === "string") {
                if (!pattern9.test(data51)) {
                  const err113 = { instancePath: instancePath + "/images/" + i3 + "/file", schemaPath: "#/$defs/filePath/pattern", keyword: "pattern", params: { pattern: "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$" }, message: 'must match pattern "^assets/([0-9]{4}|shared)/[A-Za-z0-9._\\-/]+$"' };
                  if (vErrors === null) {
                    vErrors = [err113];
                  } else {
                    vErrors.push(err113);
                  }
                  errors++;
                }
              } else {
                const err114 = { instancePath: instancePath + "/images/" + i3 + "/file", schemaPath: "#/$defs/filePath/type", keyword: "type", params: { type: "string" }, message: "must be string" };
                if (vErrors === null) {
                  vErrors = [err114];
                } else {
                  vErrors.push(err114);
                }
                errors++;
              }
            }
            if (data48.alt !== void 0) {
              let data52 = data48.alt;
              if (typeof data52 === "string") {
                if (func3(data52) < 8) {
                  const err115 = { instancePath: instancePath + "/images/" + i3 + "/alt", schemaPath: "#/properties/images/items/properties/alt/minLength", keyword: "minLength", params: { limit: 8 }, message: "must NOT have fewer than 8 characters" };
                  if (vErrors === null) {
                    vErrors = [err115];
                  } else {
                    vErrors.push(err115);
                  }
                  errors++;
                }
              } else {
                const err116 = { instancePath: instancePath + "/images/" + i3 + "/alt", schemaPath: "#/properties/images/items/properties/alt/type", keyword: "type", params: { type: "string" }, message: "must be string" };
                if (vErrors === null) {
                  vErrors = [err116];
                } else {
                  vErrors.push(err116);
                }
                errors++;
              }
            }
          } else {
            const err117 = { instancePath: instancePath + "/images/" + i3, schemaPath: "#/properties/images/items/type", keyword: "type", params: { type: "object" }, message: "must be object" };
            if (vErrors === null) {
              vErrors = [err117];
            } else {
              vErrors.push(err117);
            }
            errors++;
          }
        }
      } else {
        const err118 = { instancePath: instancePath + "/images", schemaPath: "#/properties/images/type", keyword: "type", params: { type: "array" }, message: "must be array" };
        if (vErrors === null) {
          vErrors = [err118];
        } else {
          vErrors.push(err118);
        }
        errors++;
      }
    }
    if (data.formats !== void 0) {
      let data53 = data.formats;
      if (data53 && typeof data53 == "object" && !Array.isArray(data53)) {
        if (data53.portrait === void 0) {
          const err119 = { instancePath: instancePath + "/formats", schemaPath: "#/properties/formats/required", keyword: "required", params: { missingProperty: "portrait" }, message: "must have required property 'portrait'" };
          if (vErrors === null) {
            vErrors = [err119];
          } else {
            vErrors.push(err119);
          }
          errors++;
        }
        if (data53.square === void 0) {
          const err120 = { instancePath: instancePath + "/formats", schemaPath: "#/properties/formats/required", keyword: "required", params: { missingProperty: "square" }, message: "must have required property 'square'" };
          if (vErrors === null) {
            vErrors = [err120];
          } else {
            vErrors.push(err120);
          }
          errors++;
        }
        if (data53.story === void 0) {
          const err121 = { instancePath: instancePath + "/formats", schemaPath: "#/properties/formats/required", keyword: "required", params: { missingProperty: "story" }, message: "must have required property 'story'" };
          if (vErrors === null) {
            vErrors = [err121];
          } else {
            vErrors.push(err121);
          }
          errors++;
        }
        for (const key11 in data53) {
          const _errs122 = errors;
          if (typeof key11 === "string") {
            if (!pattern17.test(key11)) {
              const err122 = { instancePath: instancePath + "/formats", schemaPath: "#/properties/formats/propertyNames/pattern", keyword: "pattern", params: { pattern: "^(portrait|square|story|landscape|avatar)$" }, message: 'must match pattern "^(portrait|square|story|landscape|avatar)$"', propertyName: key11 };
              if (vErrors === null) {
                vErrors = [err122];
              } else {
                vErrors.push(err122);
              }
              errors++;
            }
          }
          var valid26 = _errs122 === errors;
          if (!valid26) {
            const err123 = { instancePath: instancePath + "/formats", schemaPath: "#/properties/formats/propertyNames", keyword: "propertyNames", params: { propertyName: key11 }, message: "property name must be valid" };
            if (vErrors === null) {
              vErrors = [err123];
            } else {
              vErrors.push(err123);
            }
            errors++;
          }
        }
        for (const key12 in data53) {
          if (!(key12 === "portrait" || key12 === "square" || key12 === "story" || key12 === "landscape" || key12 === "avatar")) {
            const err124 = { instancePath: instancePath + "/formats", schemaPath: "#/properties/formats/additionalProperties", keyword: "additionalProperties", params: { additionalProperty: key12 }, message: "must NOT have additional properties" };
            if (vErrors === null) {
              vErrors = [err124];
            } else {
              vErrors.push(err124);
            }
            errors++;
          }
        }
        if (data53.portrait !== void 0) {
          if (!validate29(data53.portrait, { instancePath: instancePath + "/formats/portrait", parentData: data53, parentDataProperty: "portrait", rootData, dynamicAnchors })) {
            vErrors = vErrors === null ? validate29.errors : vErrors.concat(validate29.errors);
            errors = vErrors.length;
          }
        }
        if (data53.square !== void 0) {
          if (!validate29(data53.square, { instancePath: instancePath + "/formats/square", parentData: data53, parentDataProperty: "square", rootData, dynamicAnchors })) {
            vErrors = vErrors === null ? validate29.errors : vErrors.concat(validate29.errors);
            errors = vErrors.length;
          }
        }
        if (data53.story !== void 0) {
          if (!validate29(data53.story, { instancePath: instancePath + "/formats/story", parentData: data53, parentDataProperty: "story", rootData, dynamicAnchors })) {
            vErrors = vErrors === null ? validate29.errors : vErrors.concat(validate29.errors);
            errors = vErrors.length;
          }
        }
        if (data53.landscape !== void 0) {
          if (!validate29(data53.landscape, { instancePath: instancePath + "/formats/landscape", parentData: data53, parentDataProperty: "landscape", rootData, dynamicAnchors })) {
            vErrors = vErrors === null ? validate29.errors : vErrors.concat(validate29.errors);
            errors = vErrors.length;
          }
        }
        if (data53.avatar !== void 0) {
          if (!validate36(data53.avatar, { instancePath: instancePath + "/formats/avatar", parentData: data53, parentDataProperty: "avatar", rootData, dynamicAnchors })) {
            vErrors = vErrors === null ? validate36.errors : vErrors.concat(validate36.errors);
            errors = vErrors.length;
          }
        }
      } else {
        const err125 = { instancePath: instancePath + "/formats", schemaPath: "#/properties/formats/type", keyword: "type", params: { type: "object" }, message: "must be object" };
        if (vErrors === null) {
          vErrors = [err125];
        } else {
          vErrors.push(err125);
        }
        errors++;
      }
    }
  } else {
    const err126 = { instancePath, schemaPath: "#/type", keyword: "type", params: { type: "object" }, message: "must be object" };
    if (vErrors === null) {
      vErrors = [err126];
    } else {
      vErrors.push(err126);
    }
    errors++;
  }
  validate20.errors = vErrors;
  return errors === 0;
}
validate20.evaluated = { "props": true, "dynamicProps": false, "dynamicItems": false };
export {
  in_default as default,
  validate
};
