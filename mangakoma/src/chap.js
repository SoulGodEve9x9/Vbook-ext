load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    let m = html.match(/CHAPTER_ID\s*=\s*(\d+)/);
    if (m) {
        let r = fetch(BASE_URL + "/ajax/image/list/chap/" + m[1], { method: "POST", headers: { "Referer": url, "X-Requested-With": "XMLHttpRequest", "Content-Type": "application/x-www-form-urlencoded" }, body: "" });
        if (r.ok) {
            let data = null;
            try { data = r.json(); } catch (e) {}
            let frag = data && data.html ? data.html : r.text();
            let items = [];
            let re = /data-index="(\d+)"[\s\S]*?class="readImg"[^>]*href="([^"]+)"|href="([^"]+)" class="readImg"/g;
            let mm;
            let frag2 = frag.replace(/\\\//g, "/");
            let re2 = /data-index="(\d+)"[\s\S]{0,300}?href="([^"]+)"/g;
            while ((mm = re2.exec(frag2)) !== null) {
                items.push({ idx: parseInt(mm[1]), url: mm[2].replace(/&amp;/g, "&") });
            }
            if (items.length >= 3) {
                items.sort(function (a, b) { return a.idx - b.idx; });
                let out = [];
                for (let i = 0; i < items.length; i++) out.push({ link: items[i].url, referrerpolicy: "no-referrer" });
                return Response.success(out);
            }
        }
    }
    let images = parseChapImages(response.html(), url);
    images = images.filter(function (u) { return u.indexOf("/uploads/covers/") === -1; });
    if (images.length === 0) return Response.error("No chapter images found");
    return Response.success(images);
}
