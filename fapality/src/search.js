load('config.js');

function execute(query, page) {
    query = clean(query);
    if (!query) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    if (query.charAt(0) === "/") {
        try {
            var lurl = BASE_URL + query.replace("{page}", String(pageNo));
            var ldoc = getDoc(lurl), litems = parseListing(ldoc, lurl);
            return Response.success(litems, listingNext(ldoc, pageNo, litems) ? String(pageNo + 1) : "");
        } catch (error) {
            return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
        }
    }
    try {
        var q = encodeURIComponent(query), url, doc, items = [], seen = {}, nodes, i, a, img, link, name, cover, duration, label;
        if (SITE_ID === "pornbimbo") {
            url = BASE_URL + "/search/?q=" + q + (pageNo > 1 ? "&from_videos=" + pageNo : "");
            doc = getDoc(url);
            nodes = doc.select("a[href*='/video/']");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i); img = a.select("img").first();
                if (!img) continue;
                link = absolute(a.attr("href"), url);
                if (!/^https?:\/\/(www\.)?pornbimbo\.com\/video\/[0-9]+\//.test(link) || seen[link]) continue;
                name = clean(img.attr("alt")) || clean(a.attr("title"));
                if (!name) continue;
                cover = absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url);
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            var pageLinks = doc.select(".pagination a[data-parameters]");
            for (i = 0; i < pageLinks.size(); i++) {
                label = clean(pageLinks.get(i).text());
                if (/^[0-9]+$/.test(label) && parseInt(label, 10) > pageNo) { return Response.success(items, String(pageNo + 1)); }
            }
            return Response.success(items, "");
        }
        if (SITE_ID === "babestube") {
            url = BASE_URL + "/search/?q=" + q + (pageNo > 1 ? "&from_videos=" + pageNo + "&from_albums=" + pageNo : "");
            doc = getDoc(url);
            nodes = doc.select("a.th[href*='/videos/']");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i);
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/www\.babestube\.com\/videos\/[0-9]+\//.test(link) || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            pageLinks = doc.select(".pagination a[data-parameters]");
            for (i = 0; i < pageLinks.size(); i++) {
                label = clean(pageLinks.get(i).text());
                if (/^[0-9]+$/.test(label) && parseInt(label, 10) > pageNo) { return Response.success(items, String(pageNo + 1)); }
            }
            return Response.success(items, "");
        }
        if (SITE_ID === "anyporn") {
            url = BASE_URL + "/search/?q=" + q + (pageNo > 1 ? "&from_videos=" + pageNo + "&from_albums=" + pageNo : "");
            doc = getDoc(url);
            nodes = doc.select("a[href]");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i); img = a.select("img").first();
                if (!img) continue;
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/anyporn\.com\/[0-9]+\/?$/.test(link) || seen[link]) continue;
                name = clean(img.attr("alt")) || clean(a.attr("title"));
                if (!name) continue;
                cover = absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url);
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            pageLinks = doc.select(".pagination a[data-parameters]");
            for (i = 0; i < pageLinks.size(); i++) {
                label = clean(pageLinks.get(i).text());
                if (/^[0-9]+$/.test(label) && parseInt(label, 10) > pageNo) { return Response.success(items, String(pageNo + 1)); }
            }
            return Response.success(items, "");
        }
        if (SITE_ID === "pornrewind") {
            url = BASE_URL + "/search/" + q + (pageNo > 1 ? "?page=" + pageNo : "");
            doc = getDoc(url);
            nodes = doc.select("a.thumb[href*='/videos/']");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i);
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/www\.pornrewind\.com\/videos\/[0-9]+\//.test(link) || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            return Response.success(items, hasPager(doc, pageNo, "page=" + (pageNo + 1)) ? String(pageNo + 1) : "");
        }
        if (SITE_ID === "tubewolf" || SITE_ID === "fapality") {
            url = BASE_URL + "/search/" + (pageNo > 1 ? pageNo + "/" : "") + "?q=" + q;
            doc = getDoc(url);
            nodes = doc.select("a.kt_imgrc[href]");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i);
                link = absolute(a.attr("href"), url);
                var valid = SITE_ID === "tubewolf" ? /^https:\/\/www\.tubewolf\.com\/movies\/[^/]+\//.test(link) : /^https:\/\/fapality\.com\/[0-9]+\/?$/.test(link);
                if (!valid || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            return Response.success(items, hasPager(doc, pageNo, "/search/" + (pageNo + 1) + "/") ? String(pageNo + 1) : "");
        }
        if (SITE_ID === "pornvibe") {
            url = BASE_URL + "/search?q=" + q + (pageNo > 1 ? "&page=" + pageNo : "");
            doc = getDoc(url);
            nodes = doc.select("a[href]");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i); img = a.select("img").first();
                if (!img) continue;
                var thumb = String(img.attr("data-original") || img.attr("data-src") || img.attr("src") || "");
                if (thumb.indexOf("/storage/thumbnails/") < 0) continue;
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/www\.pornvibe\.org\/[a-z0-9-]+\/?$/.test(link) || seen[link]) continue;
                name = clean(img.attr("alt")) || clean(a.attr("title"));
                if (!name) continue;
                cover = absolute(thumb, url);
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            return Response.success(items, hasPager(doc, pageNo, "page=" + (pageNo + 1)) ? String(pageNo + 1) : "");
        }
        if (SITE_ID === "sexu") {
            url = BASE_URL + "/tag/" + q + (pageNo > 1 ? "?page=" + pageNo : "");
            doc = getDoc(url);
            nodes = doc.select("a.item__main[href]");
            for (i = 0; i < nodes.size(); i++) {
                a = nodes.get(i);
                link = absolute(a.attr("href"), url);
                if (!/^https:\/\/sexu\.com\/[0-9]+\/?$/.test(link) || seen[link]) continue;
                img = a.select("img").first();
                name = img ? clean(img.attr("alt")) : "";
                if (!name) name = clean(a.attr("title"));
                if (!name) continue;
                cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
                duration = durationOf(a.text());
                seen[link] = true;
                items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
            }
            return Response.success(items, hasPager(doc, pageNo, "page=" + (pageNo + 1)) ? String(pageNo + 1) : "");
        }
        return Response.error("Site chưa cấu hình: " + SITE_ID);
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}

function hasPager(doc, pageNo, marker) {
    var links = doc.select(".pagination a[href], .paginator a[href], a[rel=next][href]");
    for (var i = 0; i < links.size(); i++) {
        var href = String(links.get(i).attr("href") || ""), label = clean(links.get(i).text());
        if (href.indexOf(marker) >= 0) return true;
        if (/^[0-9]+$/.test(label) && parseInt(label, 10) === pageNo + 1) return true;
    }
    return false;
}
