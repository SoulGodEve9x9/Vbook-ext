load('config.js');

function execute(query, page) {
    query = clean(query);
    if (!query) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    if (query.charAt(0) === "/") {
        try {
            var lurl;
            if (pageNo <= 1 && typeof PAGE1_ROUTE === "string" && PAGE1_ROUTE && query === LATEST_ROUTE) lurl = BASE_URL + PAGE1_ROUTE;
            else lurl = BASE_URL + query.replace("{page}", String(pageNo));
            var ldoc = getDoc(lurl), litems = parseListing(ldoc, lurl);
            return Response.success(litems, (query.indexOf("{page}") >= 0 && listingNext(ldoc, pageNo, litems)) ? String(pageNo + 1) : "");
        } catch (error) {
            return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
        }
    }
    try {
        var q = encodeURIComponent(query), url, doc = null, nextUrl = "", nodes = [], items = [], seen = {}, i, a, img, link, name, cover, duration, quality;
        if (SITE_ID === "hellporno") {
            url = BASE_URL + (pageNo > 1 ? "/search/" + pageNo + "/?q=" + q : "/search/?q=" + q);
            doc = getDoc(url);
            nodes = doc.select("div.video-thumb");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i).select("a.title[href]").first();
                if (!a) continue;
                link = absolute(a.attr("href"), url);
                name = clean(a.text());
                img = nodes.get(i).select("img").first();
                cover = img ? absolute(img.attr("src") || img.attr("data-src"), url) : "";
                duration = clean(nodes.get(i).select(".time").first().text());
                if (!name || seen[link]) continue;
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "", tag: duration});
            }
            var next = doc.select("a.next[href], a[rel=next][href]").first();
            nextUrl = next ? String(pageNo + 1) : "";
        } else if (SITE_ID === "xcum") {
            url = BASE_URL + "/q/" + q + "/" + (pageNo > 1 ? pageNo + "/" : "");
            doc = getDoc(url);
            nodes = doc.select("div.thumb");
            for (i = 0; i < nodes.size(); i++) {
                var box = nodes.get(i);
                a = box.select("a[href*='/v/']").first();
                if (!a) continue;
                link = absolute(a.attr("href"), url);
                var titleNode = box.select(".btn-info b").first();
                img = box.select("img").first();
                name = titleNode ? clean(titleNode.text()) : (img ? clean(img.attr("alt")) : "");
                cover = img ? absolute(img.attr("data-original") || img.attr("src"), url) : "";
                if (!cover) {
                    var trailer = box.select("video[poster]").first();
                    if (trailer) cover = absolute(trailer.attr("poster"), url);
                }
                duration = clean(box.select(".duration").first().text());
                if (!name || seen[link]) continue;
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "", tag: duration});
            }
            next = doc.select("a.next[href], a[rel=next][href]").first();
            nextUrl = next ? String(pageNo + 1) : "";
        } else if (SITE_ID === "xxxfiles") {
            url = BASE_URL + (pageNo > 1 ? "/search/" + q + "/" + pageNo + "/" : "/search/?q=" + q);
            doc = getDoc(url);
            nodes = doc.select("a.thumb__top[href]");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i);
                link = absolute(a.attr("href"), url);
                var titleBox = a.select(".thumb__title span").first();
                img = a.select("img").first();
                name = titleBox ? clean(titleBox.text()) : (img ? clean(img.attr("alt")) : "");
                cover = img ? absolute(img.attr("src") || img.attr("data-original"), url) : "";
                duration = clean(a.select(".thumb__duration").first().text());
                quality = clean(a.select(".thumb__bage").first().text());
                if (!name || seen[link]) continue;
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: [quality, duration].filter(function (x) { return !!x; }).join(" · "), tag: quality || duration});
            }
        } else if (SITE_ID === "pornid") {
            url = BASE_URL + "/search/" + q + "/" + (pageNo > 1 ? pageNo + "/" : "");
            doc = getDoc(url);
            nodes = doc.select(".thumb");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i).select("a[data-preview][href]").first();
                if (!a) continue;
                link = absolute(a.attr("href"), url);
                img = a.select("img").first();
                name = clean(a.attr("title")) || (img ? clean(img.attr("alt")) : "");
                cover = img ? absolute(img.attr("src") || img.attr("data-original"), url) : "";
                duration = clean(nodes.get(i).select(".duration").first().text());
                if (!name || seen[link] || !/^https?:\/\/(www\.)?pornid\.xxx\/[^/]+\.html/.test(link)) continue;
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "", tag: duration});
            }
        } else if (SITE_ID === "sexvid") {
            url = BASE_URL + "/s/" + q + "/" + (pageNo > 1 ? pageNo + "/" : "");
            doc = getDoc(url);
            nodes = doc.select("a.thumb.th[href]");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i);
                link = absolute(a.attr("href"), url);
                img = a.select("img").first();
                name = clean(a.attr("title")) || (img ? clean(img.attr("alt")) : "");
                cover = img ? absolute(img.attr("src") || img.attr("data-original"), url) : "";
                duration = clean(a.select(".time").first().text());
                if (!name || seen[link] || !/\.html(?:[?#].*)?$/.test(link)) continue;
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "", tag: duration});
            }
        } else if (SITE_ID === "javbangers") {
            url = BASE_URL + "/search/?q=" + q + (pageNo > 1 ? "&from_videos=" + pageNo + "&from_albums=" + pageNo : "");
            doc = getDoc(url);
            nodes = doc.select(".video-item");
            for (i = 0; i < nodes.size(); i++) {
                var item = nodes.get(i);
                a = item.select("a.thumb[href]").first();
                if (!a) continue;
                link = absolute(a.attr("href"), url);
                img = a.select("img").first();
                name = clean(a.attr("title")) || (img ? clean(img.attr("alt")) : "");
                cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
                duration = clean(item.select(".durations").first().text());
                if (!name || seen[link] || !/^https?:\/\/www\.javbangers\.com\/video\/[0-9]+\//.test(link)) continue;
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "", tag: duration});
            }
        }
        if (SITE_ID === "xxxfiles" || SITE_ID === "pornid" || SITE_ID === "sexvid" || SITE_ID === "javbangers") {
            var pages = doc.select(".pagination a[href], .pagination a[data-action]"), hasNext = false;
            for (i = 0; i < pages.size(); i++) {
                var label = clean(pages.get(i).text()), href = pages.get(i).attr("href") || "";
                if (/^next$/i.test(label) || /^next page/i.test(label)) { hasNext = true; break; }
                if (SITE_ID === "javbangers" && /^[0-9]+$/.test(label) && parseInt(label, 10) > pageNo) { hasNext = true; break; }
                if (SITE_ID !== "javbangers" && (href === "/" + String(pageNo + 1) + "/" || new RegExp("/" + (pageNo + 1) + "/?$").test(href) && /^[0-9]+$/.test(label) && parseInt(label, 10) === pageNo + 1)) { hasNext = true; break; }
            }
            nextUrl = hasNext ? String(pageNo + 1) : "";
        }
        return Response.success(items, nextUrl);
    } catch (error) {
        return Response.error("Lỗi " + SITE_ID + ": " + String(error));
    }
}
