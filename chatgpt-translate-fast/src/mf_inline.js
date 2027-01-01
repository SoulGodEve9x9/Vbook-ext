// Inline repairs run on completed Chinese-to-Vietnamese story text. Never
// treat an inline instruction as the end of the chapter.
var mfLetters="A-Za-zÀ-ÖØ-öø-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ";
var mfWord="["+mfLetters+"]";
var mfComma=new RegExp("("+mfWord+"{1,32}),(?=("+mfWord+"{1,32}))","g");
var mfEcho=new RegExp("(^|[^"+mfLetters+"0-9])("+mfWord+"{1,32}(?:[ \\t]+"+mfWord+"{1,32}){1,11})[ \\t]*(?:\\.{3}|…+)[ \\t]*\\2[ \\t]*[:：][ \\t]*\\2(?!["+mfLetters+"0-9])","gi");
var mfInlineHint=/(?:\.{3}|…+)[ \t]*[”"»」』]?[ \t]*(?:(?:re)?write\b|(?:no Chinese(?: characters?)?|replace(?: with)?|better wording|correction)[ \t]*[:：])/i;
var mfNoHanLabel=/[ \t]*(?:\.{3}|…+)[ \t]*([”"»」』]?)[ \t]*no Chinese(?: characters?)?[ \t]*[:：][ \t]*([^.!?…“”"«»「」『』\r\n]{1,400})([.!?]+|$)/gi;
var mfAltTail=new RegExp("[ \\t]*(?:\\.{3}|…+)[ \\t]*(?:(?:re)?write|replace with|better wording|correction)[ \\t]*[:：]?[ \\t]+("+mfWord+"{1,30}(?:[ \\t]+"+mfWord+"{1,30}){1,7})([.!?]|$)","gi");

function mfEchoes(value) {
    if(!/(?:\.{3}|…)/.test(value) || !/[:：]/.test(value))return value;
    // Require three identical multi-word copies and BOTH delimiters.
    return value.replace(mfEcho,"$1$2");
}
function mfBadInsertion(text,src) {
    if(mfNoteRisk(text) && !mfNoteRisk(src))return true;
    if(mfInlineHint.test(text) && !mfInlineHint.test(src))return true;
    if(/(?:^|\s)no Chinese(?: characters?)?\s*[:：]/i.test(text) && !/no Chinese/i.test(src))return true;
    return mfEchoes(text)!==text && !/(?:\.{3}|…)[^.!?。！？\n]{1,85}[:：]/.test(src);
}
function mfJoinSpeech(all,close,tail,stop,at,whole,src) {
    var left=whole.slice(Math.max(0,at-220),at), right=tail.trim();
    if(!right || !left)return all;
    var a=left.split(/[ \t“"«「『,;:]+/), b=right.split(/[ \t]+/), n;
    // Only remove words duplicated across the cut, including a single
    // negative particle. The rest of the continuation still belongs to the book.
    for(n=Math.min(a.length,b.length,10);n;n--) {
        if(a.slice(-n).join(" ").toLowerCase()===b.slice(0,n).join(" ").toLowerCase())break;
    }
    if(!n && !close)return all;
    if(close && whole.charAt(at+all.length)===close)close="";
    if(n && mfRepeatLost(left+" "+right,left+" "+b.slice(n).join(" "),src))
        return "… "+right+stop+close;
    return (n<b.length?" "+b.slice(n).join(" "):"")+stop+close;
}
function mfDropAlternative(all,alt,stop,at,whole,src) {
    // Only remove a short, lower-case variant that repeats the first two
    // words of an existing phrase. A bare English verb is not an instruction.
    if(alt!==alt.toLowerCase() || /(?:^|\s)(?:không|chẳng|chưa|đừng|chớ|ta|ngươi|hắn|nàng)(?:\s|$)/.test(alt))return all;
    var before=whole.slice(Math.max(0,at-100),at).toLowerCase().split(/[\s,;:.!?“”]+/).slice(-8);
    var words=alt.split(/[ \t]+/);
    for(var i=before.length-2;i>=0;i--) {
        if(before[i]===words[0] && before[i+1]===words[1]) {
            if(mfRepeatLost(before.join(" ")+" "+alt,before.join(" "),src))return "… "+alt+stop;
            return stop||".";
        }
    }
    return all;
}
function mfCleanPiece(text,source,formatOnly,state,uncertain) {
    var v=formatOnly || !state || !mfHintWords(text)?text:mfStripLocalNote(text,source,state);
    if(!formatOnly && /\.{3}|…/.test(v)) {
        if(/[:：]/.test(v))v=v.replace(mfEcho,function(all,prefix,phrase,at,body){
            return mfCheckEcho(all,prefix,phrase,at,body,source,state,uncertain);
        });
        if(mfInlineHint.test(v)) {
            if(!/no Chinese/i.test(source))v=v.replace(mfNoHanLabel,function(all,close,tail,stop,at,body){
                return mfJoinSpeech(all,close,tail,stop,at,body,uncertain?"":source);
            });
            if(!/\b(?:(?:re)?write|replace with|better wording|correction)\b/i.test(source))v=v.replace(mfAltTail,function(all,alt,stop,at,body){
                return mfDropAlternative(all,alt,stop,at,body,uncertain?"":source);
            });
        }
    }
    // Prefer the original spelling of a literal CSV field or identifier.
    if(v.indexOf(",")>=0 && /[À-ÖØ-öø-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ]/.test(v)) {
        v=v.replace(mfComma,function(all,a,b){return source.indexOf(a+","+b)>=0?all:a+", ";});
    }
    return v;
}
function mfInlineRow(body,source,formatOnly,state,uncertain) {
    if((formatOnly && body.indexOf(",")<0) || /<(?:code|pre|script|style)\b|^\x60\x60\x60/i.test(body))return body;
    // Keep protected strings byte-for-byte. Do not move an edit across a tag,
    // an entity, a placeholder, a link or a literal example.
    var protectedText=mfFixed(), pos=0, out=[], match;
    while((match=protectedText.exec(body))) {
        out.push(mfCleanPiece(body.slice(pos,match.index),source,formatOnly,state,uncertain),match[0]);
        pos=protectedText.lastIndex;
    }
    out.push(mfCleanPiece(body.slice(pos),source,formatOnly,state,uncertain));
    var clean=out.join("");
    if(!formatOnly && state && !uncertain && !pos) {
        if(/^第/.test(source))clean=mfHeadingNumber(source,clean,state);
        if(/[，,！!?？、…“「『«"]/.test(source))clean=mfRestoreSpans(source,clean,state);
    }
    if(!formatOnly && state && !uncertain && pos && /^<(?:b|i|em|strong|span)\b/i.test(clean)){
        var wrapper=/^(<(b|i|em|strong|span)\b[^>]*>)([^<>]+)(<\/\2>)$/i.exec(clean);
        if(wrapper && !mfTokens(wrapper[3]))clean=wrapper[1]+mfRestoreSpans(source,wrapper[3],state)+wrapper[4];
    }
    return clean;
}
function mfCleanInline(raw,text,state) {
    var parts=mfLines(text), originals=state.sourceRows||mfLines(raw);
    if(parts.length<originals.length) {
        var restored=mfRestoreRows(originals,parts,text,state);
        if(restored!==text){text=restored;parts=mfLines(text);}
    }
    var aligned=parts.length===originals.length, merged=aligned?null:mfMergedMap(originals,parts);
    state.initialData=text;state.initialRows=parts;
    var notes=mfHintWords(text);
    var chunks=[], moves=[], pos=0, code=false, fence=false;
    for(var i=0;i<parts.length;i++) {
        var row=parts[i], old=row.body;
        if(/^\x60\x60\x60/.test(old)){fence=!fence;continue;}
        if(fence)continue;
        if(/<(?:code|pre|script|style)\b/i.test(old))code=true;
        if(code) {
            if(/<\/(?:code|pre|script|style)\s*>/i.test(old))code=false;
            continue;
        }
        var source=aligned?originals[i].body:merged?merged[i]:raw;
        if(!/,[^ \t]|…|\.{3}|^(?:Chương|Hồi) /i.test(old) && (!notes || !mfHintWords(old)) && (!aligned && !merged || !mfMaybeRepeat(source)))continue;
        var val=mfInlineRow(old,source,false,state,!aligned && !merged);
        if(val===old || !val.trim() || mfTokens(val)!==mfTokens(old))continue;
        chunks.push(text.slice(pos,row.start),val);
        // Preserve mappings before and after the changed span in the same row.
        var prefix=0, suffix=0, common=Math.min(old.length,val.length);
        while(prefix<common && old.charAt(prefix)===val.charAt(prefix))++prefix;
        while(prefix+suffix<common && old.charAt(old.length-1-suffix)===val.charAt(val.length-1-suffix))++suffix;
        moves.push({start:row.start+prefix,end:row.end-suffix,delta:val.length-old.length});
        pos=row.end;
    }
    if(!moves.length)return text;
    state.inlineRows=(state.inlineRows||0)+moves.length;
    state.moves.push(moves);
    chunks.push(text.slice(pos));
    return chunks.join("");
}
