function mfHistorySummary(){
    var hist=[];
    try {hist=JSON.parse(cacheStorage.getItem("mf.elapsed.history.1")||"[]");}catch(ignored){}
    if(!Array.isArray(hist) || !hist.length)return "";
    var values=[],i;
    for(i=0;i<hist.length;i++)if(hist[i] && typeof hist[i].elapsed==="number")values.push(hist[i].elapsed);
    if(!values.length)return "";
    values.sort(function(a,b){return a-b;});
    var median=values[Math.floor((values.length-1)/2)];
    var p90=values[Math.min(values.length-1,Math.ceil(0.9*values.length)-1)];
    return "Lịch sử "+values.length+" lượt · tổng lượt trung vị "+median+" ms · p90 "+p90+" ms.";
}
function execute() {
    if(typeof mf_log_time!=="undefined" && String(mf_log_time)==="false")
        return Response.success("Bật Đo thời gian gửi rồi dịch một đoạn mới để xem kết quả.");
    var r;
    try {r=JSON.parse(cacheStorage.getItem("mf.review.1")||"null");}catch(ignore){}
    if(!r || r.version!==25)return Response.success("Chưa có số liệu v25. Mở một chương Trung–Việt chưa lưu bản dịch hoặc tải lại chương.");
    var rows=[new Date(r.at).toLocaleString()+" · v25"];
    var modes={turbo:"Siêu tốc",smart:"Thông minh",auto:"Thông minh",full:"Chất lượng tối đa",han:"Chỉ dòng còn chữ Trung",off:"Tắt trau chuốt"};
    rows.push("Chế độ dịch · "+(modes[r.mode]||r.mode||"không rõ"));
    if(r.inputChars)rows.push("Đoạn nguồn "+r.inputChars+" ký tự"+(r.inputLines?" · "+r.inputLines+" dòng":"")+".");
    if(r.promptWarning)rows.push("⚠ "+r.promptWarning);
    if(r.learningHeld)rows.push("Đã tạm dừng lượt tự học bộ nhớ cho đoạn này.");
    if(r.learningOn)rows.push("Bật tự học bộ nhớ. Bước này có thể gọi ChatGPT riêng.");
    var phase={busy:"Đang chờ phiên bận.",open:"Đã mở WebView.",ready:"WebView đã sẵn sàng.",
        session:"Đã bắt đầu mở phiên. Chưa ghi nhận lệnh gửi nội dung.",
        prompt:"Đã ghi nhận lệnh gửi. Chưa nhận được bản dịch hợp lệ."};
    var cause={auth:"Kiểm tra đăng nhập ChatGPT trong vBook.",quota:"ChatGPT báo giới hạn lượt dùng.",
        network:"Gặp lỗi kết nối.",timeout:"Quá thời gian chờ.",empty:"Phản hồi trống."};
    if(r.status==="first"){
        rows.push("Chưa nhận được bản dịch đầu. Đã bỏ qua hậu sửa.");
        rows.push(phase[r.phase]||"Chưa xác định được bước gửi.");
        if(cause[r.cause])rows.push(cause[r.cause]);
        rows.push("Mốc gửi ước tính theo WebView. Chưa xác nhận máy chủ đã nhận lệnh.");
    } else {
        rows.push("Đã nhận bản dịch đầu sau "+r.baseMs+" ms.");
        if(r.link==="present")rows.push("Truyện có liên kết phiên ChatGPT trên máy.");
        if(r.link==="absent")rows.push("Chưa thấy liên kết phiên của truyện trên máy.");
        if(r.linked)rows.push("Hậu sửa dùng ID phiên của truyện trong "+r.linked+" lượt. ChatGPT trả về cùng ID trong "+r.confirmed+" lượt.");
        if(r.changed)rows.push("ChatGPT trả về ID mới. Các bước còn lại trong đoạn này tiếp tục theo phiên mới.");
        if(!r.keep && r.temporary)rows.push("Giữ side chat đang tắt. Đã yêu cầu dọn "+r.disposed+" trong "+r.temporary+" phiên hậu sửa tạm.");
        var why={missing:"Chưa có ID phiên của truyện.",busy:"Một lượt dịch khác đang dùng phiên của truyện.",
            moved:"Phiên của truyện đã đổi trong lúc hậu sửa.",
            format:"Không nhận diện được lệnh mở phiên."};
        if(r.skip)rows.push((why[r.skip]||"Chưa xác định được phiên.")+" Đã bỏ qua lượt hậu sửa để tránh tạo thêm chat.");
        if(r.prefaces)rows.push("Đã lọc "+r.prefaces+" lời dẫn của ChatGPT trước nội dung.");
        if(r.meta)rows.push("Đã lọc ghi chú tự sửa của ChatGPT.");
        if(r.quality){
            var q=r.quality;
            rows.push("Đối chiếu trên máy · "+r.localMs+" ms");
            if(r.restored)rows.push("Đã khôi phục "+r.restored+" lượt lặp bị thiếu.");
            if(r.alignedEcho)rows.push("Đã sửa dấu câu ở "+r.alignedEcho+" cụm lặp.");
            if(r.localNotes)rows.push("Đã lọc "+r.localNotes+" ghi chú biên tập.");
            if(r.headings)rows.push("Đã sửa số chương theo nguyên tác.");
            if(q.merged)rows.push("Đã đối chiếu các dòng gộp theo ranh giới câu.");
            if(q.alignment)rows.push("Bản gốc có "+q.alignment[0]+" dòng, bản dịch có "+q.alignment[1]+". Chưa ghép chắc chắn từng dòng.");
            if(q.skipped)rows.push("Chưa kiểm tra được toàn bộ đoạn.");
            var labels={missing:"Có thể thiếu câu hoặc đoạn",number:"Kiểm tra số liệu",name:"Tên khác bảng tên",negative:"Có thể thiếu phủ định",grammar:"Kiểm tra câu cụt, trật tự từ hoặc trợ từ",note:"Có thể còn lời biên tập"};
            var any=false;
            Object.keys(labels).forEach(function(k){
                var f=q[k];if(!f)return;
                if(!any)rows.push("Gợi ý rà soát trong đoạn vừa dịch, tính từ dòng có chữ đầu tiên");
                any=true;
                rows.push(labels[k]+(f.rows.length?" · dòng "+f.rows.join(", ")+(f.n>f.rows.length?" và "+(f.n-f.rows.length)+" dòng khác":""):" · chưa xác định dòng"));
            });
        }
        if(r.savedRepeats)rows.push("Đã giữ "+r.savedRepeats+" cụm lặp theo nguyên tác hoặc vì chưa đủ căn cứ để rút gọn.");
        if(r.inlineRows)rows.push("Đã sửa lỗi trong câu trên máy ở "+r.inlineRows+" dòng.");
        if(r.duplicate)rows.push("Đã bỏ bản lặp. Số dòng lấy từ bản sửa hợp lệ "+r.recovered+".");
        if(r.status==="guard")rows.push(r.preambleOnly?"ChatGPT chỉ gửi lời dẫn, chưa có nội dung chương.":"Bản dịch lẫn ghi chú và thiếu đoạn. Hãy tải lại chương.");
        else if(r.status==="local")rows.push("Đã khôi phục đoạn bị ghi chú chen ngang trên máy. Không gửi lại để hậu sửa.");
        else if(!r.on)rows.push(r.retry?"Tự sửa do bộ dịch gốc xử lý. Trau chuốt đang tắt.":"Đã tắt tự sửa và trau chuốt.");
        else {
            if(r.mode==="turbo")rows.push("Chỉ dịch và trau chuốt ở lượt đầu. Hậu kiểm trên máy, không gọi lại ChatGPT.");
            if(r.triggers){
                var hints={han:"chữ Trung",negative:"phủ định",number:"số liệu",missing:"thiếu ý",name:"bảng tên",grammar:"câu cụt",note:"lời biên tập"};
                rows.push("Lý do cần soát · "+Object.keys(hints).filter(function(k){return r.triggers[k];}).map(function(k){return hints[k]+" ("+r.triggers[k]+")";}).join(", "));
            }
            if(r.unlocated)rows.push("Có nghi vấn chưa xác định được dòng. Đã giữ phần này để tránh ghép sai.");
            if(r.byName)rows.push("Đã dùng bảng tên hoặc cụm từ của truyện cho "+r.byName+" cụm.");
            if(r.auditFailed)rows.push("Không kiểm tra được hết các dòng, ưu tiên chữ Trung còn sót.");
            if(r.before)rows.push("Còn "+r.before+" cụm chữ Trung sau bản dịch đầu. ChatGPT sửa "+r.fixed+" cụm, QT sửa "+r.qt+" cụm.");
            if(r.byRule)rows.push("Đã sửa theo ngữ cảnh trên máy "+r.byRule+" cụm.");
            if(r.left && (r.capped || r.qtError || r.qtMiss))rows.push("QT chưa dịch được một số cụm. Kiểm tra từ điển QT trong vBook.");
            if(r.leftIds && r.leftIds.length)rows.push("Còn chữ Trung ở dòng "+r.leftIds.join(", ")+(r.left>r.leftIds.length?" và "+(r.left-r.leftIds.length)+" dòng khác.":"."));
            if(!r.requested && r.status==="clean")rows.push("Không phát hiện dòng cần gửi. Đã bỏ qua lượt hậu sửa.");
            var summary={clean:"",failed:"Trau chuốt bị gián đoạn. Đã giữ bản gần nhất.",
                invalid:"Phản hồi sai định dạng. Đã giữ bản gần nhất.",
                limit:"Vượt giới hạn trau chuốt. Đã giữ bản gần nhất.",
                partial:"Đã giữ các đề xuất đạt kiểm tra.",done:"Đã trau chuốt xong."};
            if(r.requested && !r.skip)rows.push("Lượt hậu sửa · "+r.sent+" dòng · "+r.ms+" ms",
                "Đã thay "+r.applied+" dòng · Từ chối "+r.rejected+" đề xuất.");
            if(summary[r.status] && !r.skip)rows.push(summary[r.status]);
        }
        if(r.status!=="guard")rows.push(r.on?"Dòng có chữ Trung trước và sau hậu sửa "+r.han+" → "+r.left:"Số dòng còn chữ Trung "+r.left);
    }
    rows.push("Tổng "+(r.total||0)+" ms cho đoạn vBook vừa gửi. Một chương có thể gồm nhiều đoạn.");
    var history=mfHistorySummary();
    if(history)rows.push(history);
    return Response.success(rows.join("\n"));
}
