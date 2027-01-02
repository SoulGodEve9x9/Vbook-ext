load('config.js');
// Genre tabs = real subcategories of the main Nifty sections, parsed live.
function execute() {
    var sections = [["Gay", "/nifty/gay/"], ["Lesbian", "/nifty/lesbian/"], ["Bisexual", "/nifty/bisexual/"], ["Transgender", "/nifty/transgender/"]];
    var genres = [], seen = {};
    for (var s = 0; s < sections.length; s++) {
        try {
            var doc = getDoc(BASE_URL + sections[s][1]);
            var links = doc.select("a[href]");
            var re = new RegExp("^" + sections[s][1] + "[^/]+/$");
            for (var i = 0; i < links.size() && genres.length < 80; i++) {
                var a = links.get(i), href = String(a.attr("href") || "");
                var label = clean(a.text());
                if (!re.test(href) || seen[href] || !label || label.length > 40) continue;
                seen[href] = true;
                genres.push({title: sections[s][0] + " · " + label, input: href, script: "search.js"});
            }
        } catch (error) {}
    }
    if (genres.length >= 5) return Response.success(genres);
    return Response.success(HOME_TABS.map(function (t) { return {title: t[0], input: t[1], script: "search.js"}; }));
}
