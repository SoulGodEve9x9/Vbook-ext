// Work on completed story text only. No browser, session or provider changes.
function mfMetaAt(value) {
    // A bare "Note:" can be an author's note. Require a specific correction cue.
    return value.search(/(?:\b(?:note|correction|analysis|reasoning)\s*[:：]\s*(?:I\s+(?:accidentally\s+|just\s+)?(?:left|forgot|missed|included|noticed|have left|need to (?:fix|replace|remove))\b[^.\n]{0,100}(?:chinese|han characters?|untranslated)|(?:the )?(?:second|first) paragraph (?:still )?(?:has|contains) (?:a )?Chinese|(?:must |need to )?(?:fix|remove) (?:the )?(?:remaining )?(?:Chinese|Han characters))|\b(?:in reasoning,?\s*(?:I )?(?:need|must) (?:to )?ensure|ensure no Chinese(?: characters?)?[.!]|I accidentally left (?:a )?Chinese|output already\?\s*in reasoning)|<(?:think|analysis|reasoning)(?:\s[^>]*)?>)/i);
}
function mfFold(s) { return mfVisible(s).toLowerCase().replace(/[\s\u200b\ufeff]+/g," ").trim(); }
function mfSameRow(x,y) {
    if(!x || !y) return false;
    if(x===y) return true;
    if(Math.min(x.length,y.length)<10 || Math.min(x.length,y.length)<Math.max(x.length,y.length)*0.57)return false;
    var a=mfWords(x),b=mfWords(y),counts=Object.create(null),n=0,i;
    for(i=0;i<a.length;i++)counts[a[i]]=(counts[a[i]]||0)+1;
    for(i=0;i<b.length;i++)if(counts[b[i]]){counts[b[i]]--;n++;}
    return n>=Math.max(a.length,b.length)*0.68;
}
function mfTrimBlock(text) {
    return text.replace(/\s+$/,"").replace(/(?:<br\s*\/?>\s*)+$/i,"");
}
function mfLeftBlock(text,at) {
    return mfTrimBlock(text.slice(0,at).replace(/<(?:p|div|li|h[1-6])\b[^>]*>\s*$/i,""));
}
function mfTitle(s) { return /^(?:chương|chapter|hồi|quyển)\s*[\dIVXLCDM]+\b/i.test(s); }
function mfExactDouble(s) {
    var t=s.trim(),mid=Math.floor(t.length/2);
    if(mid<1)return false;
    return t.slice(0,mid).trim()===t.slice(t.length-mid).trim() &&
        (t.length%2===0 || /\s/.test(t.charAt(mid)));
}
// v24: does the source itself repeat? A time loop or refrain that the
// author wrote twice must not be cut as a stream replay.
function mfSourceRepeats(raw) {
    var joined=raw.map(function(r){return mfVisible(r.body);}).join(" ");
    if(mfRepeatedOriginal(joined))return true;
    var seen=Object.create(null),parts=joined.split(/[。！？!?；;]+/),dups=0,i;
    for(i=0;i<parts.length;i++) {
        var p=parts[i].replace(/\s+/g,"").trim();
        if(p.length<4)continue;
        if(seen[p])dups++;
        seen[p]=true;
    }
    if(dups>=2)return true;
    var rows=Object.create(null);
    for(i=0;i<raw.length;i++) {
        var body=mfFold(raw[i].body);
        if(body.length>=10 && rows[body])return true;
        rows[body]=true;
    }
    return false;
}
function mfReplay(raw,text) {
    // Return the start of an extra copy, never just the first repeated sentence.
    var rows=mfLines(text), n=rows.length, m=raw.length;
    if(!n || !m || n>1600 || text.length>250000)return -1;
    // A single source paragraph can itself contain two copies, with
    // different punctuation. Splitting it across lines is not a replay.
    if(m===1 && (n>1 || (text.length>=96 && mfExactDouble(text))) &&
            mfRepeatedOriginal(raw[0].body))return -1;
    if(n===1 && m===1 && text.length>=96 && mfExactDouble(text) && !mfExactDouble(raw[0].body)) {
        return text.indexOf(text.trim())+Math.floor(text.trim().length/2);
    }
    if(n<=m)return -1;
    // v24: never cut when the source carries its own repeated structure
    // and the draft is at most twice the source row count.
    if(n<=2*m && mfSourceRepeats(raw))return -1;
    var first=mfFold(rows[0].body), heading=mfTitle(first);
    if(!first)return -1;
    // A stream can restart immediately after the previous final punctuation.
    // Split a joined row for comparison only. The same checks below still
    // have to match the rest of the second copy before anything is removed.
    if(m>=2 && n===2*m-1 && (heading || first.length>=32)) {
        var seam=rows[m-1], offset=seam.body.lastIndexOf(rows[0].body);
        if(offset>0 && offset+rows[0].body.length===seam.body.length) {
            var at=seam.start+offset;
            rows.splice(m-1,1,{start:seam.start,body:seam.body.slice(0,offset)},
                {start:at,body:seam.body.slice(offset)});
            ++n;
        }
    }
    var cuts=[m],half=Math.floor(n/2);
    if(half!==m && half>=m && n%2===0)cuts.push(half);
    if(heading) {
        for(var h=m;h<n && cuts.length<8;h++)
            if(h!==m && h!==half && mfFold(rows[h].body)===first)cuts.push(h);
    }
    for(var c=0;c<cuts.length;c++) {
        var i=cuts[c], rest=n-i;
        if(!i || rest<1 || rest>i || (rest<i && i!==m))continue;
        if(!mfSameRow(first,mfFold(rows[i].body)))continue;
        var hits=0, chars=0, exact=0;
        for(var j=0;j<rest;j++) {
            var a=mfFold(rows[j].body), b=mfFold(rows[i+j].body);
            if(a===b)exact++;
            if(mfSameRow(a,b)){hits++;chars+=Math.min(a.length,b.length);}
        }
        // A changed sentence may be the very correction we were looking for.
        // With no heading, demand more than one short echoed line.
        if(hits<Math.ceil(rest*0.75) || (rest<3 && exact===0))continue;
        if(!heading && chars<60 && !(rest>=3 && exact>=2) && !(i===m && rest===i && exact===rest && chars>=24))continue;
        if(i>m && (hits<3 || chars<120))continue;
        if(rest<i && !heading && chars<140)continue;
        return rows[i].start;
    }
    return -1;
}
function mfCorrectionRows(base,other,s) {
    // A complete second answer can carry a useful correction. Copy only
    // validated rows, using the first version's layout and ordering.
    // v24: not only rows that lost their Han — a second version that
    // fixes negation, numbers or a name is copied too, after the same
    // mfSafeEdit validation. Merged second versions align via the map.
    if(!other)return base;
    var a=mfLines(base),b=mfLines(other),bodies=null;
    if(!a.length)return base;
    if(a.length===b.length)bodies=b.map(function(r){return r.body;});
    else if(b.length>a.length) {
        var merged=mfMergedMap(b,a);
        if(merged)bodies=merged;
    }
    if(!bodies)return base;
    var differences=[],points=0,i;
    for(i=0;i<a.length;i++) {
        var av=mfVisible(a[i].body),bv=mfVisible(bodies[i]);
        if(mfSameRow(mfFold(a[i].body),mfFold(bodies[i])))points++;
        var hanFix=mfHasHan(av) && !mfHasHan(bv);
        var factFix=!mfHasHan(bv) && av!==bv &&
            (mfViNo(av)!==mfViNo(bv) ||
             mfViValues(av).join("|")!==mfViValues(bv).join("|") ||
             mfNameSeq(av).join("|")!==mfNameSeq(bv).join("|"));
        if(hanFix || factFix)differences.push(i);
    }
    if(points<Math.ceil(a.length*0.75) || !differences.length)return base;
    var names=s.sample?[]:mfBookTerms(differences.map(function(i){return [i+1,a[i].body,bodies[i]];}));
    var pos=0,chunks=[],ranges=[];
    for(var k=0;k<differences.length;k++){
        i=differences[k];
        var part=a[i],value=bodies[i];
        part.han=mfHasHan(mfVisible(part.body));
        part.relax=part.han;
        if(s.sourceRows && s.sourceRows.length===a.length)part.zh=s.sourceRows[i].body;
        if(!mfSameRow(mfFold(part.body),mfFold(value)) || !mfSafeEdit(part,value,names))continue;
        chunks.push(base.slice(pos,part.start),value);
        ranges.push({start:part.start,end:part.end,delta:value.length-part.body.length});
        pos=part.end;
        s.corrected[i+1]=true;
    }
    if(!pos)return base;
    s.moves.push(ranges);
    chunks.push(base.slice(pos));
    return chunks.join("");
}
function mfCleanDraft(raw,text,s) {
    var src=mfLines(raw),v=text,other="",marker=mfMetaAt(v);
    s.sourceRows=src;s.moves=[];s.corrected=Object.create(null);
    if(/(?:translation|characters|final output|revised version)/i.test(v)) {
        var items=mfLines(v);
        if(items.length>src.length && items.length<=src.length+2 && !mfNoteRisk(raw)) {
            var startAt=mfHeader.test(items[0].body) && !items[0].body.replace(mfHeader,"").trim()?1:0;
            var lastRow=items[items.length-1].body;
            var endAt=items.length-(mfReminder.test(lastRow) && !lastRow.replace(mfReminder,"").trim()?1:0);
            if(endAt-startAt===src.length && src.length && !/<[^>]*>/.test(v)) {
                v=v.slice(items[startAt].start,items[endAt-1].end);
                s.localNotes=items.length-src.length;
                marker=mfMetaAt(v);
            }
        }
    }
    if(marker>=0) {
        var rescued=mfPreNote(raw,v,s);
        // Recover an interrupted reply locally only. Previously this path
        // stopped at the note; it must not start a new review request.
        // v23: a rescued reply that is short on both lines and sentences
        // is a truncated chapter, not a recovery. Fail so the reader
        // reloads instead of silently losing the tail. Merged lines are
        // fine as long as the sentence count survives.
        if(rescued!==v && mfLines(rescued).length<src.length &&
                mfSentenceCount(mfVisible(rescued))<mfSentenceCount(mfVisible(raw))) {
            s.unsafe=true;return "";
        }
        if(rescued!==v && mfLines(mfLeftBlock(v,marker)).length<src.length)s.recoveredInline=true;
        v=rescued;marker=mfMetaAt(v);
    }
    if(marker>=0 && mfMetaAt(raw)<0){
        v=v.replace(/<(think|analysis|reasoning)(?:\s[^>]*)?>[\s\S]*?<\/\1>\s*/gi,"");
        marker=mfMetaAt(v);
        if(marker>=0){
            var left=mfLeftBlock(v,marker),parts=mfLines(left),need=src.length;
            var start=parts.length ? v.indexOf(parts[0].body,marker+1) : -1;
            if(start<0) {
                var title=/(?:chương|chapter|hồi|quyển)\s*[\dIVXLCDM]+\b/i.exec(v.slice(marker+1));
                if(title)start=marker+1+title.index;
            }
            if(start>=0) {
                other=v.slice(start);
                s.duplicate=!!left;
            }
            if(parts.length && parts.length>=need) v=left;
            else if(other && mfLines(other).length===need && mfMetaAt(other)<0 &&
                    !/<(?:p|div|li|h[1-6])\b/i.test(text)) {
                v=other;other="";
            } else {
                // Never silently drop a missing tail when a note interrupted the story.
                s.unsafe=true;return "";
            }
        }
        s.meta=true;
    }
    if(!v.trim()){s.unsafe=true;return "";}
    var at=mfReplay(src,v);
    if(at>0) {
        other=v.slice(at);
        v=mfLeftBlock(v,at);
        s.duplicate=true;
    }
    if(v!==text) {
        if(text.indexOf(v)===0) s.moves.push([{start:v.length,end:text.length,delta:v.length-text.length}]);
        else s.noMap=true;
    }
    if(other && s.duplicate) {
        try { v=mfCorrectionRows(v,other,s); } catch(ignore) {}
    }
    return v;
}
