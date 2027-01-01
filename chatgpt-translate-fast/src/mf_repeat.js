// Local evidence for deliberate repetition. Operate only on visible source
// text supplied by vBook. All offsets are UTF-16 offsets into the original row.
function mfHanUnits(source) {
    var text=mfVisible(source).replace(/&#(x[0-9a-f]{1,6}|\d{1,7});/gi,function(all,n){
        var ch=String.fromCharCode(/^x/i.test(n)?parseInt(n.slice(1),16):Number(n));
        return /[，。、！？；：…,.!?;:]/.test(ch)?ch:all;
    });
    var re=/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3007]|[\ud840-\ud88f][\udc00-\udfff]/g;
    var words=[],gaps=[],m,last=0;
    while((m=re.exec(text))) {
        gaps.push(text.slice(last,m.index).trim());
        words.push(m[0]);
        last=re.lastIndex;
    }
    return {words:words,gaps:gaps};
}
// Find adjacent repetitions independent of punctuation, including unspaced
// chants. Bound phrase width and skip occurrences inside the same run.
function mfRepeatRuns(words,gaps) {
    var out=[], n=words.length, limit=gaps?32:16;
    for(var i=0;i+1<n;i++) {
        var best=null;
        for(var size=1;size<=limit && i+size*2<=n;size++) {
            if(words[i]!==words[i+size])continue;
            var end=i+size;
            while(end<n && words[end]===words[end-size])end++;
            var count=Math.floor((end-i)/size);
            if(count<2)continue;
            // A lone doubled character inside prose is often an adverb
            // (e.g. 渐渐), not evidence that a whole clause was repeated.
            if(gaps && size===1 && count===2 && !gaps[i+1] && n!==2)continue;
            if(!best || count>best.count)best={start:i,width:size,count:count};
            if(end===n)break;
        }
        if(best) {
            best.key=words.slice(i,i+best.width).join(" ");
            out.push(best);
            i+=best.width*best.count-1;
        }
    }
    return out;
}
// Fragments may differ by a vocative or a final particle. Repeated
// complete clauses or a phrase recurring in three separate clauses are
// reasons to keep the translation, not enough evidence to change its count.
function mfScatteredRepeat(src) {
    var seen=Object.create(null), pairs=Object.create(null), part=0, from=0;
    for(var i=1;i<=src.words.length;i++) {
        if(i<src.words.length && !src.gaps[i])continue;
        var clause=src.words.slice(from,i).join("");
        if(seen[clause])return true;
        seen[clause]=true;
        ++part;
        for(var j=from+1;j<i;j++) {
            var pair=src.words[j-1]+src.words[j];
            var hit=pairs[pair]||(pairs[pair]={part:0,count:0});
            if(hit.part!==part) {
                hit.part=part;
                if(++hit.count>=3)return true;
            }
        }
        from=i;
    }
    return false;
}
function mfRepeatQuotes(str) {
    var re=/“([^“”]*)”|「([^「」]*)」|『([^『』]*)』|«([^«»]*)»|"([^"]*)"/g, m, list=[];
    while((m=re.exec(str))) list.push({start:m.index+1,end:re.lastIndex-1});
    return list;
}
// A repeated cry and a spurious echo in the narration may share a row.
// Isolate the corresponding speech or narrative span when quotes agree.
function mfRepeatScope(src,body,start,end) {
    var a=mfRepeatQuotes(src), b=mfRepeatQuotes(body);
    if(!a.length || a.length!==b.length)return {src:src,body:body};
    var lo=0,from=0;
    for(var k=0;k<a.length;k++) {
        if(start>=b[k].start && end<=b[k].end)
            return {src:src.slice(a[k].start,a[k].end),body:body.slice(b[k].start,b[k].end)};
        if(end<b[k].start && start>=lo)
            return {src:src.slice(from,a[k].start-1),body:body.slice(lo,b[k].start-1)};
        lo=b[k].end+1;from=a[k].end+1;
    }
    return start>=lo?{src:src.slice(from),body:body.slice(lo)}:{src:src,body:body};
}
function mfRepeatSeparator(s) {
    if(!s || /^[、，,]$/.test(s))return ", ";
    if(/^[；;]$/.test(s))return "; ";
    if(/^[！!?？。]+$/.test(s))
        return s.replace(/！/g,"!").replace(/？/g,"?").replace(/。/g,".")+" ";
    if(/^(?:…+|\.{3})$/.test(s))return "… ";
    if(/^[-—–]+$/.test(s))return " — ";
    return "";
}
function mfCheckEcho(all,prefix,phrase,at,body,source,state,uncertain) {
    if(uncertain) {
        if(state)state.savedRepeats=(state.savedRepeats||0)+1;
        return all;
    }
    var exact=all.slice(prefix.length), result=exact;
    var span=mfRepeatScope(source,body,at+prefix.length,at+all.length);
    var units=mfHanUnits(span.src), words=units.words;
    var runs=mfRepeatRuns(words,units.gaps);
    if(words.length && !runs.length && !mfScatteredRepeat(units) &&
            !/(?:\.{3}|…)[^.!?。！？\n]{1,85}[:：]/.test(span.src))return prefix+phrase;
    // Reconstruct separators only for a complete, unambiguous repeated line
    // or quotation. Never invent a missing copy. Otherwise keep the wording.
    if(runs.length===1 && runs[0].width*runs[0].count===words.length &&
            runs[0].count<=3 && mfWords(span.body).length===mfWords(phrase).length*3) {
        var r=runs[0], copies=exact.split(/[ \t]*(?:\.{3}|…+|[:：])[ \t]*/);
        var rebuilt=copies[0], fits=copies.length===3;
        for(var j=1;j<r.count && fits;j++) {
            var gap=mfRepeatSeparator(units.gaps[j*r.width]);
            if(!gap)fits=false;
            else {
                var copy=copies[j];
                if(/[.!?] $/.test(gap))copy=copy.charAt(0).toUpperCase()+copy.slice(1);
                rebuilt+=gap+copy;
            }
        }
        if(fits)result=rebuilt;
    }
    if(state)state.savedRepeats=(state.savedRepeats||0)+1;
    return prefix+result;
}
// Reject an optional edit if it reduces a repeated Vietnamese phrase on a
// line where the source repeats too. A missing alignment is not a licence
// to delete words. The caller keeps the latest complete translation.
function mfRepeatLost(before,after,source) {
    var a=mfWords(before),b=mfWords(after);
    if(a.length<2 || a.join(" ")===b.join(" "))return false;
    var old=mfRepeatRuns(a);
    if(!old.length)return false;
    if(source) {
        var src=mfHanUnits(source);
        if(src.words.length && !mfRepeatRuns(src.words,src.gaps).length && !mfScatteredRepeat(src))return false;
    }
    var kept=Object.create(null), now=mfRepeatRuns(b),i;
    for(i=0;i<now.length;i++)kept[now[i].key]=(kept[now[i].key]||0)+now[i].count;
    for(i=0;i<old.length;i++) {
        var key=old[i].key;
        if(!kept[key] || kept[key]<old[i].count)return true;
        kept[key]-=old[i].count;
    }
    return false;
}
function mfRepeatedOriginal(source) {
    var chars=mfHanUnits(source).words, mid=chars.length/2;
    if(chars.length<2 || chars.length%2)return false;
    return chars.slice(0,mid).join("")===chars.slice(mid).join("");
}
