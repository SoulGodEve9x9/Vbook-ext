load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = pathOf(url).match(/^\/book\/(\d+)$/);
    if (!m) return Response.error("Bad detail url");
    let tocUrl = BASE_URL + "/chapterlist/" + m[1];
    let response = fetch(tocUrl);
    if (!response.ok) return Response.error("Fetch failed");
    let html = response.text();
    let vipPos = html.indexOf("正文卷·VIP");
    let re = new RegExp('href="(?:https?://www\\.xxsy\\.net)?(/chapter/' + m[1] + '/\\d+)"[^>]*>([\\s\\S]*?)</a>', "g");
    let chapters = []; let seen = {}; let match;
    while ((match = re.exec(html)) !== null) {
        let cname = match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        if (!cname || cname === "开始阅读") continue;
        if (seen[match[1]]) continue;
        seen[match[1]] = true;
        let lock = vipPos !== -1 && match.index > vipPos;
        chapters.push({ name: cname, url: BASE_URL + match[1], description: "", lock: lock, pay: lock });
    }
    function chapNum(name) {
        let m = name.match(/第([0-9一二三四五六七八九十百千]+)章/);
        if (!m) return 999999;
        if (/^\d+$/.test(m[1])) return parseInt(m[1]);
        let digits = { "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9 };
        let units = { "十": 10, "百": 100, "千": 1000 };
        let total = 0; let cur = 0;
        for (let i = 0; i < m[1].length; i++) {
            let ch = m[1].charAt(i);
            if (digits[ch]) cur = digits[ch];
            else if (units[ch]) { total += (cur || 1) * units[ch]; cur = 0; }
        }
        return total + cur;
    }
    chapters.sort(function (a, b) { return chapNum(a.name) - chapNum(b.name); });
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
