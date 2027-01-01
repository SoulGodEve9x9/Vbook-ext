var BAIDU_TRANSLATE_URL = "https://fanyi.baidu.com/ait/text/translate";
var BAIDU_HOME_URL = "https://fanyi.baidu.com/";
var BAIDU_TOKEN_KEY = "baidu_acs_token";
var BAIDU_TOKEN_AT_KEY = "baidu_acs_token_at";
var BAIDU_USER_AGENT_KEY = "baidu_user_agent";
// Fallback only: the real WebView user agent is captured while fetching a
// token and cached under BAIDU_USER_AGENT_KEY. This hard-coded string ages
// and may eventually be fingerprinted, so it is never preferred.
var BAIDU_USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
// Baidu is only a fallback for table of contents / detail / discovery, so
// the whole attempt (detect + token + retries) shares one deadline instead
// of stacking a 60s fetch on top of several WebView waits per retry.
var BAIDU_DEADLINE_MS = 25000;
var BAIDU_TOKEN_TTL_MS = 6 * 60 * 60 * 1000;
var BAIDU_MAX_ATTEMPTS = 3;

// Baidu Fanyi language codes. Keep in sync with language.js: every id
// declared there must appear here, and unknown ids are rejected before any
// network call instead of being sent unchanged.
var BAIDU_LANGUAGE_MAP = {
    "zh": "zh", "zh-CN": "zh", "zh-TW": "cht", "en": "en", "vi": "vie", "vi-convert": "vie",
    "ja": "jp", "ko": "kor", "fr": "fra", "es": "spa", "th": "th", "ar": "ara", "ru": "ru",
    "pt": "pt", "de": "de", "it": "it", "el": "el", "nl": "nl", "pl": "pl", "bg": "bul",
    "et": "est", "da": "dan", "fi": "fin", "cs": "cs", "ro": "rom", "sl": "slo", "sv": "swe",
    "hu": "hu", "hi": "hi", "bn": "ben", "pa": "pan", "jv": "jav", "te": "tel", "tr": "tr",
    "fa": "per", "ms": "may", "sw": "swa", "fil": "fil", "tl": "fil", "id": "id", "af": "afr",
    "sq": "alb", "hy": "arm", "az": "aze", "eu": "baq", "be": "bel", "bs": "bos", "hr": "hrv",
    "gl": "glg", "ka": "geo", "gu": "guj", "he": "heb", "is": "ice", "ga": "gle", "kn": "kan",
    "kk": "kaz", "lv": "lav", "lt": "lit", "mk": "mac", "ml": "mal", "mr": "mar", "mn": "mon",
    "ne": "nep", "no": "nor", "sr": "srp", "sk": "sk", "ta": "tam", "uk": "ukr", "ur": "urd",
    "uz": "uzb", "cy": "wel"
};

function baiduRemainingMs(deadline) {
    return deadline - Date.now();
}

function baiduTranslateText(text, from, to) {
    var deadline = Date.now() + BAIDU_DEADLINE_MS;
    var targetLanguage = baiduLanguageCode(to);
    if (!targetLanguage) return { text: "", error: "Baidu không hỗ trợ ngôn ngữ đích: " + to };

    var sourceLanguage = "";
    if (from && from !== "auto") sourceLanguage = baiduLanguageCode(from);
    if (!sourceLanguage) {
        // Unknown or auto source: detect, then validate the detected code
        // against the same table before sending it back to Baidu.
        var detected = baiduDetectLanguage(text, deadline);
        sourceLanguage = baiduKnownBaiduCode(detected) ? detected : "auto";
    }
    return baiduRequestTranslation(text, sourceLanguage, targetLanguage, 0, deadline, false);
}

// Returns "" for ids Baidu does not support (previously sent unchanged,
// which only failed after a network round trip).
function baiduLanguageCode(language) {
    var value = String(language || "");
    return BAIDU_LANGUAGE_MAP[value] || "";
}

function baiduKnownBaiduCode(code) {
    if (!code) return false;
    if (code === "auto") return true;
    for (var key in BAIDU_LANGUAGE_MAP) {
        if (BAIDU_LANGUAGE_MAP.hasOwnProperty(key) && BAIDU_LANGUAGE_MAP[key] === code) return true;
    }
    return false;
}

function baiduClearToken() {
    privateRemove(BAIDU_TOKEN_KEY);
    privateRemove(BAIDU_TOKEN_AT_KEY);
}

function baiduUserAgent() {
    try {
        var cached = privateGet(BAIDU_USER_AGENT_KEY);
        if (cached) return String(cached);
    } catch (e) {}
    return BAIDU_USER_AGENT;
}

// Classify a failure: "token" (refresh token once), "retry" (5xx / 429 /
// network), or "" (permanent, e.g. other 4xx: retrying cannot help).
function baiduFailureKind(status, message) {
    var text = String(message || "").toLowerCase();
    if (status === 401 || status === 403) return "token";
    if (/acs|token|captcha|verify|verification|auth/.test(text)) return "token";
    if (status === 429 || status >= 500) return "retry";
    if (/rate|limit|too many|busy|timeout|timed out|network|socket/.test(text)) return "retry";
    if (status >= 400 && status < 500) return "";
    return status ? "" : "retry";
}

function baiduRequestTranslation(text, from, to, attempt, deadline, forceToken) {
    if (attempt >= BAIDU_MAX_ATTEMPTS) {
        return { text: "", error: "Baidu không thể dịch sau " + BAIDU_MAX_ATTEMPTS + " lần thử" };
    }
    if (baiduRemainingMs(deadline) < 2000) {
        return { text: "", error: "Baidu quá thời gian chờ (" + Math.round(BAIDU_DEADLINE_MS / 1000) + " giây)" };
    }

    var token = baiduGetAcsToken(!!forceToken, deadline);
    if (!token) return { text: "", error: "Không lấy được Baidu Acs-Token" };
    if (baiduRemainingMs(deadline) < 1500) {
        return { text: "", error: "Baidu quá thời gian chờ (" + Math.round(BAIDU_DEADLINE_MS / 1000) + " giây)" };
    }

    var response;
    try {
        response = fetch(BAIDU_TRANSLATE_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "text/event-stream",
                "Acs-Token": token,
                // NOTE: localCookie.getCookie() scope cannot be narrowed from
                // here; if the app ever exposes per-domain cookies, restrict
                // this to fanyi.baidu.com cookies only.
                "Cookie": String(localCookie.getCookie() || ""),
                "Referer": BAIDU_HOME_URL,
                "Origin": "https://fanyi.baidu.com",
                "User-Agent": baiduUserAgent()
            },
            body: JSON.stringify({
                needNewlineCombine: false,
                disableCache: false,
                isAi: false,
                sseStartTime: Date.now() - 1,
                query: text,
                from: from,
                to: to,
                corpusIds: [],
                needPhonetic: false,
                domain: "common"
            }),
            timeout: Math.min(20000, Math.max(1000, baiduRemainingMs(deadline)))
        });
    } catch (e) {
        // Network-level failure: retryable while the deadline allows.
        return baiduRetry(text, from, to, attempt, deadline, "retry", "Baidu lỗi mạng: " + String(e));
    }

    var status = Number(response.status || (response.ok ? 200 : 0));
    if (!response.ok) {
        var kind = baiduFailureKind(status, "");
        return baiduRetry(text, from, to, attempt, deadline, kind,
            "Baidu trả lỗi HTTP " + (status || "?"));
    }

    var body;
    try {
        body = response.text();
    } catch (e2) {
        return baiduRetry(text, from, to, attempt, deadline, "retry", "Baidu lỗi đọc phản hồi: " + String(e2));
    }
    var parsed = baiduParseSse(body);
    if (parsed.error) {
        // An error event mid-stream means the partial text is incomplete;
        // never return it as a finished translation.
        var errKind = baiduFailureKind(0, parsed.error);
        return baiduRetry(text, from, to, attempt, deadline, errKind, parsed.error);
    }
    if (parsed.text) return { text: parsed.text, error: "" };
    return { text: "", error: "Baidu không trả về bản dịch" };
}

function baiduRetry(text, from, to, attempt, deadline, kind, error) {
    if (!kind || attempt + 1 >= BAIDU_MAX_ATTEMPTS || baiduRemainingMs(deadline) < 3000) {
        return { text: "", error: error };
    }
    if (kind === "token") baiduClearToken();
    sleep(Math.min(500 * (attempt + 1), Math.max(0, baiduRemainingMs(deadline) - 2500)));
    return baiduRequestTranslation(text, from, to, attempt + 1, deadline, kind === "token");
}

// Parse the SSE stream. Paragraph structure is preserved: empty dst items
// stay blank lines, dst-internal newlines are kept, and only the blank
// lines framing the whole result are stripped.
function baiduParseSse(body) {
    var lines = String(body || "").split("\n");
    var parts = [];
    var error = "";
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (line.indexOf("data") !== 0) continue;
        var braceAt = line.indexOf("{");
        if (braceAt < 0) continue;

        var eventData;
        try {
            eventData = JSON.parse(line.substring(braceAt));
        } catch (e) {
            continue;
        }

        var data = eventData.data;
        var errno = eventData.errno || (data && data.errno);
        var errmsg = eventData.errmsg || eventData.message || (data && (data.errmsg || data.message)) || "";
        if (errno && String(errno) !== "0") {
            error = "Baidu lỗi " + errno + (errmsg ? ": " + errmsg : "");
            continue;
        }
        if (!data) continue;
        if (data.event === "Error" || data.event === "error") {
            error = "Baidu lỗi" + (errmsg ? ": " + errmsg : " giữa chừng");
            continue;
        }
        if (data.event === "Translating" && data.list) {
            for (var j = 0; j < data.list.length; j++) {
                parts.push(String(data.list[j].dst || ""));
            }
        }
    }
    if (error) return { text: "", error: error };
    var translated = parts.join("\n").replace(/^\n+/, "").replace(/\n+$/, "");
    return { text: translated, error: "" };
}

function baiduCachedToken() {
    var cached = privateGet(BAIDU_TOKEN_KEY);
    if (!cached) return "";
    var at = parseInt(privateGet(BAIDU_TOKEN_AT_KEY), 10);
    if (!at || isNaN(at)) {
        // Legacy cache without a timestamp: stamp it now so it still
        // expires, instead of forcing an immediate WebView round trip.
        privateSet(BAIDU_TOKEN_AT_KEY, String(Date.now()));
        return String(cached);
    }
    if (Date.now() - at > BAIDU_TOKEN_TTL_MS) {
        baiduClearToken();
        return "";
    }
    return String(cached);
}

function baiduGetAcsToken(forceRefresh, deadline) {
    if (!forceRefresh) {
        var cached = baiduCachedToken();
        if (cached) return cached;
    } else {
        baiduClearToken();
    }
    if (deadline && baiduRemainingMs(deadline) < 3000) return "";

    var browser = null;
    var token = "";
    try {
        browser = Engine.newBrowser();
        browser.launch(BAIDU_HOME_URL, deadline ? Math.min(15000, Math.max(3000, baiduRemainingMs(deadline))) : 15000);
        // Capture the real WebView user agent for later fetch calls.
        try {
            var ua = baiduUnwrapBridge(browser.callJs("navigator.userAgent||''", 3000));
            if (ua && ua.length > 10 && ua.length < 500) privateSet(BAIDU_USER_AGENT_KEY, ua);
        } catch (eUa) {}
        browser.callJs("(function(){window.__vbookAcs=[];" +
            "var originalSetHeader=XMLHttpRequest.prototype.setRequestHeader;" +
            "XMLHttpRequest.prototype.setRequestHeader=function(k,v){try{if(/acs/i.test(k))window.__vbookAcs.push(v);}catch(e){}return originalSetHeader.apply(this,arguments);};" +
            "var originalFetch=window.fetch;window.fetch=function(u,opt){try{if(opt&&opt.headers){var h=opt.headers;" +
            "if(h.forEach){h.forEach(function(v,k){if(/acs/i.test(k))window.__vbookAcs.push(v);});}" +
            "else{for(var k in h){if(/acs/i.test(k))window.__vbookAcs.push(h[k]);}}}}catch(e){}return originalFetch.apply(this,arguments);};return 1;})()",
            deadline ? Math.min(8000, Math.max(2000, baiduRemainingMs(deadline))) : 8000);
        // Baidu's input is a Slate editor: setting textContent leaves its React state empty and no
        // request is sent. Its paste handler follows the same path as real input.
        browser.callJs("(function(){" +
            "var i=document.querySelector('[data-slate-editor=true]')||document.querySelector('[contenteditable=true]');" +
            "if(!i||typeof DataTransfer==='undefined'||typeof ClipboardEvent==='undefined')return 0;" +
            "i.focus();var d=new DataTransfer();d.setData('text/plain','\\u4f60\\u597d');" +
            "i.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:d}));" +
            "return 1;})()",
            deadline ? Math.min(8000, Math.max(2000, baiduRemainingMs(deadline))) : 8000);
        token = baiduWaitForToken(browser, 6000, deadline);

        // Some page variants only translate after an explicit AI Translate click.
        if (!token && (!deadline || baiduRemainingMs(deadline) > 3000)) {
            browser.callJs("(function(){var b=Array.prototype.slice.call(document.querySelectorAll('button'))" +
                ".filter(function(x){return (x.innerText||'').trim()==='AI\\u7ffb\\u8bd1';})[0];" +
                "if(!b)return 0;b.click();return 1;})()",
                deadline ? Math.min(8000, Math.max(2000, baiduRemainingMs(deadline))) : 8000);
            token = baiduWaitForToken(browser, 6000, deadline);
        }
    } catch (e) {
        token = "";
    }
    try {
        if (browser) browser.close();
    } catch (e2) {}

    if (token) {
        privateSet(BAIDU_TOKEN_KEY, token);
        privateSet(BAIDU_TOKEN_AT_KEY, String(Date.now()));
    }
    return token;
}

// Slow devices take several seconds to send the page's own request.
function baiduWaitForToken(browser, timeout, deadline) {
    for (var waited = 0; waited < timeout; waited += 500) {
        if (deadline && baiduRemainingMs(deadline) < 1500) return "";
        sleep(500);
        var token = baiduUnwrapBridge(browser.callJs("(window.__vbookAcs&&window.__vbookAcs.length)?window.__vbookAcs[window.__vbookAcs.length-1]:''",
            deadline ? Math.min(8000, Math.max(1000, baiduRemainingMs(deadline))) : 8000));
        if (token) return token;
    }
    return "";
}

function baiduUnwrapBridge(value) {
    var raw = String(value || "");
    var match = raw.match(/<body>([\s\S]*?)<\/body>/);
    return (match ? match[1] : raw).trim();
}

function baiduDetectLanguage(text, deadline) {
    if (deadline && baiduRemainingMs(deadline) < 3000) return "";
    var sample = String(text || "").substring(0, 200);
    var response;
    try {
        response = fetch("https://fanyi.baidu.com/langdetect", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: sample }),
            timeout: deadline ? Math.min(5000, Math.max(1000, baiduRemainingMs(deadline))) : 5000
        });
    } catch (e) {
        return "";
    }
    if (!response.ok) return "";

    var data;
    try {
        data = response.json();
    } catch (e2) {
        return "";
    }
    return data && data.lan ? String(data.lan) : "";
}
