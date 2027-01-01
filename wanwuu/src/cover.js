load('crypto.js');
load('config.js');
// Cover files are AES-128-CBC encrypted (same scheme as the site's crypto-image.js).
let IMG_KEY = "f5d965df75336270";
let IMG_IV = "97b60394abc2fbe1";
function execute(url) {
    try {
        let response = fetch(url, { headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
        if (!response.ok) return null;
        let b64 = response.base64();
        if (!b64 || b64.length < 100) return null;
        let decrypted = CryptoJS.AES.decrypt(b64, CryptoJS.enc.Utf8.parse(IMG_KEY), {
            iv: CryptoJS.enc.Utf8.parse(IMG_IV),
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        });
        let result = decrypted.toString(CryptoJS.enc.Base64);
        return result && result.length > 100 ? result : b64;
    } catch (error) {
        return null;
    }
}
