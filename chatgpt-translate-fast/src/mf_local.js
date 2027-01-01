// Local alignment uses only the current response. No translation service,
// storage or book lookup is needed here.
function mfSentenceCount(text) {
    var end=/[。！？!?]+|\.+/g, m, n=0,last=0;
    while((m=end.exec(text))) {
        if(m[0].charAt(0)==="." && (m[0].length>1 ||
            (/\d/.test(text.charAt(m.index-1)) && /\d/.test(text.charAt(end.lastIndex)))))continue;
        // v24: abbreviations and headings are not sentence ends:
        // "Mr. Lâm", "TP. Hồ Chí Minh", "Chương 1. Hắn đi", initials.
        if(m[0]===".") {
            var before=text.slice(Math.max(0,m.index-24),m.index);
            if(/(?:^|[\s"“”«»(])(?:Mr|Mrs|Ms|Dr|St|Prof|Sr|Jr|TP|ThS|TS|PGS|GS|NXB|v\.v|vv)$/i.test(before))continue;
            if(/(?:^|[\s"“”«»(])[A-ZÀ-Ỹ]$/.test(before) &&
                /^\s*[A-ZÀ-Ỹ][a-zà-ỹ]/.test(text.slice(end.lastIndex)))continue;
            if(/(?:chương|hồi|quyển|chapter|phần|mục)\s*\d+$/i.test(before))continue;
        }
        if(/[A-Za-z0-9À-ÖØ-öø-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ\u3400-\u9fff]/.test(text.slice(last,m.index)))n++;
        last=end.lastIndex;
    }
    if(/[A-Za-z0-9À-ÖØ-öø-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ\u3400-\u9fff]/.test(text.slice(last)))n++;
    return n;
}
// Only align merged rows when the anchors add up, including the tail of
// the response. Never infer the location of a missing row.
function mfQuoteCount(value) {
    var n=mfRepeatQuotes(value).length;
    // Vietnamese dash dialogue is one speech anchor, like a quoted span.
    if(/^\s*[—–]\s*\S/.test(value))n++;
    return n;
}
function mfUnitCount(value) {
    // Repeated shouts can change punctuation or lose a copy. A balanced
    // quote still supplies one anchor when a narrative row follows it.
    // v24: dash dialogue collapses the same way, so
    // "— Ngươi đi đi. Đừng quay lại." aligns with “你走吧。你别回来。”.
    var trimmed=value.replace(/^\s+/,"");
    if(/^[—–]\s*\S/.test(trimmed) && !/[“「『«"]/.test(trimmed))return 1;
    return mfSentenceCount(value.replace(/“[^“”]+”|「[^「」]+」|『[^『』]+』|«[^«»]+»|"[^"]+"/g,"W。"));
}
function mfAlignScore(joined,target) {
    var unitDiff=Math.abs(mfUnitCount(joined)-mfUnitCount(target));
    if(unitDiff>2)return 99;
    var score=unitDiff*3;
    score+=Math.abs(mfQuoteCount(joined)-mfQuoteCount(target))*2;
    var need=mfExpectedValues(joined),found=mfViValues(target);
    if(need.length && found.length)
        score+=(need.join("|")===found.join("|") || mfDatePermutation(need,found))?-2:4;
    else if(need.length!==found.length && (need.length || found.length))score+=1;
    var ratio=target.length/Math.max(1,joined.length);
    if(ratio<0.7 || ratio>9)score+=2;
    var zhTitle=/^第.{0,12}[章回卷]/.test(joined),viTitle=mfTitle(mfFold(target));
    if(zhTitle!==viTitle)score+=3;
    return score;
}
function mfMergedMap(src,vi) {
    if(src.length<=vi.length || src.length>vi.length*5)return null;
    if(vi.length>160) {
        // Very long chapters keep the old greedy exact walk: bounded
        // stack and cost on Rhino, same acceptance as before.
        var map=[],j=0;
        for(var i=0;i<vi.length;i++) {
            var target=mfVisible(vi[i].body),need=mfUnitCount(target),a=j,rows=[];
            if(!need)return null;
            while(j<src.length && need>0 && j-a<5) {
                var str=mfVisible(src[j++].body);
                rows.push(str);
                need-=mfUnitCount(str);
            }
            if(need!==0)return null;
            var joined=rows.join(" ");
            if(mfQuoteCount(joined)!==mfQuoteCount(target))return null;
            map.push(joined);
        }
        return j===src.length?map:null;
    }
    // v24: dynamic programming with anchors (units, quotes/dash,
    // numbers, heading, length) instead of a greedy unit-only walk, so
    // one merged-then-split pair no longer shifts every later pairing.
    var memo=Object.create(null);
    function solve(i,j) {
        if(i===vi.length)return j===src.length?{score:0,map:[]}:null;
        if(j>=src.length)return null;
        var key=i+":"+j;
        if(key in memo)return memo[key];
        var target=mfVisible(vi[i].body),best=null,rows=[];
        if(mfUnitCount(target)) {
            for(var k=1;k<=5 && j+k<=src.length;k++) {
                rows.push(mfVisible(src[j+k-1].body));
                // Prune: remaining source must still cover remaining rows.
                if(src.length-(j+k)>(vi.length-i-1)*5)continue;
                if(src.length-(j+k)<vi.length-i-1)break;
                var joined=rows.join(" "),score=mfAlignScore(joined,target);
                if(score>=99)continue;
                var rest=solve(i+1,j+k);
                if(!rest)continue;
                var total=score+rest.score;
                if(!best || total<best.score)best={score:total,map:[joined].concat(rest.map)};
            }
        }
        memo[key]=best;
        return best;
    }
    var result=solve(0,0);
    if(!result)return null;
    // Exact old alignments score ~0; allow small anchor slack only.
    if(result.score>Math.max(2,vi.length*2.5))return null;
    return result.map;
}
// v24: a fence only fences when a closing fence exists later. A stray
// ``` in dialogue must not swallow the rest of the chapter.
function mfFenceRows(rows) {
    var inside=Object.create(null),open=-1,i;
    for(i=0;i<rows.length;i++) {
        if(!/^\x60\x60\x60/.test(rows[i].body))continue;
        if(open<0)open=i;
        else {
            for(var k=open;k<=i;k++)inside[k]=true;
            open=-1;
        }
    }
    return inside;
}
function mfHasClosingTag(rows,from) {
    for(var i=from;i<rows.length;i++)
        if(/<\/(?:code|pre|script|style)\s*>/i.test(rows[i].body))return true;
    return false;
}
function mfSeriesParts(str) {
    var parts=[], re=/[^，,。.!?！？；;：:、…—]+/g,m;
    while((m=re.exec(str))) {
        var body=m[0].trim();
        if(!body)continue;
        var start=m.index+m[0].indexOf(body);
        parts.push({body:body,start:start,end:start+body.length});
        if(parts.length>60)return [];
    }
    return parts;
}
function mfCopyCase(first,gap) {
    if(/[.!?] $/.test(gap))return first.charAt(0).toUpperCase()+first.slice(1);
    if(/^(?:Mau|Nhanh|Đừng|Cứu|Chạy|Lui|Đi|Dừng|Chờ|Khoan|Giết|Không|Đúng|Tốt|Tránh|Cẩn|Xông|Thả|Lên|Ra|Về|Ta|Ngươi|Chớ|Dậy|Đánh|Tới|Hãy)(?: |$)/.test(first))
        return first.charAt(0).toLowerCase()+first.slice(1);
    return first;
}
function mfSimplePhrase(vi,zh) {
    if(!vi || vi.length>72 || zh.length>24 || !mfHasHan(zh) ||
       /[^\u3400-\u9fff\uf900-\ufaff]/.test(zh) ||
       /[^A-Za-zÀ-ÖØ-öø-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ\u0300-\u036f \t-]/.test(vi))return false;
    var words=mfWords(vi);
    return words.length && words.length<=Math.min(12,zh.length*2+1) && !mfRepeatRuns(words).length;
}
// A single exact Chinese run, matching prefix/suffix clauses and at least
// one already translated copy are mandatory. No new words are generated.
function mfRestoreSpan(src,text,state,quoted) {
    if(!text || !src || text.length>1800 || src.length>1200)return text;
    if(/&#/.test(src))src=mfDecodeHan(src);
    if(/[<&{}\x60]/.test(src))return text;
    var a=mfSeriesParts(src), b=mfSeriesParts(text);
    if(!a.length || !b.length)return text;
    var ix=-1, count=0, i,j, gap, gaps=[];
    for(i=0;i<a.length-1;i++) {
        if(a[i].body!==a[i+1].body)continue;
        if(ix>=0)return text;
        ix=i;
        while(i+1<a.length && a[ix].body===a[i+1].body) {
            gap=mfRepeatSeparator(src.slice(a[i].end,a[i+1].start).trim());
            if(!gap)return text;
            gaps.push(gap);i++;
        }
        count=i-ix+1;
    }
    if(ix<0 && quoted && a.length===1 && a[0].body.length<=60 && b.length===1) {
        // Unpunctuated triple chants. Do not expand ordinary reduplication.
        var chant=/^([\u3400-\u9fff]{1,12})\1{2,5}$/.exec(a[0].body);
        if(chant && !/^(?:哈|呵|嘿|嘻|啊|呜|嗷|哇)$/.test(chant[1])) {
            ix=0;count=a[0].body.length/chant[1].length;
            a[0].body=chant[1];
            for(i=1;i<count;i++)gaps.push(", ");
            while(a.length<count)a.push(a[0]);
        }
    }
    if(ix<0 || count>6)return text;
    var present=b.length-(a.length-count);
    if(present<1 || present>count || !b[ix])return text;
    var unit=b[ix].body, first=b[ix], last=b[ix+present-1];
    if(!mfSimplePhrase(unit,a[ix].body))return text;
    for(i=1;i<present;i++)if(b[ix+i].body.toLowerCase()!==unit.toLowerCase())return text;
    var orig=text.slice(first.start,last.end);
    if(present===count && !/(?:\.{3}|…).*?[:：]/.test(orig))return text;
    // Do not amplify a stutter or a partial syllable. Do not repeat a
    // narrative prefix if the translations were joined into a single clause.
    if(present<count) {
        if(count>3 && (present<2 || mfEchoes(orig)!==orig))return text;
        if(!quoted && !/[:：！？!?]/.test(src))return text;
        if(a[ix].body.length===1 && count===2 && /…/.test(src))return text;
        if(ix>0 && !/[，,：:、；;。.!?！？]/.test(text.slice(b[ix-1].end,first.start)))return text;
        if(/^(?:ha|hi|hì|hà|hừ|a|ừ|ồ)$/i.test(unit) && !/[，,。!?！？]/.test(src))return text;
    }
    var rebuilt=unit;
    for(j=1;j<count;j++){
        gap=gaps[j-1];
        var next=j<present?b[ix+j].body:unit;
        rebuilt+=gap+mfCopyCase(next,gap);
    }
    if(rebuilt===orig)return text;
    if(present<count)state.restored=(state.restored||0)+count-present;
    else state.alignedEcho=(state.alignedEcho||0)+1;
    return text.slice(0,first.start)+rebuilt+text.slice(last.end);
}
function mfMaybeRepeat(src) {
    if(src.length>4000)return false;
    if(src.indexOf("&#")>=0)return true;
    var re=/[，、,。！？!?；;…\s]+/g,m;
    while((m=re.exec(src))) {
        var next=src.charAt(re.lastIndex);
        if(next && src.lastIndexOf(next,m.index-1)>=Math.max(0,m.index-16))return true;
    }
    return /[“「『«"]/.test(src) && /([\u3400-\u9fff]{1,10})\1\1/.test(src);
}
function mfRestoreSpans(source,text,state) {
    if(!state || !text || !/[，、,。！？!?；;：:…“「『«"]/.test(source))return text;
    if(/<[^>]+>|&#/.test(source))source=mfVisible(source);
    if(!mfMaybeRepeat(source))return text;
    var a=mfRepeatQuotes(source), b=mfRepeatQuotes(text);
    if(a.length!==b.length || a.length>32)return text;
    if(!a.length)return mfRestoreSpan(source,text,state,false);
    var pos=0,chunks=[];
    for(var i=0;i<a.length;i++) {
        var pre=text.slice(pos,b[i].start-1);
        chunks.push(pre,text.charAt(b[i].start-1),
          mfRestoreSpan(source.slice(a[i].start,a[i].end),text.slice(b[i].start,b[i].end),state,true),
          text.charAt(b[i].end));
        pos=b[i].end+1;
    }
    chunks.push(text.slice(pos));
    return chunks.join("");
}
function mfRestoreRows(src,rows,text,state) {
    if(src.length<2 || src.length>6 || !rows.length || rows.length>=src.length)return text;
    var zh=src[0].body,vi=rows[0].body;
    if(!/^[“「『«"][^“”「」『』«»"]+[”」』»"]$/.test(zh) || !/^[“「『«"][^“”「」『』«»"]+[”」』»"]$/.test(vi))return text;
    var a=mfSeriesParts(zh.slice(1,-1)),b=mfSeriesParts(vi.slice(1,-1));
    if(a.length!==1 || b.length!==1 || !mfSimplePhrase(b[0].body,a[0].body))return text;
    if(text.trim()!==rows.map(function(row){return row.body;}).join("\n") && text.indexOf("\r\n")<0)return text;
    var i;
    for(i=1;i<src.length;i++)if(src[i].body!==zh)return text;
    for(i=1;i<rows.length;i++)if(rows[i].body!==vi)return text;
    if(/<|>/.test(text))return text;
    var at=rows[rows.length-1].end,rest="",sep=text.indexOf("\r\n")>=0?"\r\n":"\n";
    for(i=rows.length;i<src.length;i++)rest+=sep+vi;
    state.moves.push([{start:at,end:at,delta:rest.length}]);
    state.restored=(state.restored||0)+src.length-rows.length;
    return text.slice(0,at)+rest+text.slice(at);
}

// Strip only identifiable response wrappers, not author notes or English
// dialogue. Ambiguous editorial text is flagged, never used as a cut point.
var mfHeader=/^(?:here(?:'s| is) (?:the |your )?(?:(?:final|corrected|revised|polished|vietnamese) ){0,2}translation|(?:final|corrected|revised|polished|vietnamese) (?:translation|version|output)|translation (?:into|in) vietnamese)[ \t]*[:：][ \t]*/i;
var mfReminder=/(?:^|[ \t]+)(?:\[?(?:note|editor(?:'s)? note)[ \t]*[:：][ \t]*)?(?:(?:i (?:must|need to|should|will)|must|please) (?:ensure (?:that )?(?:there (?:are|is) )?no (?:chinese|han) (?:characters?|text)(?: remain[s]?)?|(?:remove|fix|translate) (?:all |any |the )?(?:remaining |leftover )?(?:chinese|han) (?:characters?|text))|(?:no (?:remaining )?(?:chinese|han) characters?|translation complete))[.!]?\]?[ \t]*$/i;
function mfHintWords(s) {
    return /(?:chinese|han |translat|revised |final |polished |correct|oops|let me |rewrite|replace with|better wording|i (?:must|should|need to|forgot to))/i.test(s);
}
function mfNoteRisk(s) {
    if(!mfHintWords(s))return false;
    return mfHeader.test(s) || mfReminder.test(s) ||
      /(?:^|\s)(?:oops[,!]|(?:i (?:must|should|need to|forgot to)|let me) (?:fix|remove|translate|correct|rewrite|replace|revise)|(?:translation|translator|correction|rewrite|replace with|better wording|final answer)[ \t]*[:：])/i.test(s);
}
function mfStripLocalNote(v,source,s) {
    if(!mfHintWords(v) || mfNoteRisk(source))return v;
    var x=v.replace(mfHeader,"");
    if(mfReminder.test(x) && !/["“«「『][^”"»」』]*$/.test(x))x=x.replace(mfReminder,"");
    if(!x.trim() || x===v || !/[A-Za-zÀ-ỹ]/.test(x))return v;
    s.localNotes=(s.localNotes||0)+1;
    return x;
}
// Clean a complete English reminder before the older chapter-replay
// guard sees a shorter phrase in its middle. Preserve every other line.
function mfPreNote(raw,text,s) {
    if(mfNoteRisk(raw) || /<(?:pre|code|script|style)\b|\x60\x60\x60/i.test(text))return text;
    var rows=mfLines(text),chunks=[],pos=0;
    for(var i=0;i<rows.length;i++) {
        var row=rows[i],value=row.body;
        if(!mfReminder.test(value) || /[<>{}\x60]/.test(value))continue;
        var clean=value.replace(mfReminder,"").trim();
        if(!clean || clean===value || !/[.!?…”"」』»]$/.test(clean))continue;
        chunks.push(text.slice(pos,row.start),clean);
        pos=row.end;
        s.localNotes=(s.localNotes||0)+1;
    }
    if(pos) {chunks.push(text.slice(pos));return chunks.join("");}
    return text;
}
function mfHeadingNumber(src,v,s) {
    // v24: Han numerals too — 第十二章, 第一百零八回, 第三卷.
    var m=/^第([0-9０-９]{1,7}|[零〇一二两兩三四五六七八九十百千万萬亿億]{1,12})[章回卷](?:\s|$|[^\d])/.exec(src);
    if(!m || !/^(?:chương|hồi|quyển) +[0-9]{1,7}(?![0-9]|[.,/]\d)/i.test(v))return v;
    var num=/^[0-9０-９]+$/.test(m[1])?mfDigits(m[1]):mfZhValue(m[1]);
    return v.replace(/^((?:chương|hồi|quyển) +)([0-9]{1,7})/i,function(all,label,was){
        if(Number(was)===Number(num))return all;
        s.headings=(s.headings||0)+1;return label+num;
    });
}

// v25: surname/name + 姐/哥 keeps Han-Viet order (Trần tỷ, Andy tỷ,
// Lý ca), never inverted to modern Chị Trần / Anh Lý. Deterministic
// local fix, applied only when the source actually has 姐/哥.
function mfAddressInverted(a,b) {
    return (a.indexOf("姐")>=0 && /(^|[^A-Za-zÀ-ỹ])[Cc]hị\s+[A-ZÀ-Ỹ]/.test(b)) ||
        (a.indexOf("哥")>=0 && /(^|[^A-Za-zÀ-ỹ])[Aa]nh\s+[A-ZÀ-Ỹ]/.test(b));
}
function mfFixAddressLine(src,line) {
    var out=line;
    if(src.indexOf("姐")>=0)
        out=out.replace(/(^|[^A-Za-zÀ-ỹ])[Cc]hị\s+([A-ZÀ-Ỹ][A-Za-zÀ-ỹ]*)/g,"$1$2 tỷ");
    if(src.indexOf("哥")>=0)
        out=out.replace(/(^|[^A-Za-zÀ-ỹ])[Aa]nh\s+([A-ZÀ-Ỹ][A-Za-zÀ-ỹ]*)/g,"$1$2 ca");
    return out;
}
function mfFixAddress(raw,text) {
    if(!raw || !text || (raw.indexOf("姐")<0 && raw.indexOf("哥")<0))return text;
    var src=mfLines(raw), vi=mfLines(text);
    if(src.length!==vi.length)return mfFixAddressLine(raw,text);
    var chunks=[],pos=0;
    for(var i=0;i<vi.length;i++) {
        var fixed=mfFixAddressLine(src[i].body,vi[i].body);
        chunks.push(text.slice(pos,vi[i].start),fixed);
        pos=vi[i].end;
    }
    chunks.push(text.slice(pos));
    return chunks.join("");
}
