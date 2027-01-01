function mfPercentile(values,p){
    if(!values.length)return 0;
    var sorted=values.slice().sort(function(a,b){return a-b;});
    var at=Math.min(sorted.length-1,Math.max(0,Math.ceil(p/100*sorted.length)-1));
    return sorted[at];
}
function mfHistoryRows(){
    var hist=[];
    try {hist=JSON.parse(cacheStorage.getItem("mf.elapsed.history.1")||"[]");}catch(ignored){}
    if(!Array.isArray(hist) || !hist.length)return [];
    var rows=[],elapsed=[],prompt=[],chars=0,ok=0,local=0,i,e;
    for(i=0;i<hist.length;i++){
        e=hist[i];if(!e || typeof e.elapsed!=="number")continue;
        elapsed.push(e.elapsed);
        if(typeof e.prompt==="number" && e.prompt>=0)prompt.push(e.prompt);
        chars+=e.chars||0;if(e.ok)ok++;if(e.page==="local")local++;
    }
    if(!elapsed.length)return [];
    rows.push("Lịch sử "+elapsed.length+" lượt gần nhất · hoàn thành "+ok+" · trang cục bộ "+local);
    rows.push("Tổng lượt: trung vị "+mfPercentile(elapsed,50)+" ms · p90 "+mfPercentile(elapsed,90)+" ms");
    if(prompt.length)rows.push("Đến lệnh gửi: trung vị "+mfPercentile(prompt,50)+" ms · p90 "+mfPercentile(prompt,90)+" ms");
    if(chars>0){
        var total=0;for(i=0;i<elapsed.length;i++)total+=elapsed[i];
        rows.push("Trung bình "+Math.round(total*1000/chars)+" ms cho mỗi 1.000 ký tự nguồn ("+chars+" ký tự đã đo).");
    }
    return rows;
}
function execute() {
    if (typeof mf_log_time !== "undefined" && String(mf_log_time) === "false") {
        return Response.success("Đo thời gian đang tắt. Bật lại và thử một lượt mới.");
    }
    var r;
    try { r = JSON.parse(cacheStorage.getItem("mf.elapsed.1") || "null"); } catch (ignored) {}
    var rows=mfHistoryRows();
    if (!r || typeof r.elapsed !== "number") {
        return Response.success(rows.length?rows.join("\n"):"Chưa có số đo. Hãy mở một chương chưa dịch hoặc gửi một tin nhắn với ChatGPT.");
    }
    var page = r.page === "local" ? "WebView cục bộ" :
        r.page === "fallback" ? "Đã quay về WebView gốc" : "WebView gốc";
    var out = [new Date(r.start).toLocaleString(), (r.fast ? "Gửi nhanh" : "Nhịp chờ gốc") + " · " + page];
    out.push(r.prompt >= 0 ? "Đến lệnh gửi trong WebView ≈ " + r.prompt + " ms" : "Chưa ghi nhận lệnh gửi trong WebView.");
    if (r.busy > 0) out.push("Chờ phiên bận " + r.busy + " ms");
    if (r.guard > 0) out.push("Xác nhận quyền gửi " + r.guard + " ms");
    if (r.ready >= 0 && r.opened >= 0) out.push("Mở trang " + (r.ready-r.opened) + " ms");
    if (r.session >= 0 && r.prompt >= r.session) out.push("Chuẩn bị phiên " + (r.prompt-r.session) + " ms");
    out.push("Tổng lượt " + r.elapsed + " ms · " + (r.ok ? "Hoàn thành" : "Chưa hoàn thành"));
    out=out.concat(rows);
    out.push("Tính từ lúc vBook gọi tiện ích. Mốc gửi ước tính theo thứ tự gọi WebView, chưa xác nhận thời điểm máy chủ nhận lệnh.");
    return Response.success(out.join("\n"));
}
