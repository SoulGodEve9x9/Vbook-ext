load('config.js');
// Fanqie-style discover page built only from this site's real home/genre
// tabs (HOME_TABS / GENRE_TABS in config.js): featured shelf, topic chips,
// category shelves and a latest/category grid. Section items load through
// the existing search.js listing, so detail/toc/chap routes are unchanged.
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function isLatestTab(tab) {
    return /cập nhật|mới nhất|bài mới|recent|latest/i.test(tab.title) || tab.input === "/";
}
function execute() {
    let tabs = (typeof HOME_TABS !== "undefined" && HOME_TABS) ? HOME_TABS : [];
    if (!tabs.length) return Response.error("Không có chuyên mục lịch sử");
    let latest = null, featured = null, i;
    for (i = 0; i < tabs.length; i++) if (!latest && isLatestTab(tabs[i])) latest = tabs[i];
    for (i = 0; i < tabs.length; i++) if (/đề cử|推荐|feature/i.test(tabs[i].title)) { featured = tabs[i]; break; }
    if (!featured) for (i = 0; i < tabs.length; i++) if (tabs[i] !== latest) { featured = tabs[i]; break; }
    if (!featured) featured = tabs[0];
    let sections = [];
    sections.push({ id: "featured", title: "Biên tập đề cử",
        subtitle: featured.title + " · Tuyển chọn từ chuyên mục này",
        type: "horizontal_list", shape: "movie", script: "search.js", input: featured.input,
        more: moreList(featured.title, featured.input) });
    let genreTabs = (typeof GENRE_TABS !== "undefined" && GENRE_TABS && GENRE_TABS.length) ? GENRE_TABS : tabs;
    let chips = [], seenChip = {}, chipNames = [];
    for (i = 0; i < genreTabs.length; i++) {
        if (seenChip[genreTabs[i].input]) continue;
        seenChip[genreTabs[i].input] = 1;
        chips.push({ name: genreTabs[i].title, action: moreList(genreTabs[i].title, genreTabs[i].input) });
        chipNames.push(genreTabs[i].title);
    }
    if (chips.length) sections.push({ id: "genres", title: "Thể loại",
        subtitle: chipNames.join(" · "), type: "chip", items: chips });
    let shelves = [];
    for (i = 0; i < tabs.length; i++) if (tabs[i] !== featured && tabs[i] !== latest) shelves.push(tabs[i]);
    for (i = 0; i < shelves.length && i < 2; i++) {
        sections.push({ id: "shelf-" + i, title: shelves[i].title,
            subtitle: "Bài viết thuộc mục " + shelves[i].title,
            type: "horizontal_list", shape: "movie", script: "search.js", input: shelves[i].input,
            more: moreList(shelves[i].title, shelves[i].input) });
    }
    let last = latest || (shelves.length > 2 ? shelves[2] : (shelves.length ? shelves[shelves.length - 1] : featured));
    sections.push({ id: "latest", title: latest ? "Cập nhật gần đây" : last.title,
        subtitle: latest ? ("Mới nhất từ mục " + latest.title) : ("Toàn bộ mục " + last.title),
        type: "grid", shape: "movie", script: "search.js", input: last.input,
        more: moreList(last.title, last.input) });
    return Response.success(sections);
}
