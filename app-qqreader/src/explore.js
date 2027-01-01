load('config.js');
// Fanqie-style discover page: Biên tập đề cử (horizontal_list from the real
// home listing), Bảng xếp hạng (ranking, only when a real rank/top tab
// exists), Thể loại chips from the real genre tabs, Cập nhật gần đây grid
// (real latest/updates tab when present, otherwise the remaining home items).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function isRankTab(t) {
    let s = ((t.title || "") + " " + (t.input || "")).toLowerCase();
    return /rank|paihang|topten|bang-xep-hang|popular|hot-novel|sort\/hot|\/top(\/|$|\.)|排行榜|排行|評価順|hyoka/.test(s);
}
function isLatestTab(t) {
    let s = ((t.title || "") + " " + (t.input || "")).toLowerCase();
    return /latest|updated|updates|newest|sort\/updates|最新|更新|新着|mới cập nhật/.test(s);
}
function findTab(tabs, pred) {
    for (let i = 0; i < tabs.length; i++) if (pred(tabs[i])) return tabs[i];
    return null;
}
function cloneItems(items, tag) {
    return items.map(function (it) {
        let out = { name: it.name, link: it.link, cover: it.cover || "", description: it.description || "" };
        if (tag) out.tag = tag;
        else if (it.tag) out.tag = it.tag;
        return out;
    });
}
function execute() {
    let tabs = (typeof FANQIE_TABS !== "undefined" && FANQIE_TABS) ? FANQIE_TABS : [];
    let genreTabs = (typeof FANQIE_GENRE_TABS !== "undefined" && FANQIE_GENRE_TABS) ? FANQIE_GENRE_TABS : tabs;
    let allTabs = tabs.concat(genreTabs);
    let homeInput = (typeof FANQIE_HOME_INPUT !== "undefined" && FANQIE_HOME_INPUT) ? FANQIE_HOME_INPUT : "/";
    let candidates = ["/"];
    if (homeInput && homeInput !== "/") candidates.push(homeInput);
    if (tabs.length && tabs[0].input && candidates.indexOf(tabs[0].input) === -1) candidates.push(tabs[0].input);
    let items = [], usedInput = candidates[0];
    for (let i = 0; i < candidates.length && items.length < 5; i++) {
        let url = normalizeUrl(String(candidates[i]).split("{page}").join("1"));
        let doc = fanqieFetchDoc(url);
        if (!doc) continue;
        let got = parseItems(doc, url);
        if (got.length > items.length) { items = got; usedInput = candidates[i]; }
    }
    let sections = [];
    if (items.length) {
        sections.push({ id: "editorial", title: "Biên tập đề cử",
            subtitle: "Tuần này tinh tuyển · Nổi bật trên trang chủ",
            type: "horizontal_list", shape: "book",
            items: cloneItems(items.slice(0, 12), "Đề cử"),
            more: moreList("Biên tập đề cử", usedInput) });
    }
    let rankTab = findTab(allTabs, isRankTab);
    if (rankTab) {
        sections.push({ id: "ranking", title: "Bảng xếp hạng",
            subtitle: (rankTab.title || "Xếp hạng") + " · Theo thứ hạng thật của site",
            type: "ranking", shape: "book", script: "search.js", input: rankTab.input,
            more: moreList("Bảng xếp hạng", rankTab.input) });
    }
    let latestTab = findTab(allTabs, isLatestTab);
    let chips = [], seenChip = {};
    for (let i = 0; i < genreTabs.length && chips.length < 24; i++) {
        let t = genreTabs[i];
        if (!t.title || !t.input || t.input === "/" || seenChip[t.input]) continue;
        if (rankTab && t.input === rankTab.input) continue;
        if (latestTab && t.input === latestTab.input) continue;
        if (/^(首页|首页推荐|home|trang chủ)$/i.test(t.title)) continue;
        seenChip[t.input] = true;
        chips.push({ name: t.title, action: moreList(t.title, t.input) });
    }
    if (!chips.length) {
        for (let i = 0; i < genreTabs.length && chips.length < 24; i++) {
            let t = genreTabs[i];
            if (!t.title || !t.input || t.input === "/" || seenChip[t.input]) continue;
            seenChip[t.input] = true;
            chips.push({ name: t.title, action: moreList(t.title, t.input) });
        }
    }
    if (chips.length) {
        sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
            type: "chip", items: chips });
    }
    if (latestTab && (!rankTab || latestTab.input !== rankTab.input)) {
        sections.push({ id: "latest", title: "Cập nhật gần đây",
            subtitle: (latestTab.title || "Mới nhất") + " · Vừa cập nhật",
            type: "grid", shape: "book", script: "search.js", input: latestTab.input,
            more: moreList("Cập nhật gần đây", latestTab.input) });
    } else if (items.length > 17) {
        sections.push({ id: "latest", title: "Cập nhật gần đây",
            subtitle: "Tiếp nối danh sách trang chủ",
            type: "grid", shape: "book", items: cloneItems(items.slice(12, 42), ""),
            more: moreList("Cập nhật gần đây", usedInput) });
    } else if (genreTabs.length) {
        let g = null;
        for (let i = 0; i < genreTabs.length; i++) {
            if (genreTabs[i].input && genreTabs[i].input !== "/" &&
                (!rankTab || genreTabs[i].input !== rankTab.input)) { g = genreTabs[i]; break; }
        }
        if (g) sections.push({ id: "latest", title: "Cập nhật gần đây",
            subtitle: (g.title || "") + " · Khám phá thêm",
            type: "grid", shape: "book", script: "search.js", input: g.input,
            more: moreList("Cập nhật gần đây", g.input) });
    }
    if (!sections.length) return Response.error("Trang chủ không có mục nào để hiển thị");
    return Response.success(sections);
}
