// A provider status line can become the reader's chapter title. Match
// only an unquoted, first-person announcement about the translation task.
var mfSpeechStart=/^(?:tôi|mình|tớ|ta|tôi xin|mình xin)\s+(?:(?:sẽ|cần|phải|xin phép)\s+)?(?:đọc|xem|kiểm tra|rà soát|tham khảo|tra cứu|mở|ôn)\s+(?:lại\s+)?(?:các\s+)?(?:hướng dẫn|chỉ dẫn|quy tắc|quy trình|kỹ năng|tài liệu)\s+(?:(?:về|và|của|kỹ năng|cho việc|văn phong|cách)\s+){0,3}(?:biên\s+)?dịch(?: thuật| truyện| tiểu thuyết)?(?: hiện hành| đang áp dụng| hiện tại| trước đó| đã lưu| mới nhất| một lần nữa){0,2},?\s+(?:trước khi|rồi mới|rồi|sau đó mới)\s+(?:(?:bắt đầu|tiến hành|tiếp tục)\s+)?(?:dịch|chuyển ngữ)(?: (?:chương|phần|đoạn|văn bản)(?: này| sau| tiếp theo| \d+)?)?[.!…:。]+/i;
var mfSpeechEn=/^I(?:'ll|’ll| will| need to| must)\s+(?:first\s+)?(?:re-?read|review|check|read|consult) (?:the )?(?:current |latest )?translation (?:skill |style )?(?:instructions|guidelines|guide|rules) before translating (?:this|the) (?:chapter|passage|text)[.!:]+/i;
// v24: looser Vietnamese variants — "Tôi sẽ kiểm tra lại hướng dẫn dịch
// trước.", "Để tôi xem lại quy tắc dịch thuật đã.", "Mình đọc lại chỉ
// dẫn một chút rồi dịch nhé." Still first-person + guidance + dịch.
var mfSpeechLoose=/^(?:để\s+|cho\s+)?(?:tôi|mình|tớ|ta)\s+(?:(?:sẽ|cần|phải|xin phép|muốn)\s+)?(?:đọc|xem|kiểm tra|rà soát|tham khảo|tra cứu|mở|ôn|nắm)\s+(?:lại\s+)?(?:các\s+)?(?:hướng dẫn|chỉ dẫn|quy tắc|quy trình|kỹ năng|tài liệu)(?:\s+(?:về|và|của|cho việc|văn phong|cách))?\s*(?:(?:biên\s+)?dịch(?:\s+thuật|\s+truyện|\s+tiểu thuyết)?)?(?:\s+(?:hiện hành|đang áp dụng|hiện tại|trước đó|đã lưu|mới nhất|một lần nữa))*\s*(?:một chút|một lượt|trước|đã|nhé|nào)?\s*(?:,?\s*(?:trước khi|rồi mới|rồi|sau đó mới)\s+(?:(?:bắt đầu|tiến hành|tiếp tục)\s+)?(?:dịch|chuyển ngữ)(?:\s+(?:chương|phần|đoạn|văn bản)(?:\s+này|\s+sau|\s+tiếp theo|\s+\d+)?)?(?:\s+(?:nhé|đã|nào))?)?\s*[.!…:。]+/i;
var mfLeadHint=/(?:hướng dẫn|chỉ dẫn|quy tắc|quy trình|kỹ năng|tài liệu|dịch thuật|before translating)/i;
function mfAuthoredLead(src) {
    return mfLeadHint.test(src) ||
        /(?:翻[译譯]|[译譯]文|[译譯]者|[译譯]本).{0,44}(?:指南|技巧|技能|要求|规则|規則|指[导導]|說明|说明|教[程學学])|(?:指南|技巧|技能|要求|规则|規則|指[导導]|说明|說明|阅读|閱讀|重读|重讀|查看).{0,44}(?:翻[译譯]|[译譯]文|[译譯]者|[译譯]本)/.test(src);
}
function mfLeadMatch(body) {
    if(!mfLeadHint.test(body))return null;
    var line=body.replace(/^[\ufeff\u200b\s]*/,"");
    var prefix=/^(?:#{1,6}[ \t]+)?(?:\*\*|__|<(?:b|strong|em|i)>|[ \t])*/i.exec(line)[0];
    var rest=line.slice(prefix.length), match=mfSpeechStart.exec(rest)||mfSpeechLoose.exec(rest)||mfSpeechEn.exec(rest);
    if(!match)return null;
    var tail=rest.slice(match[0].length).replace(/^(?:\*\*|__|<\/(?:b|strong|em|i)>|[ \t])*/i,"");
    return {tail:tail,used:body.length-tail.length};
}
function mfChapterMark(value) {
    return /^(?:#+\s*|\*\*|<[^>]+>|\s)*(?:chương|hồi|quyển|chapter)\s*(?:thứ\s+)?[0-9IVXLCDM]+(?:$|[\s.、:：,–—\-【(])/i.test(value);
}
function mfRemoveLead(raw,text,s) {
    if(!mfLeadHint.test(text) || mfAuthoredLead(raw))return text;
    var rows=mfLines(text),source=mfLines(raw),ranges=[],out=[],pos=0,code=false,fenced=mfFenceRows(rows);
    for(var i=0;i<rows.length;i++) {
        var row=rows[i], body=row.body;
        if(fenced[i])continue;
        if(/<(?:pre|code|script|style)\b/i.test(body) && mfHasClosingTag(rows,i))code=true;
        if(code){if(/<\/(?:pre|code|script|style)>/i.test(body))code=false;continue;}
        var match=mfLeadMatch(body);
        if(!match)continue;
        var next=match.tail || (i+1<rows.length?rows[i+1].body:"");
        var title=mfChapterMark(next);
        if(match.tail && !title)continue;
        if(!title && i!==0)continue;
        if(!match.tail && rows.length===1) {
            s.preambleOnly=true;s.unsafe=true;return "";
        }
        // Keep ordinary prose and dialogue even if a character is a translator.
        if(!title && rows.length<=source.length)continue;
        if(i>0 && !match.tail && rows.length<=source.length)continue;
        var start=row.start,end=start+match.used;
        if(!match.tail) {
            var lead=text.slice(pos,start),tail=text.slice(end);
            var opening=/<(h[1-6]|p|li|div)\b[^<>]*>\s*$/i.exec(lead);
            if(opening) {
                var closing=new RegExp("^\\s*</"+opening[1]+">","i").exec(tail);
                if(!closing)continue;
                start-=opening[0].length;end+=closing[0].length;
            }
            end+=/^(?:[\s\ufeff\u200b]|<br\s*\/?>)*/i.exec(text.slice(end))[0].length;
        }
        if(!i && !text.slice(0,start).trim())start=0;
        if(start<pos || end<=start)continue;
        out.push(text.slice(pos,start));pos=end;
        ranges.push({start:start,end:end,delta:start-end});
    }
    if(!ranges.length)return text;
    out.push(text.slice(pos));
    var clean=out.join("");
    if(!mfVisible(clean).trim()){s.preambleOnly=true;s.unsafe=true;return "";}
    s.leadMoves=ranges;s.prefaces=ranges.length;
    return clean;
}
function mfTitleResponse(first,text,from,to,source,model) {
    // Some readers translate the title separately. Do not activate chat,
    // post-editing or extra retries here, or change non-chapter responses.
    if(!/^(?:chapterTitle|chapterName|chapterLabel)$/i.test(String(source||"")) ||
        !mfIsChapter(text,from,to,"chapterContent",model))return first;
    var r=mfResponse(first),d=r&&r.data;
    var old=typeof d==="string"?d:d&&d.text;
    if(!r || r.code!==0 || typeof old!=="string" || !mfLeadHint.test(old))return first;
    var st={},next=mfRemoveLead(text,old,st);
    if(st.unsafe)return Response.error("ChatGPT chỉ gửi lời dẫn. Hãy tải lại tiêu đề chương.");
    if(!st.prefaces)return first;
    st.moves=[st.leadMoves];
    return mfPackText(first,r,old,next,st);
}
