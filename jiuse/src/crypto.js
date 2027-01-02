function jSafeAdd(x, y) {
    var lsw = (x & 0xFFFF) + (y & 0xFFFF);
    var msw = (x >> 16) + (y >> 16) + (lsw >> 16);
    return (msw << 16) | (lsw & 0xFFFF);
}
function jRotateLeft(num, cnt) {
    return (num << cnt) | (num >>> (32 - cnt));
}
function jCmn(q, a, b, x, s, t) {
    return jSafeAdd(jRotateLeft(jSafeAdd(jSafeAdd(a, q), jSafeAdd(x, t)), s), b);
}
function jFF(a, b, c, d, x, s, t) { return jCmn((b & c) | (~b & d), a, b, x, s, t); }
function jGG(a, b, c, d, x, s, t) { return jCmn((b & d) | (c & ~d), a, b, x, s, t); }
function jHH(a, b, c, d, x, s, t) { return jCmn(b ^ c ^ d, a, b, x, s, t); }
function jII(a, b, c, d, x, s, t) { return jCmn(c ^ (b | ~d), a, b, x, s, t); }

function jBinlMD5(x, len) {
    x[len >> 5] |= 0x80 << (len % 32);
    x[(((len + 64) >>> 9) << 4) + 14] = len;
    var a = 1732584193, b = -271733879, c = -1732584194, d = 271733878;
    for (var i = 0; i < x.length; i += 16) {
        var olda = a, oldb = b, oldc = c, oldd = d;
        a = jFF(a, b, c, d, x[i], 7, -680876936); d = jFF(d, a, b, c, x[i + 1], 12, -389564586); c = jFF(c, d, a, b, x[i + 2], 17, 606105819); b = jFF(b, c, d, a, x[i + 3], 22, -1044525330);
        a = jFF(a, b, c, d, x[i + 4], 7, -176418897); d = jFF(d, a, b, c, x[i + 5], 12, 1200080426); c = jFF(c, d, a, b, x[i + 6], 17, -1473231341); b = jFF(b, c, d, a, x[i + 7], 22, -45705983);
        a = jFF(a, b, c, d, x[i + 8], 7, 1770035416); d = jFF(d, a, b, c, x[i + 9], 12, -1958414417); c = jFF(c, d, a, b, x[i + 10], 17, -42063); b = jFF(b, c, d, a, x[i + 11], 22, -1990404162);
        a = jFF(a, b, c, d, x[i + 12], 7, 1804603682); d = jFF(d, a, b, c, x[i + 13], 12, -40341101); c = jFF(c, d, a, b, x[i + 14], 17, -1502002290); b = jFF(b, c, d, a, x[i + 15], 22, 1236535329);
        a = jGG(a, b, c, d, x[i + 1], 5, -165796510); d = jGG(d, a, b, c, x[i + 6], 9, -1069501632); c = jGG(c, d, a, b, x[i + 11], 14, 643717713); b = jGG(b, c, d, a, x[i], 20, -373897302);
        a = jGG(a, b, c, d, x[i + 5], 5, -701558691); d = jGG(d, a, b, c, x[i + 10], 9, 38016083); c = jGG(c, d, a, b, x[i + 15], 14, -660478335); b = jGG(b, c, d, a, x[i + 4], 20, -405537848);
        a = jGG(a, b, c, d, x[i + 9], 5, 568446438); d = jGG(d, a, b, c, x[i + 14], 9, -1019803690); c = jGG(c, d, a, b, x[i + 3], 14, -187363961); b = jGG(b, c, d, a, x[i + 8], 20, 1163531501);
        a = jGG(a, b, c, d, x[i + 13], 5, -1444681467); d = jGG(d, a, b, c, x[i + 2], 9, -51403784); c = jGG(c, d, a, b, x[i + 7], 14, 1735328473); b = jGG(b, c, d, a, x[i + 12], 20, -1926607734);
        a = jHH(a, b, c, d, x[i + 5], 4, -378558); d = jHH(d, a, b, c, x[i + 8], 11, -2022574463); c = jHH(c, d, a, b, x[i + 11], 16, 1839030562); b = jHH(b, c, d, a, x[i + 14], 23, -35309556);
        a = jHH(a, b, c, d, x[i + 1], 4, -1530992060); d = jHH(d, a, b, c, x[i + 4], 11, 1272893353); c = jHH(c, d, a, b, x[i + 7], 16, -155497632); b = jHH(b, c, d, a, x[i + 10], 23, -1094730640);
        a = jHH(a, b, c, d, x[i + 13], 4, 681279174); d = jHH(d, a, b, c, x[i], 11, -358537222); c = jHH(c, d, a, b, x[i + 3], 16, -722521979); b = jHH(b, c, d, a, x[i + 6], 23, 76029189);
        a = jHH(a, b, c, d, x[i + 9], 4, -640364487); d = jHH(d, a, b, c, x[i + 12], 11, -421815835); c = jHH(c, d, a, b, x[i + 15], 16, 530742520); b = jHH(b, c, d, a, x[i + 2], 23, -995338651);
        a = jII(a, b, c, d, x[i], 6, -198630844); d = jII(d, a, b, c, x[i + 7], 10, 1126891415); c = jII(c, d, a, b, x[i + 14], 15, -1416354905); b = jII(b, c, d, a, x[i + 5], 21, -57434055);
        a = jII(a, b, c, d, x[i + 12], 6, 1700485571); d = jII(d, a, b, c, x[i + 3], 10, -1894986606); c = jII(c, d, a, b, x[i + 10], 15, -1051523); b = jII(b, c, d, a, x[i + 1], 21, -2054922799);
        a = jII(a, b, c, d, x[i + 8], 6, 1873313359); d = jII(d, a, b, c, x[i + 15], 10, -30611744); c = jII(c, d, a, b, x[i + 6], 15, -1560198380); b = jII(b, c, d, a, x[i + 13], 21, 1309151649);
        a = jII(a, b, c, d, x[i + 4], 6, -145523070); d = jII(d, a, b, c, x[i + 11], 10, -1120210379); c = jII(c, d, a, b, x[i + 2], 15, 718787259); b = jII(b, c, d, a, x[i + 9], 21, -343485551);
        a = jSafeAdd(a, olda); b = jSafeAdd(b, oldb); c = jSafeAdd(c, oldc); d = jSafeAdd(d, oldd);
    }
    return [a, b, c, d];
}

function jmd5(text) {
    var input = unescape(encodeURIComponent(String(text)));
    var words = [];
    for (var i = 0; i < input.length; i++) words[i >> 2] = (words[i >> 2] || 0) | ((input.charCodeAt(i) & 0xFF) << ((i % 4) * 8));
    var bin = jBinlMD5(words, input.length * 8);
    var hex = "0123456789abcdef", out = "";
    for (var j = 0; j < bin.length; j++) {
        for (var k = 0; k < 4; k++) {
            var value = (bin[j] >> (k * 8)) & 0xFF;
            out += hex.charAt((value >>> 4) & 0x0F) + hex.charAt(value & 0x0F);
        }
    }
    return out;
}

function jBase64Bytes(input) {
    var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    var end = input.length;
    while (end > 0 && input.charAt(end - 1) === "=") end--;
    var bytes = [], buffer = 0, bits = 0;
    for (var i = 0; i < end; i++) {
        var value = alphabet.indexOf(input.charAt(i));
        if (value < 0) continue;
        buffer = ((buffer << 6) | value) & 0xFFFFFF;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            bytes.push((buffer >> bits) & 0xFF);
        }
    }
    return bytes;
}

function jUtf8(bytes) {
    var out = "";
    for (var i = 0; i < bytes.length; i++) {
        var b = bytes[i], cp;
        if (b < 0x80) cp = b;
        else if ((b & 0xE0) === 0xC0) {
            cp = ((b & 0x1F) << 6) | (bytes[++i] & 0x3F);
        } else if ((b & 0xF0) === 0xE0) {
            cp = ((b & 0x0F) << 12) | ((bytes[++i] & 0x3F) << 6) | (bytes[++i] & 0x3F);
        } else {
            cp = ((b & 0x07) << 18) | ((bytes[++i] & 0x3F) << 12) | ((bytes[++i] & 0x3F) << 6) | (bytes[++i] & 0x3F);
            cp -= 0x10000;
            out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 0x3FF));
            continue;
        }
        out += String.fromCharCode(cp);
    }
    return out;
}

function decryptApi(raw) {
    var text = String(raw || "").replace(/^\s+|\s+$/g, "");
    if (text.charAt(0) === '"') {
        try { text = JSON.parse(text); } catch (error) { text = text.substring(1, text.length - 1); }
    }
    if (text.length < 30) return "";
    var seed = "dbb3343762c309b298b6ce83815fca1f";
    var m = jmd5(seed.substring(0, 16));
    var v = jmd5(seed.substring(16, 32));
    var key = m + jmd5(m + text.substring(0, 4));
    var cipher = jBase64Bytes(text.substring(4));
    var box = [];
    for (var i = 0; i < 256; i++) box[i] = i;
    var j = 0, tmp;
    for (var k = 0; k < 256; k++) {
        j = (j + box[k] + key.charCodeAt(k % key.length)) % 256;
        tmp = box[k]; box[k] = box[j]; box[j] = tmp;
    }
    var a = 0, bytes = [];
    j = 0;
    for (var n = 0; n < cipher.length; n++) {
        a = (a + 1) % 256;
        j = (j + box[a]) % 256;
        tmp = box[a]; box[a] = box[j]; box[j] = tmp;
        bytes.push(cipher[n] ^ box[(box[a] + box[j]) % 256]);
    }
    var plain = jUtf8(bytes);
    if (plain.length < 27 || plain.substring(0, 10) !== "0000000000") return "";
    if (plain.substring(10, 26) !== jmd5(plain.substring(26) + v).substring(0, 16)) return "";
    return plain.substring(26);
}
