(function () {
  'use strict';

  const normalize = text => typeof text === 'string' ? text.normalize('NFKC').toLowerCase() : '';
  const atop = /(?<![a-z0-9])a[\p{Pd}ー ]?top(?![a-z0-9])/u;
  const dispatchAlias = /a[\s\-‐_－]*top|aトップ|エー[・]?トップ/u;
  const email = /[\p{L}\p{N}\p{M}.!#$%&'*+/=?^_`{|}~+-]+(?:@|%40)(?:[\p{L}\p{N}\p{M}-]+\.)+[\p{L}]{2,}/u;
  const phone = /(?<!\d)(?:\+[ \t]*[1-9](?:[ \t().\p{Pd}ー−]*\d){7,14}|\(?0(?:[ \t().\p{Pd}ー−]*\d){9,10})(?!\d)/u;
  const forbiddenLine = /[\u0000-\u001f\u007f\u2028\u2029｜|]|<!--|-->|\[\s*\]/u;

  function isAtop(normalized, dictionary) {
    return atop.test(normalized) || (Array.isArray(dictionary?.atop) && dictionary.atop.some(word =>
      typeof word === 'string' && word && normalized.includes(normalize(word))));
  }

  function isAtopText(text, dictionary) {
    return isAtop(normalize(text), dictionary);
  }

  function isPrivate(...fields) {
    return isPrivateWith(undefined, ...fields);
  }

  function isPrivateWith(dictionary, ...fields) {
    return fields.some(value => {
      const normalized = normalize(value);
      return isAtop(normalized, dictionary) || dispatchAlias.test(normalized) || email.test(normalized) || phone.test(normalized);
    });
  }

  const isOneLine = value => typeof value === 'string' && value.length <= 160 && Boolean(value.trim()) && !forbiddenLine.test(value);
  const isProjectId = value => typeof value === 'string' && /^p-[a-f0-9]{12}$/.test(value);
  const isProjectLabel = value => isOneLine(value) && value === value.trim() &&
    !/[\\/:?#]/.test(value.normalize('NFKC')) && !isPrivate(value);
  const policy = { isAtopText, isPrivate, isPrivateWith, isOneLine, isProjectId, isProjectLabel };
  if (typeof module === 'object' && module.exports) module.exports = policy;
  else globalThis.shirubeCommandPolicy = policy;
})();
