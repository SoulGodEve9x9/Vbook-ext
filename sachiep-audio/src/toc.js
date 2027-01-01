load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    let fm = html.match(/data-folder="([^"]+)"/);
    if (!fm) return Response.error("No audio folder on page");
    let bm = html.match(/data-bucket="([^"]+)"/);
    let bucket = bm ? bm[1] : "sachiep-audio";
    let vm = html.match(/data-vip-from-episode="(\d+)"/);
    let vipFrom = vm ? parseInt(vm[1]) : 10;
    let listUrl = "https://backblaze-audio-player-api.proxy-nghetruyen.workers.dev/?action=list&bucket=" + encodeURIComponent(bucket) + "&folder=" + encodeURIComponent(fm[1]);
    let r2 = fetch(listUrl, { headers: { "Referer": url } });
    if (!r2.ok) return Response.error("List HTTP " + r2.status);
    let data = r2.json();
    let files = (data && data.files) || [];
    let audios = [];
    for (let i = 0; i < files.length; i++) {
        let n = files[i].name || "";
        if (/\.(mp3|ogg|m4a)$/i.test(n)) audios.push(n);
    }
    audios.sort();
    let items = [];
    for (let i = 0; i < audios.length && i < vipFrom - 1; i++) {
        let fileUrl = "https://cdn-proxy.proxy-nghetruyen.workers.dev/" + bucket + "/" + encodeURI(audios[i]);
        let title = audios[i].split("/").pop().replace(/\.[^.]+$/, "");
        items.push({ name: title, url: fileUrl, description: "", lock: false, pay: false });
    }
    if (items.length === 0) return Response.error("No free episodes");
    return Response.success(items);
}
