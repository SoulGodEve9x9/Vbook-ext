
let BASE_URL = "https://asmr.one";
let API = "https://api.asmr-200.com/api";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url;
}
function cleanText(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function workId(url) { let m = String(url).match(/work\/(\d+)/) || String(url).match(/(\d+)\/?$/); return m ? m[1] : ""; }
function coverOf(w) {
    return "https://api.asmr-200.com/api/cover/" + w.id + ".jpg?type=main";
}
function itemOf(w) {
    return { name: w.title, cover: coverOf(w), link: BASE_URL + "/work/" + w.id };
}
