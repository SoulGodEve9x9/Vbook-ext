
// 河马剧场 Hema (app com.dz.hmjc, Dianzhong) guest mechanism, verified 2027-01-01
// via official web kuaikaw.cn (same catalogue/bookId as the app):
// - Browse: GET /browse/<typeId>/<page> SSR __NEXT_DATA__ bookList (10/page)
// - Search: POST /seo/video/6007 JSON {keyword,index}, header pname
// - Detail: GET /drama/<bookId> SSR __NEXT_DATA__ {bookInfoVo, chapterList}
//   chapter.isCharge "0" = free guest episode with chapterVideoVo.mp4 stream;
//   isCharge "1" = paid episode, chapterVideoVo is null (locked) and those
//   episodes are NOT listed.
let BASE = "https://www.kuaikaw.cn";
// Đăng nhập chính chủ (tuỳ chọn): web kuaikaw.cn không có trang login
// (/login trả 404, đã kiểm tra 2027-01-01), tài khoản/VIP nằm trong app
// Hà Mã. Người dùng tự dán Cookie và/hoặc token (tmpid) lấy từ phiên
// đăng nhập của chính họ; extension chỉ gắn vào request, không lưu/ghi
// credential ở đâu khác. Chưa verify live với tài khoản VIP thật: trang
// drama là SSR có cache nên server có thể vẫn không trả stream tập VIP.
function authCookie() { try { return String(COOKIE || "").trim(); } catch (error) { return ""; } }
function authToken() { try { return String(TOKEN || "").trim(); } catch (error) { return ""; } }
function hasAuth() { return !!(authCookie() || authToken()); }
function headers() {
    let h = { "User-Agent": UserAgent.chrome(), "Referer": BASE + "/" };
    if (authCookie()) h["Cookie"] = authCookie();
    if (authToken()) { h["tmpid"] = authToken(); h["Authorization"] = authToken(); }
    return h;
}
function nextData(html) {
    let m = String(html || "").match(/id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) return null;
    try { return JSON.parse(m[1]).props.pageProps; } catch (error) { return null; }
}
function statusLabel(b) {
    return b.statusDesc === "完本" ? "Hoàn thành" : (b.statusDesc || "");
}
function mapBooks(list) {
    let items = [], seen = {};
    (list || []).forEach(function (b) {
        if (!b || !b.bookId || seen[b.bookId]) return;
        seen[b.bookId] = 1;
        let genreNames = (b.bookTypeThree || []).map(function (g) { return g.name; });
        let cast = [b.actor, b.actress].filter(function (x) { return x; }).join(" / ");
        let parts = [];
        if (b.totalChapterNum) parts.push(b.totalChapterNum + " tập");
        if (statusLabel(b)) parts.push(statusLabel(b));
        if (genreNames.length) parts.push(genreNames.slice(0, 3).join(" / "));
        if (cast) parts.push(cast);
        if (b.followCount) parts.push(b.followCount + " theo dõi");
        items.push({
            name: b.bookName || ("Drama " + b.bookId),
            link: BASE + "/drama/" + b.bookId,
            cover: b.coverWap || "",
            description: parts.join(" · "),
            tag: genreNames.length ? genreNames[0] : "",
            host: BASE
        });
    });
    return items;
}
function dramaData(url) {
    let m = String(url || "").match(/\/drama\/(\d+)/) || String(url || "").match(/\/episode\/(\d+)\//);
    if (!m) return null;
    let r = fetch(BASE + "/drama/" + m[1], { headers: headers() });
    if (!r.ok) return null;
    return nextData(r.text());
}
