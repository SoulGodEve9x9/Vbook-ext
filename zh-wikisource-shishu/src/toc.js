load('config.js');
function execute(url) {
    let title = titleOf(url);
    let out = [{ name: TOC_NAME, url: linkOf(title), description: "", lock: false, pay: false }];
    let data = api({ action: "parse", format: "json", page: title, prop: "sections", redirects: "1" });
    if (data && data.parse && data.parse.sections) {
        data.parse.sections.forEach(function (s) {
            if (parseInt(s.level) <= 3 && out.length < 120) {
                let name = cleanText(s.line.replace(/<[^>]+>/g, ""));
                if (name) out.push({
                    name: name, url: linkOf(title) + "?sec=" + s.index,
                    description: "", lock: false, pay: false
                });
            }
        });
    }
    return Response.success(out);
}
