load('config.js');
function execute(query, page) {
    query = query || "";
    let pageNum = parseInt(page) || 1;
    let url;
    if (query && query.length >= 2 && query.indexOf("/") !== 0 && query.indexOf("http") !== 0) {
        url = API + "/search/" + encodeURIComponent(query) + "?order=create_date&sort=desc&page=" + pageNum + "&pageSize=20&subtitle=0";
    } else {
        url = API + "/works?order=create_date&sort=desc&page=" + pageNum + "&pageSize=20&subtitle=0";
    }
    let response = fetch(url, { headers: { "Referer": BASE_URL + "/" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let data = response.json();
    let works = data.works || [];
    let out = [];
    for (let i = 0; i < works.length; i++) out.push(itemOf(works[i]));
    let next = works.length >= 20 ? String(pageNum + 1) : "";
    return Response.success(out, next);
}
