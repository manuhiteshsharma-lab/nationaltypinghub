/**
 * National Typing Hub - 100% PC-Accurate Unicode Hindi IME Engine
 * File: assets/js/nth-hindi-ime.js
 * Supports:
 *   1. 'remington' — Mangal Remington (GAIL) / Windows Indic Input 3 (MP CPCT, SSC, High Courts)
 *   2. 'inscript'  — Mangal Inscript / Windows Hindi Traditional (BIS IS 13194)
 *
 * Features:
 *   - Exact half-letter & full-letter completion ('k' completes ख्->ख, थ्->थ, भ्->भ, श्->श, ष्->ष, ण्->ण, ध्->ध, घ्->घ, क्ष्->क्ष)
 *   - State-machine visual 'ि' (chhoti ee matra) look-ahead buffer (works mid-word like कवि & with conjuncts like व्यक्ति, स्थिति, दृष्टि, शिक्षा, प्रिन्ट)
 *   - Smart Reph 'र्' (Shift+Z) syllable repositioning (कर्म, कार्य, कीर्ति, पर्यावरण, अर्थ) + इ+Z = ई
 *   - Full vowel & matra compositions (अ+ा=आ, आ+े=ओ, आ+ै=औ, आ+ॅ=ऑ, ए+े=ऐ, उ+Q=ऊ, ा+े=ो, ा+ै=ौ, ा+ॅ=ॉ, ॅ+ं=ँ)
 *   - Nukta ordering before 'ि' (चिड़िया) and Rakar '्र' ordering before 'ि' (क्रि, प्रि)
 */
(function (global) {
    var INSCRIPT_MAP = {
        '`': '\u094A', '~': '\u0912',
        '1': '1', '!': '\u090D', '2': '2', '@': '\u0945', '3': '3', '#': '\u094D\u0930',
        '4': '4', '$': '\u0930\u094D', '5': '5', '%': '\u091C\u094D\u091E', '6': '6', '^': '\u0924\u094D\u0930',
        '7': '7', '&': '\u0915\u094D\u0937', '8': '8', '*': '\u0936\u094D\u0930', '9': '9', '(': '(',
        '0': '0', ')': ')', '-': '-', '_': '\u0903', '=': '\u0943', '+': '\u090B',
        'q': '\u094C', 'Q': '\u0914', 'w': '\u0948', 'W': '\u0910', 'e': '\u093E', 'E': '\u0906',
        'r': '\u0940', 'R': '\u0908', 't': '\u0942', 'T': '\u090A', 'y': '\u092C', 'Y': '\u092D',
        'u': '\u0939', 'U': '\u0919', 'i': '\u0917', 'I': '\u0918', 'o': '\u0926', 'O': '\u0927',
        'p': '\u091C', 'P': '\u091D', '[': '\u0921', '{': '\u0922', ']': '\u093C', '}': '\u091E',
        '\\': '\u0949', '|': '\u0911',
        'a': '\u094B', 'A': '\u0913', 's': '\u0947', 'S': '\u090F', 'd': '\u094D', 'D': '\u0905',
        'f': '\u093F', 'F': '\u0907', 'g': '\u0941', 'G': '\u0909', 'h': '\u092A', 'H': '\u092B',
        'j': '\u0930', 'J': '\u0931', 'k': '\u0915', 'K': '\u0916', 'l': '\u0924', 'L': '\u0925',
        ';': '\u091A', ':': '\u091B', "'": '\u091F', '"': '\u0920',
        'z': '\u0946', 'Z': '\u090E', 'x': '\u0902', 'X': '\u0901', 'c': '\u092E', 'C': '\u0923',
        'v': '\u0928', 'V': '\u0929', 'b': '\u0935', 'B': '\u0934', 'n': '\u0932', 'N': '\u0933',
        'm': '\u0938', 'M': '\u0936', ',': ',', '<': '\u0937', '.': '.', '>': '\u0964',
        '/': '\u092F', '?': '\u095F'
    };

    var REMINGTON_MAP = {
        '`': '\u093C', '~': '\u0926\u094D\u092F',
        '1': '1', '!': '!', '2': '2', '@': '/', '3': '3', '#': ':', '4': '4', '$': '?', '5': '5', '%': '-',
        '6': '6', '^': '\u2018', '7': '7', '&': '\u2019', '8': '8', '*': '\u0926\u094D\u0927',
        '9': '9', '(': '\u0924\u094D\u0930', '0': '0', ')': '\u090B',
        '-': ';', '_': '.', '=': '\u0943', '+': '\u094D',
        'q': '\u0941', 'Q': '\u092B', 'w': '\u0942', 'W': '\u0945',
        'e': '\u092E', 'E': '\u092E\u094D', 'r': '\u0924', 'R': '\u0924\u094D',
        't': '\u091C', 'T': '\u091C\u094D', 'y': '\u0932', 'Y': '\u0932\u094D',
        'u': '\u0928', 'U': '\u0928\u094D', 'i': '\u092A', 'I': '\u092A\u094D',
        'o': '\u0935', 'O': '\u0935\u094D', 'p': '\u091A', 'P': '\u091A\u094D',
        '[': '\u0916\u094D', '{': '\u0915\u094D\u0937\u094D', ']': ',', '}': '\u0926\u094D\u0935',
        '\\': '(', '|': ')',
        'a': '\u0902', 'A': '\u0964', 's': '\u0947', 'S': '\u0948',
        'd': '\u0915', 'D': '\u0915\u094D', 'f': '\u093F', 'F': '\u0925\u094D',
        'g': '\u0939', 'G': '\u0933', 'h': '\u0940', 'H': '\u092D\u094D',
        'j': '\u0930', 'J': '\u0936\u094D\u0930', 'k': '\u093E', 'K': '\u091C\u094D\u091E',
        'l': '\u0938', 'L': '\u0938\u094D', ';': '\u092F', ':': '\u0930\u0942',
        "'": '\u0936\u094D', '"': '\u0937\u094D',
        'z': '\u094D\u0930', 'Z': '\u0930\u094D',
        'x': '\u0917', 'X': '\u0917\u094D', 'c': '\u092C', 'C': '\u092C\u094D',
        'v': '\u0905', 'V': '\u091F', 'b': '\u0907', 'B': '\u0920',
        'n': '\u0926', 'N': '\u091B', 'm': '\u0909', 'M': '\u0921',
        ',': '\u090F', '<': '\u0922', '.': '\u0923\u094D', '>': '\u091D',
        '/': '\u0927\u094D', '?': '\u0918\u094D'
    };

    var ENDS_WITH_CONSONANT = /[\u0915-\u0939\u0958-\u095F]\u093C?$/;
    var REPH_SYLLABLE_RE = /((?:[\u0915-\u0939\u0958-\u095F]\u093C?\u094D)*[\u0915-\u0939\u0958-\u095F]\u093C?[\u093E-\u094C\u0901-\u0903]*)$/;

    function applyRemingtonKey(before, key, imeState) {
        if (!Object.prototype.hasOwnProperty.call(REMINGTON_MAP, key)) {
            imeState.pendingIPos = -1;
            return before + key;
        }
        var ch = REMINGTON_MAP[key];

        // 1. Visual 'ि' (f key) look-ahead marker
        if (key === 'f') {
            imeState.pendingIPos = before.length;
            return before + '\u093F';
        }

        // 2. Reph 'र्' (Shift+Z) or इ + Z = ई
        if (key === 'Z') {
            imeState.pendingIPos = -1;
            if (before.endsWith('\u0907')) {
                return before.slice(0, -1) + '\u0908';
            }
            var m = REPH_SYLLABLE_RE.exec(before);
            if (m) {
                return before.slice(0, m.index) + '\u0930\u094D' + m[1];
            }
            return before + '\u0930\u094D';
        }

        // 3. उ + Q = ऊ
        if (key === 'Q' && before.endsWith('\u0909')) {
            imeState.pendingIPos = -1;
            return before.slice(0, -1) + '\u090A';
        }

        var next = before;

        // 4. 'k' (ा) completes any half-consonant or अ -> आ
        if (key === 'k') {
            if (next.endsWith('\u094D')) {
                next = next.slice(0, -1);
            } else if (next.endsWith('\u0905')) {
                next = next.slice(0, -1) + '\u0906';
            } else {
                next += '\u093E';
            }
        }
        // 5. Vowel & Matra combinations (s, S, W, a)
        else if (key === 's') {
            if (next.endsWith('\u0906')) next = next.slice(0, -1) + '\u0913';      // आ + े = ओ
            else if (next.endsWith('\u090F')) next = next.slice(0, -1) + '\u0910'; // ए + े = ऐ
            else if (next.endsWith('\u093E')) next = next.slice(0, -1) + '\u094B'; // ा + े = ो
            else next += '\u0947';
        } else if (key === 'S') {
            if (next.endsWith('\u0906')) next = next.slice(0, -1) + '\u0914';      // आ + ै = औ
            else if (next.endsWith('\u093E')) next = next.slice(0, -1) + '\u094C'; // ा + ै = ौ
            else next += '\u0948';
        } else if (key === 'W') {
            if (next.endsWith('\u0906')) next = next.slice(0, -1) + '\u0911';      // आ + ॅ = ऑ
            else if (next.endsWith('\u093E')) next = next.slice(0, -1) + '\u0949'; // ा + ॅ = ॉ
            else next += '\u0945';
        } else if (key === 'a') {
            if (next.endsWith('\u0945')) next = next.slice(0, -1) + '\u0901';      // ॅ + ं = ँ
            else next += '\u0902';
        }
        // 6. Rakar '्र' (z) placed before 'ि' if user typed f + consonant + z (e.g. क्रि, प्रि)
        else if (key === 'z') {
            if (next.endsWith('\u093F')) {
                next = next.slice(0, -1) + '\u094D\u0930\u093F';
            } else {
                next += '\u094D\u0930';
            }
        }
        // 7. Nukta (backtick) placed before 'ि' if user typed f + ड + ` (e.g. चिड़िया)
        else if (key === '`') {
            if (next.endsWith('\u093F')) {
                next = next.slice(0, -1) + '\u093C\u093F';
            } else {
                next += '\u093C';
            }
        } else {
            next += ch;
        }

        // 8. Resolve pending visual 'ि' once a full consonant completes the conjunct cluster
        var p = imeState.pendingIPos;
        if (p >= 0 && p < next.length && next.charAt(p) === '\u093F') {
            var afterI = next.slice(p + 1);
            if (afterI.length > 0 && !afterI.endsWith('\u094D')) {
                if (ENDS_WITH_CONSONANT.test(afterI)) {
                    next = next.slice(0, p) + afterI + '\u093F';
                }
                imeState.pendingIPos = -1;
            }
        } else if (p >= 0) {
            imeState.pendingIPos = -1;
        }

        return next;
    }

    function applyInscriptKey(before, key) {
        if (!Object.prototype.hasOwnProperty.call(INSCRIPT_MAP, key)) {
            return before + key;
        }
        return before + INSCRIPT_MAP[key];
    }

    function attach(element, options) {
        if (!element || element.dataset.nthImeBound === "true") return;
        element.dataset.nthImeBound = "true";

        var imeState = { pendingIPos: -1 };
        var opts = options || {};

        function isEnabled() {
            return typeof opts.getEnabled === "function" ? !!opts.getEnabled() : true;
        }
        function getLayout() {
            return typeof opts.getLayout === "function" ? opts.getLayout() : "remington";
        }
        function resetState() {
            imeState.pendingIPos = -1;
        }

        // Primary handler for PC & OTG Physical Keyboards (100% accurate, zero flicker)
        element.addEventListener("keydown", function (e) {
            if (!isEnabled()) {
                resetState();
                return;
            }
            if (e.ctrlKey || e.metaKey || e.altKey) return;

            var k = e.key;
            if (!k || k === "Unidentified" || k === "Process") return;

            if (k === "Backspace" || k === "Delete" || k === "Enter" || k === " " || k.indexOf("Arrow") === 0 || k === "Home" || k === "End") {
                resetState();
                return;
            }

            if (k.length !== 1) return;

            var layout = getLayout();
            var map = layout === "inscript" ? INSCRIPT_MAP : REMINGTON_MAP;
            if (!Object.prototype.hasOwnProperty.call(map, k)) {
                resetState();
                return;
            }

            e.preventDefault();
            var start = element.selectionStart;
            var end = element.selectionEnd;
            var val = element.value;
            var before = val.slice(0, start);
            var after = val.slice(end);

            if (start !== end) resetState();

            var newBefore = layout === "inscript"
                ? applyInscriptKey(before, k)
                : applyRemingtonKey(before, k, imeState);

            element.value = newBefore + after;
            element.selectionStart = element.selectionEnd = newBefore.length;

            // Notify host simulator so live stats, highlighting & auto-scroll update cleanly
            element.dispatchEvent(new Event("input", { bubbles: true }));
        });

        // Fallback handler for Mobile Soft Keyboards (where keydown sends 'Unidentified')
        element.addEventListener("input", function (e) {
            if (!isEnabled() || !e || !e.isTrusted) return;
            if (e.inputType === "deleteContentBackward" || e.inputType === "deleteContentForward") {
                resetState();
                return;
            }
            if (!e.data || e.data.length !== 1) {
                resetState();
                return;
            }
            var ch = e.data;
            // Only intercept raw ASCII Latin/punctuation keys from mobile soft keyboard
            if (ch.charCodeAt(0) < 33 || ch.charCodeAt(0) > 126) {
                resetState();
                return;
            }

            var layout = getLayout();
            var map = layout === "inscript" ? INSCRIPT_MAP : REMINGTON_MAP;
            if (!Object.prototype.hasOwnProperty.call(map, ch)) {
                resetState();
                return;
            }

            var pos = element.selectionStart;
            var val = element.value;
            var before = val.slice(0, pos - 1);
            var after = val.slice(pos);

            var newBefore = layout === "inscript"
                ? applyInscriptKey(before, ch)
                : applyRemingtonKey(before, ch, imeState);

            element.value = newBefore + after;
            element.selectionStart = element.selectionEnd = newBefore.length;
        });

        element.addEventListener("mousedown", resetState);
        element.addEventListener("blur", resetState);

        return { reset: resetState };
    }

    global.NTHHindiIME = {
        attach: attach,
        INSCRIPT_MAP: INSCRIPT_MAP,
        REMINGTON_MAP: REMINGTON_MAP
    };
})(window);
