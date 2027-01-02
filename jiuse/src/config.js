var BASE_URL = "https://txdmotor.com";
try {
    if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (error) {}
var UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";

function clean(text) {
    return String(text || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function videoId(url) {
    var match = String(url || "").match(/([a-f0-9]{16,32})/i);
    return match ? match[1].toLowerCase() : "";
}

function canonical(id) {
    return BASE_URL + "/video/view/" + id;
}

function headers(referer) {
    return {
        "User-Agent": UA,
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "zh-CN,zh;q=0.9",
        "Origin": BASE_URL,
        "Referer": referer || BASE_URL + "/"
    };
}

function apiGet(path) {
    var lastError = "";
    for (var attempt = 0; attempt < 3; attempt++) {
        try {
            var response = fetch(BASE_URL + path, {headers: headers(), timeout: 30000});
            if (!response.ok) {
                lastError = "HTTP " + response.status;
                continue;
            }
            var plain = decryptApi(response.text());
            if (!plain) {
                lastError = "giải mã thất bại";
                continue;
            }
            var payload = JSON.parse(plain);
            if (payload.code !== 0) {
                lastError = "API code " + payload.code + (payload.msg ? ": " + payload.msg : "");
                continue;
            }
            return payload.data;
        } catch (error) {
            lastError = String(error);
        }
    }
    throw new Error(lastError || "API không phản hồi");
}

// === Fanqie listing (v2) ===

try { load('crypto.js'); } catch (error) {}
function parseRows(list) {
    var items = [];
    list = list || [];
    for (var i = 0; i < list.length; i++) {
        var row = list[i];
        if (!row.id || !row.title) continue;
        items.push({
            name: clean(row.title),
            cover: row.src || "",
            link: canonical(row.id),
            description: [row.user_name || "", row.duration || "",
                row.view !== undefined ? row.view + " lượt xem" : "",
                row.time || ""].filter(function (v) { return !!v; }).join(" · "),
            tag: (row.bd ? "HD " : "") + (row.duration || "")
        });
    }
    return items;
}
function fetchListing(input, page) {
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    if (input === "list:latest") {
        var data = apiGet("/az/video/index?page=" + p);
        var items = parseRows(data && data.list);
        return { items: items, next: (data && data.pages && p < data.pages) ? String(p + 1) : "" };
    }
    if (input === "list:hot" || input === "list:newhome") {
        var sections = apiGet("/az/index/index");
        var want = input === "list:hot" ? "当前热播" : "最新视频";
        var list = [];
        if (sections && sections.length) {
            for (var i = 0; i < sections.length; i++) {
                if (sections[i].title === want) { list = sections[i].list || []; break; }
            }
            if (!list.length && sections[0]) list = sections[0].list || [];
        }
        return { items: parseRows(list), next: "" };
    }
    return null;
}
