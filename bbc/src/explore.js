load('config.js');
// Fanqie-style news discover page from the site's real RSS feeds:
// hero headlines, category chips, category shelves and a latest list.
// Items keep the feed's own cover, description and publish time.
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let items = feedItems(HOME_FEED);
    if (!items || !items.length) return Response.error("Không tải được RSS");
    let sections = [];
    sections.push({ id: "hero", type: "news_hero", title: "Tiêu điểm",
        subtitle: "Bài nổi bật mới nhất từ nguồn tin", items: items.slice(0, 5),
        more: moreList("Tiêu điểm", HOME_FEED) });
    let chips = [], seen = {};
    for (let i = 0; i < GENRES.length; i++) {
        if (GENRES[i].input === HOME_FEED || seen[GENRES[i].input]) continue;
        seen[GENRES[i].input] = 1;
        chips.push({ name: GENRES[i].title, action: moreList(GENRES[i].title, GENRES[i].input) });
    }
    if (chips.length) sections.push({ id: "genres", type: "chip", title: "Chuyên mục",
        subtitle: "Chọn chuyên mục bạn quan tâm", items: chips });
    let shelfCount = 0;
    for (let i = 0; i < GENRES.length && shelfCount < 2; i++) {
        if (GENRES[i].input === HOME_FEED) continue;
        sections.push({ id: "genre-" + i, type: "news_list", title: GENRES[i].title,
            subtitle: "Tin mới thuộc chuyên mục " + GENRES[i].title,
            script: "search.js", input: GENRES[i].input,
            more: moreList(GENRES[i].title, GENRES[i].input) });
        shelfCount++;
    }
    sections.push({ id: "latest", type: "news_list", title: "Cập nhật gần đây",
        subtitle: "Tin mới nhất từ nguồn tin", script: "search.js", input: HOME_FEED,
        more: moreList("Cập nhật gần đây", HOME_FEED) });
    return Response.success(sections);
}
