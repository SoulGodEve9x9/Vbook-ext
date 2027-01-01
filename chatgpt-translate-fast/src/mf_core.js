// Minimal run wrapper: the Muse fast-start WebView machinery does not apply
// to ChatGPT, requests go straight to the original engine.
function mfBusyActive(value) {
    if (value === null || value === undefined || value === false || value === 0) return false;
    var s = String(value).trim();
    if (!s || /^(?:false|0|null|undefined|NaN)$/i.test(s)) return false;
    var n = parseInt(s, 10);
    if (!isNaN(n) && n > 1000000000) {
        var ms = n > 100000000000 ? n : n * 1000;
        return Date.now() - ms <= 60000;
    }
    return true;
}
function mfRun(kind, args, original, engine, pause, storage) {
    return original(engine, pause, storage).apply(null, args);
}
