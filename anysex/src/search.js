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
        var q = encodeURIComponent(query), url, doc, items = [], seen = {}, nextUrl = "", hasNext = false, nodes, i, box, a, img, link, name, cover, duration, text;
        if (SITE_ID === "anysex") {
            url = BASE_URL + "/search/" + (pageNo > 1 ? pageNo + "/" : "") + "?q=" + q;
            doc = getDoc(url);
            nodes = doc.select("div.item a.popfire[href*='/video/']");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i);
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/anysex\.com\/video\/[0-9]+\//.test(link) || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("src") || img.attr("data-src"), url) : "";
                text = clean(a.text());
                duration = durationOf(text);
                var qualityMatch = text.match(/^([0-9]{3,4}p)/);
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: [qualityMatch ? qualityMatch[1] : "", duration ? "Thời lượng: " + duration : ""].filter(function (x) { return !!x; }).join(" · "), tag: qualityMatch ? qualityMatch[1] : duration});
            }
            hasNext = pagerNext(doc, "/search/" + (pageNo + 1) + "/", pageNo);
            nextUrl = hasNext ? String(pageNo + 1) : "";
        } else if (SITE_ID === "3movs") {
            url = BASE_URL + "/search_videos/?q=" + q + (pageNo > 1 ? "&from_videos=" + pageNo + "&from_albums=" + pageNo : "");
            doc = getDoc(url);
            nodes = doc.select("#list_videos_videos_list_search_result_items div.item");
            for (i = 0; i < nodes.size(); i++) {
                box = nodes.get(i);
                a = box.select("a.wrap_image[href]").first();
                if (!a) continue;
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/www\.3movs\.com\/videos\/[0-9]+\//.test(link) || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("data-src") || img.attr("data-original") || img.attr("src"), url) : "";
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            var pageLinks = doc.select(".pagination a[data-parameters]");
            for (i = 0; i < pageLinks.size(); i++) {
                var label = clean(pageLinks.get(i).text());
                if (/^[0-9]+$/.test(label) && parseInt(label, 10) > pageNo) { hasNext = true; break; }
            }
            nextUrl = hasNext ? String(pageNo + 1) : "";
        } else if (SITE_ID === "momvids") {
            url = BASE_URL + (pageNo > 1 ? "/search/" + pageNo + "/" : "/search/?q=" + q);
            doc = getDoc(url);
            nodes = doc.select("div.item.thumb");
            for (i = 0; i < nodes.size(); i++) {
                box = nodes.get(i);
                a = box.select("a.th[href*='/videos/']").first();
                if (!a) continue;
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/www\.momvids\.com\/videos\/[0-9]+\//.test(link) || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("src") || img.attr("data-src"), url) : "";
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            hasNext = pagerNext(doc, "/search/" + (pageNo + 1) + "/", pageNo);
            nextUrl = hasNext ? String(pageNo + 1) : "";
        } else if (SITE_ID === "porn4fans") {
            url = BASE_URL + "/search/?q=" + q + (pageNo > 1 ? "&from_videos=" + pageNo + "&from_albums=" + pageNo : "");
            doc = getDoc(url);
            nodes = doc.select("div.item a.img-wrap.video[href*='/video/']");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i);
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/www\.porn4fans\.com\/video\/[0-9]+\//.test(link) || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("src") || img.attr("data-src"), url) : "";
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            pageLinks = doc.select(".pagination a[data-parameters]");
            for (i = 0; i < pageLinks.size(); i++) {
                label = clean(pageLinks.get(i).text());
                if (/^[0-9]+$/.test(label) && parseInt(label, 10) > pageNo) { hasNext = true; break; }
            }
            nextUrl = hasNext ? String(pageNo + 1) : "";
        } else if (SITE_ID === "porngem") {
            url = BASE_URL + "/search/?q=" + q + (pageNo > 1 ? "&from_videos=" + pageNo + "&from_albums=" + pageNo : "");
            doc = getDoc(url);
            nodes = doc.select("#list_videos_videos_list_search_result_items div.grid-item");
            for (i = 0; i < nodes.size(); i++) {
                box = nodes.get(i);
                a = box.select("a[href*='/videos/']").first();
                if (!a) continue;
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/www\.porngem\.com\/videos\/[^/]+\//.test(link) || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
                duration = durationOf(box.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            pageLinks = doc.select(".pagination a[data-parameters]");
            for (i = 0; i < pageLinks.size(); i++) {
                label = clean(pageLinks.get(i).text());
                if (/^[0-9]+$/.test(label) && parseInt(label, 10) > pageNo) { hasNext = true; break; }
            }
            nextUrl = hasNext ? String(pageNo + 1) : "";
        } else if (SITE_ID === "porndroids") {
            url = BASE_URL + "/search/?page=" + pageNo + "&q=" + q + "&bus=normal";
            doc = getDoc(url);
            nodes = doc.select("li.grid__item--video-thumb");
            for (i = 0; i < nodes.size(); i++) {
                box = nodes.get(i);
                a = box.select("a[href*='/video/']").first();
                if (!a) continue;
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/www\.porndroids\.com\/video\/[^/]+\//.test(link) || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            hasNext = pagerNext(doc, "page=" + (pageNo + 1), pageNo);
            nextUrl = hasNext ? String(pageNo + 1) : "";
        } else if (SITE_ID === "pornmaturetube") {
            url = pageNo > 1 ? BASE_URL + "/vi/look-mature/" + q + "/page/" + pageNo + "/" : BASE_URL + "/vi/look-mature/?q=" + q + "&type=look-mature";
            doc = getDoc(url);
            nodes = doc.select("div.thumb a.thumb-image[href]");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i);
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/pornmaturetube\.com\/vi\/[^/]+\//.test(link) || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            hasNext = pagerNext(doc, "/page/" + (pageNo + 1) + "/", pageNo);
            nextUrl = hasNext ? String(pageNo + 1) : "";
        }
        return Response.success(items, nextUrl);
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}

function pagerNext(doc, marker, pageNo) {
    var links = doc.select(".pagination a[href], .paginator a[href]");
    for (var i = 0; i < links.size(); i++) {
        var label = clean(links.get(i).text()), href = String(links.get(i).attr("href") || "");
        if (/^next$/i.test(label) || href.indexOf(marker) >= 0) return true;
        if (/^[0-9]+$/.test(label) && parseInt(label, 10) === pageNo + 1) return true;
    }
    return false;
}
