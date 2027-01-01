// Work on visible contiguous Han runs. URLs, markup and placeholders are
// skipped using the same token rules as the literary editor.
function mfRuns(body) {
    var re=mfFixed(), last=0, out=[], t;
    function scan(end) {
        var pattern=/(?:[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3007]|[\ud840-\ud88f][\udc00-\udfff])+/g;
        var sub=body.slice(last,end), m;
        while((m=pattern.exec(sub))) out.push({a:last+m.index,b:last+pattern.lastIndex,zh:m[0]});
    }
    while((t=re.exec(body))) {
        if(/^&#/.test(t[0]) && mfHasHan(mfDecodeHan(t[0]))) continue;
        scan(t.index);last=re.lastIndex;
    }
    scan(body.length);
    return out;
}
function mfFindRuns(text) {
    var rows=mfLines(text), spans=[], target=Object.create(null), code=false,fenced=mfFenceRows(rows);
    for(var i=0;i<rows.length;i++){
        var row=rows[i], body=mfDecodeHan(row.body);
        if(fenced[i])continue;
        if(/<(?:code|pre|script|style)\b/i.test(body) && mfHasClosingTag(rows,i))code=true;
        if(code){if(/<\/(?:code|pre|script|style)\s*>/i.test(body))code=false;continue;}
        if(!mfHasHan(mfVisible(body)))continue;
        var ranges=mfRuns(body);
        if(!ranges.length)continue;
        target[i+1]=true;
        var expanded=body!==row.body;
        // Map decoded entities back to the original offsets.
        var map=[], step=0, at=0, entity, re=/&#(x[0-9a-f]{1,6}|\d{1,7});/gi;
        if(expanded) {
            while((entity=re.exec(row.body))) {
                var decoded=mfDecodeHan(entity[0]);
                if(decoded===entity[0])continue;
                at=entity.index-step;
                step+=entity[0].length-decoded.length;
                map.push([at+decoded.length,step]);
            }
        }
        function offset(n) {
            var extra=0;
            for(var x=0;x<map.length && map[x][0]<=n;x++)extra=map[x][1];
            return row.start+n+extra;
        }
        // Mask non-story text once and retain character offsets.
        var display=body.replace(mfFixed(),function(t){return new Array(t.length+1).join(" ");});
        for(var j=0;j<ranges.length;j++) {
            var r=ranges[j];
            spans.push({start:offset(r.a),end:offset(r.b),zh:r.zh,line:i+1,
              pre:display.slice(Math.max(0,r.a-84),r.a),post:display.slice(r.b,r.b+84)});
        }
    }
    return {spans:spans, lines:target};
}
function mfFitPhrase(span,value) {
    if(typeof value!=="string" || /[\x00-\x1f\u2028\u2029\u202a-\u202e\u2066-\u2069]/.test(value))return "";
    var v=value.trim(), zh=span.zh;
    // v24: dialogue punctuation and pronouns are allowed when the Han
    // span itself carries the cue (？/吗/呢, ！, 我/你/他/她...), which is
    // exactly where leftover Han usually sits.
    var askCue=/[？?吗嗎呢么麼]/.test(zh) || /^\s*[?？]/.test(span.post||"");
    var bangCue=/[！!]/.test(zh) || /^\s*[!！]/.test(span.post||"");
    var check=v;
    if(askCue)check=check.replace(/\?/g,"");
    if(bangCue)check=check.replace(/!/g,"");
    var pronounCue=/[我你您他她們们咱]/.test(zh) ||
        /(?:^|\s)(?:tôi|tao|mày|cậu|tớ|anh ấy|cô ấy|anh ta|cô ta)(?:$|\s)/i.test((span.pre||"")+" "+(span.post||""));
    if(!v || v.length>zh.length*12+10 || mfHasHan(v) || mfMetaAt(v)>=0 ||
       mfLeadMatch(v) || mfBadInsertion(v,zh) || /^(?:(?:re)?write|replace(?: with)?|correction|no Chinese)\b/i.test(v) ||
       !/[a-zÀ-ỹ0-9]/i.test(v) || /[<>{}\[\]\x60#=:!?。！？“”"\/\\]|(?:^|\s)(?:https?|note|translation|dịch nghĩa|bản dịch)\b/i.test(check) ||
       (!pronounCue && /(?:^|\s)(tôi|tao|mày|cậu|tớ|anh ấy|cô ấy|anh ta|cô ta)(?:$|\s)/i.test(v))) return "";
    if (/\d/.test(v) && !/[零〇一二三四五六七八九十百千万亿两]/.test(zh)) return "";
    if (/[.]\s|[.;,]$/.test(v))return "";
    var a=mfFold(span.pre), b=mfFold(span.post), key=mfFold(v);
    if(key.length>=8 && (a.slice(-key.length)===key || b.slice(0,key.length)===key))return "";
    // Do not drop a negative particle even if a one-word guess is plausible.
    if (/^(?:没|沒|没有|沒有|不|未|绝不|并未|从未|無|无)$/.test(zh) &&
        !/(?:^|\s)(?:không|chưa|chẳng|chả|đừng|vô)(?:\s|$)/i.test(v))return "";
    return v;
}
function mfPatchSpans(text,spans,values,s,kind) {
    var pos=0, chunks=[], shifts=[];
    for(var j=0;j<spans.length;j++){
        var f=spans[j], replacement=mfFitPhrase(f,values[j+1]);
        if (!replacement)continue;
        if(/[a-zÀ-ỹ0-9]/i.test(text.charAt(f.start-1))) replacement=" "+replacement;
        if(/[a-zÀ-ỹ0-9]/i.test(text.charAt(f.end))) replacement+=" ";
        chunks.push(text.slice(pos,f.start),replacement);
        shifts.push({start:f.start,end:f.end,delta:replacement.length-(f.end-f.start)});
        pos=f.end;
        if(kind==="name")s.byName++;
        else if(s.contextIds && s.contextIds[j+1])s.byRule=(s.byRule||0)+1;
        else s.qt++;
    }
    if(!shifts.length)return text;
    s.moves.push(shifts);chunks.push(text.slice(pos));
    return chunks.join("");
}
