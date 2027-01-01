load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let name = ""; let cover = ""; let description = "";
    let meta = {detail:"",genres:[],author:"",synopsis:""};
    if (SITE.mode === "archive" || SITE.mode === "nasa" || SITE.mode === "peertube" || SITE.mode === "loc") {
        let id = url.replace(/\/+$/, "").split("/").pop();
        if (SITE.mode === "archive") {
            cover = "https://archive.org/services/img/" + id;
            let r = fetch("https://archive.org/metadata/" + id, { headers: { "User-Agent": UserAgent.chrome() } });
            if (r.ok) { let j = r.json(); if (j && j.metadata) { name = j.metadata.title || id; description = String(j.metadata.description || ""); } }
        } else if (SITE.mode === "nasa") {
            let r = fetch("https://images-api.nasa.gov/search?nasa_id=" + encodeURIComponent(decodeURIComponent(id)), { headers: { "User-Agent": UserAgent.chrome() } });
            if (r.ok) {
                let j = r.json();
                let it = j && j.collection && j.collection.items && j.collection.items[0];
                if (it) { let d = it.data[0]; name = d.title || id; description = d.description || ""; cover = it.links && it.links[0] ? it.links[0].href : ""; }
            }
        } else if (SITE.mode === "loc") {
            let r = fetch(url.replace(/\/+$/, "") + "/?fo=json&at=item", { headers: { "User-Agent": UserAgent.chrome() } });
            if (r.ok) { let j = r.json(); let it = j && j.item ? j.item : {}; name = it.title || id; description = (it.description && it.description[0]) || ""; cover = (it.image_url && it.image_url[0]) || ""; }
        } else {
            let r = fetch(BASE_URL + "/api/v1/videos/" + id, { headers: { "User-Agent": UserAgent.chrome() } });
            if (r.ok) { let j = r.json(); if (j) { name = j.name || id; description = j.description || ""; cover = j.thumbnailPath ? BASE_URL + j.thumbnailPath : ""; } }
        }
        if (!name) name = decodeURIComponent(id);
    } else {
        let response = fetchPage(url);
        if (!response.ok && SITE.mode !== "epstream404") return Response.error("HTTP " + response.status);
        let doc = response.html();
        name = doc.select("h1").text().trim();
        if (!name) name = og(doc, "title").split(/[-_|]/)[0].trim();
        if (!name) name = doc.select("title").text().split(/[-_|]/)[0].trim();
        cover = absUrl(og(doc, "image"));
        if (!cover) {
            let cards = parseCards(doc);
            for (let i = 0; i < cards.length; i++) if (cards[i].link === url && cards[i].cover) { cover = cards[i].cover; break; }
        }
        description = og(doc, "description");
        meta = detailMeta(doc);
        if (!description && meta.synopsis) description = meta.synopsis;
    }
    return Response.success({ name: name, author: meta.author || SITE.name, cover: cover, description: description, detail: meta.detail, url: url, type: "video", format: SITE.format, ongoing: false, genres: meta.genres });
}
