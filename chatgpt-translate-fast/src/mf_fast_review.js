// One optional provider request per vBook chunk. Local repairs and fallback
// have no access to the provider callback. The native translator still owns
// the initial request and the session slot.
function mfRemaining(text) {
    if(!mfHasHan(text) && text.indexOf("&#")<0)return {spans:[],lines:Object.create(null)};
    return mfFindRuns(text);
}
function mfLocalNames(text,found,names,s) {
    var dict=Object.create(null),values={},phrases=null;
    if(!s.sample && typeof localBook!=="undefined" && localBook &&
        typeof localBook.getQtVietPhrases==="function") {
        try {phrases=localBook.getQtVietPhrases();}catch(ignore){}
    }
    for(var i=0;i<names.length;i++)dict[names[i][0]]=names[i][1];
    var spans=[];
    for(i=0;i<found.spans.length;i++){
        var f=found.spans[i],v=dict[f.zh];
        if(!v && phrases && Object.prototype.hasOwnProperty.call(phrases,f.zh))v=phrases[f.zh];
        if(v && mfFitPhrase(f,v)){spans.push(f);values[spans.length]=v;continue;}
        // v24: name + suffix/prefix (林峰说道) — patch the name part only,
        // leave the rest for Qt/review. Offsets are exact only when the
        // span was not entity-decoded into a different length.
        var patched=false;
        if(f.end-f.start===f.zh.length) {
            for(var k in dict) {
                if(!Object.prototype.hasOwnProperty.call(dict,k) || k.length<2)continue;
                var at=f.zh.indexOf(k);
                if(at<0 || k===f.zh)continue;
                var sub={start:f.start+at,end:f.start+at+k.length,zh:k,line:f.line,
                    pre:(f.pre||"")+f.zh.slice(0,at),post:f.zh.slice(at+k.length)+(f.post||"")};
                if(mfFitPhrase(sub,dict[k])){spans.push(sub);values[spans.length]=dict[k];patched=true;break;}
            }
        }
        if(!patched)spans.push(f);
    }
    if(!Object.keys(values).length)return text;
    return mfPatchSpans(text,spans,values,s,"name");
}
// A fresh vBook installation can return the input split into Han characters.
// Accept a small closed set of contextual readings ONLY when the source row
// and the Vietnamese clause both support it. Never guess names or quantities.
function mfContextWord(f,src) {
    var key=f.zh;
    if(!src || key.length>4 || src.indexOf(key)<0 || src.indexOf(key)!==src.lastIndexOf(key))return "";
    var left=mfFold(f.pre),right=mfFold(f.post);
    if(!left || !right || !/[a-zà-ỹ]$/.test(left) || /^(?:[a-zà-ỹ]+\s+)?[\u3400-\u9fff]/.test(right))return "";
    var subject=/(?:^|[\s,“])(?:hắn|nàng|nó|ta|ngươi|chúng nó|bọn hắn|các nàng)$/.test(left);
    var following=/^[a-zà-ỹ]/.test(right),w="";
    if(key==="明白" && /(?:还没|還沒|不|没|沒|终于|終於|才|已经|已經|能|听|聽|想)明白/.test(src) &&
        /(?:^| )(?:chưa|không|chẳng|đã|mới|vừa|muốn|chợt|có thể)$/.test(left) &&
        /^(?:chuyện|ý|điều|vì|rằng|ra|sao|ư|à|chứ|được|rồi|gì|hết|nổi|tại)(?:$|[^a-zà-ỹ])|^[.?!,…”]/.test(right))w="hiểu";
    if(subject && following) {
        if(key==="才" && /(?:直到|直至|等到)[^。！？]{1,48}才/.test(src) &&
            /(?:^| )(?:mãi (?:đến|tới)|đến (?:khi|lúc)|tới (?:khi|lúc)) /.test(left))w="mới";
        if((key==="已经" || key==="已經") && !/(?:^| )(?:chưa|đã|vừa|sẽ|từng) /.test(left))w="đã";
        if(key==="仍然" || key==="依然")w="vẫn";
        if(key==="终于" || key==="終於")w="cuối cùng cũng";
        if(key==="立刻" || key==="立即")w="lập tức";
        if(key==="突然" || key==="忽然")w="bỗng";
        if(key==="渐渐" || key==="漸漸")w="dần dần";
        if(key==="果然")w="quả nhiên";
        if(key==="似乎")w="dường như";
    }
    if(!w)return "";
    var head=w.split(" ")[0],end=w.split(" ").pop(),next=right.split(/[^a-zà-ỹ]/)[0];
    if(next===head || next===end || left.split(" ").pop()===head ||
        /^(?:đã|mới|vừa|vẫn|bỗng|đột nhiên|dường như|lập tức|cuối cùng|dần|quả nhiên)(?: |$)/.test(right))return "";
    return w;
}
// v24: split a long Han run at clause particles so Qt gets pieces it
// can actually translate instead of the whole span being capped away.
function mfSplitHanSpan(zh) {
    if(zh.length<=28)return [zh];
    var parts=[],rest=zh;
    while(rest.length>16) {
        var cut=-1;
        for(var i=8;i<=16 && i<rest.length;i++)
            if(/[的了着過过地得而却卻但就都也还還又再便才把被让讓向从從到在]/.test(rest.charAt(i-1)))cut=i;
        if(cut<0)cut=14;
        parts.push(rest.slice(0,cut));
        rest=rest.slice(cut);
    }
    if(rest)parts.push(rest);
    return parts;
}
function mfQtTranslate(zh) {
    if(typeof Qt==="undefined" || !Qt || typeof Qt.translate!=="function")return null;
    var pieces=mfSplitHanSpan(zh),out=[];
    for(var i=0;i<pieces.length;i++) {
        var v=(Qt.translate(pieces[i],"vp",{})||{}).translateText;
        if(!v || typeof v!=="string" || mfHasHan(v))return null;
        out.push(v.trim());
    }
    return out.join(" ");
}
function mfLocalRemainder(text,found,s) {
    if(!s.retry || !found.spans.length)return text;
    var known=Object.create(null),values={},calls=0;
    var aligned=s.sourceRows && s.sourceRows.length===mfLines(text).length;
    for(var i=0;i<found.spans.length;i++) {
        var f=found.spans[i],zh=f.zh;
        if(zh.length>84 || /[。！？]/.test(zh)){s.capped=true;continue;}
        if(!(zh in known)){
            if(calls>=64){s.capped=true;continue;}
            ++calls;
            try {
                var v=mfQtTranslate(zh);
                if(!v) {
                    known[zh]=null;s.qtMiss=true;
                }else {
                    known[zh]=!(mfExplicitNo(zh) && !mfViNo(v)) && !mfWrongValues(zh,v)?v:"";
                }
            }catch(ignore){s.qtError=true;known[zh]=null;}
        }
        var value=known[zh];
        // v24: context word also when Qt answered but was rejected.
        if((value===null || value==="") && aligned) {
            value=mfContextWord(f,mfVisible(s.sourceRows[f.line-1].body));
            if(value && mfFitPhrase(f,value)){
                if(!s.contextIds)s.contextIds=Object.create(null);
                s.contextIds[i+1]=true;
            }
        }
        values[i+1]=value;
    }
    return mfPatchSpans(text,found.spans,values,s,"qt");
}
function mfLeftRows(found,s) {
    var ids=Object.keys(found.lines);
    s.left=ids.length;
    if(s.log && ids.length)s.leftIds=ids.slice(0,6).map(function(k){return Number(k);});
}
// Keep the complete list in memory only for this edit. Reports contain
// counts, never story text or a book identifier.
function mfMarkIssue(s,id,k) {
    var seen=s.issues||(s.issues=Object.create(null));
    var counts=s.triggerCounts||(s.triggerCounts={});
    var tags=seen[id]||(seen[id]=[]);
    if(tags.indexOf(k)!==-1)return;
    tags.push(k);counts[k]=(counts[k]||0)+1;
}
function mfFastReview(raw,best,s,ask) {
    var begin=Date.now(), found=mfRemaining(best), first=found.spans.length;
    s.before=first;s.initialLines=Object.keys(found.lines).length;s.touched=found.lines;
    s.fixed=0;s.qt=0;s.byName=0;s.left=s.initialLines;
    if(s.corrected)Object.keys(s.corrected).forEach(function(k){s.touched[k]=true;});
    if(s.sample)s.auditNames=[];
    else if(s.adaptive || (first && s.retry))s.auditNames=mfBookTerms([[1,raw,best]],800);
    if(first && s.retry && !s.sample) {
        var named=mfLocalNames(best,found,s.auditNames,s);
        if(named!==best){best=named;found=mfRemaining(best);}
    }
    // In single-pass mode no review messages or chat client are constructed.
    if(s.turbo) {
        try {
            var local=mfLocalRemainder(best,found,s);
            if(local!==best){best=local;found=mfRemaining(best);}
        } catch(ignoreLocal){s.qtError=true;}
        mfLeftRows(found,s);
        s.status="single";s.sent=0;
        // Audit even with logging off. Never guess a missing fact locally.
        try {s.scanned=mfAuditResult(raw,best,s);s.scannedText=best;}
        catch(ignoreAudit){s.auditFailed=true;}
        s.localMs+=Math.max(0,Date.now()-begin);
        return best;
    }
    // Collect ALL suspect row ids regardless of whether reporting is enabled.
    // The public summary contains only the first few numbers in each group.
    if(s.adaptive) {
        s.targets=Object.create(null);
        try {
            s.scanned=mfAuditResult(raw,best,s,s.targets);
            s.scannedText=best;
        }catch(ignored){s.auditFailed=true;}
        Object.keys(found.lines).forEach(function(id){
            s.targets[id]=true;
            if(s.smart)mfMarkIssue(s,id,"han");
        });
        // v24: targets that are only leftover Han get a local Qt/name
        // attempt first; a ChatGPT request is spent only on what remains.
        var hanOnly=Object.keys(s.targets).length && s.retry && !s.sample &&
            Object.keys(s.targets).every(function(id){
                var tags=(s.issues && s.issues[id])||[];
                return tags.every(function(t){return t==="han";});
            });
        if(hanOnly) {
            try {
                var localFirst=mfLocalRemainder(best,found,s);
                if(localFirst!==best){best=localFirst;found=mfRemaining(best);}
            } catch(ignoreLocalFirst){s.qtError=true;}
            if(!Object.keys(found.lines).length) {
                mfLeftRows(found,s);
                s.localMs+=Math.max(0,Date.now()-begin);
                s.status="local";s.sent=0;
                try {s.scanned=mfAuditResult(raw,best,s);s.scannedText=best;}
                catch(ignoreAudit2){s.auditFailed=true;}
                return best;
            }
            s.targets=Object.create(null);
            Object.keys(found.lines).forEach(function(id){s.targets[id]=true;});
        }
        if(!Object.keys(s.targets).length) {
            s.localMs+=Math.max(0,Date.now()-begin);
            s.status=s.unlocated || s.auditFailed?"uncertain":"clean";s.left=0;s.sent=0;
            return best;
        }
    }
    s.localMs+=Math.max(0,Date.now()-begin);
    s.status="polish";
    var reviewed=mfPolish(raw,best,s,ask);
    var end=Date.now();
    if(reviewed && reviewed.trim() && reviewed!==best){
        if(s.ranges && s.ranges.length)s.moves.push(s.ranges);
        best=reviewed;
        var pending=mfRemaining(best);
        s.fixed=Math.max(0,found.spans.length-pending.spans.length);
        found=pending;
    }
    // Failed, malformed, stale or incomplete answers never trigger another
    // request. Patch unresolved runs locally and preserve every other row.
    try {
        var qt=mfLocalRemainder(best,found,s);
        if(qt!==best){best=qt;found=mfRemaining(best);}
    } catch(ignoredQt){s.qtError=true;}
    mfLeftRows(found,s);
    s.localMs+=Math.max(0,Date.now()-end);
    return best;
}
function mfReviewHint(state) {
    // Preserve custom settings verbatim. The compact built-in version is
    // only for targeted edits; translation and full review keep the prose.
    if(state.adaptive && state.genreHint){
        var genre="Viết tự nhiên, đủ từ nối và trợ từ. Giữ chủ thể, vai vế, điệp ý, tên Trung Hán Việt, tên gốc và kính ngữ nước ngoài. Xưng ta–ngươi, hắn–nàng–nó. Tránh đại từ hiện đại. Soát số liệu và phủ định. "+state.genreHint;
        return mfJoinRules(genre,state.bookRules||"");
    }
    if(state.adaptive && state.prose===mfDefaultPrompt()){
        var brief="Dùng văn phong tiểu thuyết tiếng Việt tự nhiên, đủ từ nối, giới từ và trợ từ đúng giọng. Giữ đúng chủ thể, vai vế, ngôi kể, lời thoại, thuật ngữ và các chỗ cố ý lặp. Tên Trung dùng Hán Việt. Giữ tên gốc và kính ngữ nước ngoài. Xưng ta–ngươi, hắn–nàng–nó. Không thêm đại từ hiện đại. Đối chiếu kỹ phủ định và số lượng, kể cả khi viết bằng chữ.";
        return mfJoinRules(brief,state.bookRules||"");
    }
    return mfEditorRules(state);
}
