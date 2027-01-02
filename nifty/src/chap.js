load('config.js');

function execute(url) {
    try {
        var response = getResponse(url), doc = response.html(), article = doc.select("article").first();
        var ps = article ? article.select("p") : doc.select("p");
        if (ps.size() >= 3) {
            var start = 0, found = false, i;
            for (i = 0; i < ps.size() && i < 20; i++) {
                if (/consider donating to Nifty|keep Nifty|donate to Nifty/i.test(clean(ps.get(i).text()))) { start = i + 1; found = true; break; }
            }
            if (!found) {
                for (i = 0; i < ps.size() && i < 8; i++) {
                    if (/^(Disclaimer|Author'?s Note|The following (story|series))/i.test(clean(ps.get(i).text()))) start = i + 1;
                }
            }
            var out = [];
            for (i = start; i < ps.size(); i++) {
                var inner = String(ps.get(i).html() || "").trim();
                if (inner) out.push("<p>" + inner + "</p>");
            }
            if (out.length) return Response.success(out.join("\n"));
        }
        // Tệp văn bản thuần (không HTML): bỏ header Date/From/Subject, tách đoạn
        var text = response.text().replace(/\r\n/g, "\n");
        text = text.replace(/^(Date|From|Subject|To|Cc):.*\n/gim, "");
        var paras = text.split(/\n\s*\n/), html = [];
        for (var k = 0; k < paras.length; k++) {
            var para = clean(paras[k].replace(/\n/g, " "));
            if (!para) continue;
            para = para.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
            html.push("<p>" + para + "</p>");
        }
        if (!html.length) return Response.error("Chương Nifty rỗng");
        return Response.success(html.join("\n"));
    } catch (error) {
        return Response.error("Lỗi Nifty: " + String(error));
    }
}
