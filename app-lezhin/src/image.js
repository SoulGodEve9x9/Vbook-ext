// Unshuffle Lezhin free-episode image tiles (client-side mechanism from the
// official web viewer): 5x5 grid, permutation from xorshift64 seeded with
// shuffleKey (= episodeId, passed as &sk= in the image URL). Dest tile k
// takes source tile order[k]; right/bottom remainder strips are identity.
function permutation(seedStr) {
    let hi = 0, lo = 0;
    for (let i = 0; i < seedStr.length; i++) {
        let d = seedStr.charCodeAt(i) - 48;
        let lo10 = lo * 10 + d;
        let carry = Math.floor(lo10 / 4294967296);
        lo = lo10 - carry * 4294967296;
        hi = (hi * 10 + carry) % 4294967296;
    }
    function rnd(n) {
        let nhi = hi >>> 12, nlo = ((lo >>> 12) | (hi << 20)) >>> 0;
        hi = (hi ^ nhi) >>> 0; lo = (lo ^ nlo) >>> 0;
        nhi = ((hi << 25) | (lo >>> 7)) >>> 0; nlo = (lo << 25) >>> 0;
        hi = (hi ^ nhi) >>> 0; lo = (lo ^ nlo) >>> 0;
        nhi = hi >>> 27; nlo = ((lo >>> 27) | (hi << 5)) >>> 0;
        hi = (hi ^ nhi) >>> 0; lo = (lo ^ nlo) >>> 0;
        return hi % n;
    }
    let order = [];
    for (let i = 0; i < 25; i++) order.push(i);
    for (let i = 0; i < 25; i++) {
        let j = rnd(25);
        let t = order[i]; order[i] = order[j]; order[j] = t;
    }
    return order;
}
function rect(n, W, H) {
    let tw = Math.floor(W / 5), th = Math.floor(H / 5);
    if (n < 25) return { left: (n % 5) * tw, top: Math.floor(n / 5) * th, width: tw, height: th };
    if (n === 25) return { left: W - (W % 5), top: 0, width: W % 5, height: H };
    return { left: 0, top: H - (H % 5), width: W - (W % 5), height: H % 5 };
}
function execute(url) {
    let m = String(url).match(/[?&]sk=(\d+)/);
    let clean = String(url).replace(/&sk=\d+/, "");
    let response = fetch(clean, { headers: { "User-Agent": UserAgent.chrome(), "Referer": "https://www.lezhinus.com/" } });
    if (!response.ok) return null;
    let base64 = response.base64();
    if (!m) return base64;
    try {
        let image = Graphics.createImage(base64);
        let W = image.width, H = image.height;
        let canvas = Graphics.createCanvas(W, H);
        let order = permutation(m[1]);
        order.push(25); order.push(26);
        for (let k = 0; k < 27; k++) {
            let src = rect(order[k], W, H);
            let dst = rect(k, W, H);
            if (src.width > 0 && src.height > 0) {
                canvas.drawImage(image, src.left, src.top, src.width, src.height, dst.left, dst.top, dst.width, dst.height);
            }
        }
        return canvas.capture();
    } catch (error) {
        return base64;
    }
}
