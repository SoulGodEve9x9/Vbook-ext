load('config.js');
function execute(url) {
    let r = fetch(url, { headers: headers() });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let html = r.text();
    // Tập free (hoặc đã có quyền khi đăng nhập): location.href='/en/webtoon/detail/...'
    // Tập khoá: popup modal-login/VIP kèm URL tập. Guest giữ nguyên chỉ tập
    // free; đã đăng nhập hiện cả tập khoá, đánh dấu lock/pay.
    let chapters = [], seen = {};
    let reFree = /location\.href='(\/en\/webtoon\/detail\/code\/\d+\/ep\/(\d+)\/toon\/\d+)'/g;
    let m;
    while ((m = reFree.exec(html)) !== null) {
        if (seen[m[1]]) continue;
        seen[m[1]] = 1;
        chapters.push({ name: "Episode " + m[2] + " (free)", url: BASE + m[1], description: "Free", lock: false, pay: false, host: BASE });
    }
    if (hasAuth()) {
        let reLocked = /popupForStat\('modal-[^']+',\s*'[^']+',\s*'(\/en\/webtoon\/detail\/code\/\d+\/ep\/(\d+)\/toon\/\d+)'/g;
        while ((m = reLocked.exec(html)) !== null) {
            if (seen[m[1]]) continue;
            seen[m[1]] = 1;
            chapters.push({ name: "Episode " + m[2], url: BASE + m[1], description: "Khoá VIP/coin — mua/mở trên web/app Toomics trước (extension không tự trừ coin)", lock: true, pay: true, host: BASE });
        }
    }
    chapters.sort(function (a, b) {
        let na = parseInt(a.url.match(/\/ep\/(\d+)\//)[1], 10);
        let nb = parseInt(b.url.match(/\/ep\/(\d+)\//)[1], 10);
        return na - nb;
    });
    if (chapters.length === 0) return Response.error(hasAuth() ? "Không lấy được mục lục Toomics (kiểm tra đăng nhập trong cấu hình)" : "Truyện này không có tập free cho guest (khoá login/VIP)");
    return Response.success(chapters);
}
