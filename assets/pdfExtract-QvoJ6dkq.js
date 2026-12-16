import{A as e}from"./index-Thf9McKT.js";import{t}from"./jszip.min-CXOIRVVQ.js";var n=e(t(),1);async function r(e,t,n){let r=t&&t.length>0?t:Array.from({length:e.numPages},(e,t)=>t+1),i=[];for(let t=0;t<r.length;t++){let a=r[t];n?.(Math.round(t/Math.max(1,r.length)*90),`Extracting text from page ${a}...`);let o=await e.getPage(a);try{let e=o.getViewport({scale:1}),t=await o.getTextContent(),n=[];for(let e of t.items){if(!(`str`in e)||!e.str)continue;let t=e.transform||[12,0,0,12,0,0],r=Math.max(6,Math.round(Math.hypot(t[0],t[1])*10)/10);n.push({str:e.str,x:t[4],y:t[5],width:e.width||0,fontSize:r,fontName:e.fontName||``})}let r=[...n].sort((e,t)=>t.y-e.y||e.x-t.x),s=[];for(let e of r){let t=Math.max(3,e.fontSize*.45),n=s.find(n=>Math.abs(n.y-e.y)<=t);n?n.items.push(e):s.push({y:e.y,fontSize:e.fontSize,text:``,items:[e]})}for(let e of s){e.items.sort((e,t)=>e.x-t.x);let t=``,n=-1/0;for(let r of e.items)t&&r.x-n>Math.max(2,r.fontSize*.22)&&(t+=` `),t+=r.str,n=r.x+r.width;e.text=t.replace(/\s+/g,` `).trim(),e.fontSize=Math.max(...e.items.map(e=>e.fontSize))}let c=s.filter(e=>e.text.length>0);i.push({pageNumber:a,width:e.width,height:e.height,lines:c,items:n,text:c.map(e=>e.text).join(`
`)})}finally{o.cleanup()}}return i}function i(e){if(e.lines.length===0)return[];let t=[];for(let n of e.lines){let e=[],r=``,i=-1/0;for(let t of n.items){let n=t.x-i;r&&n>Math.max(12,t.fontSize*1.1)?(e.push(r.trim()),r=t.str):(r&&n>Math.max(1.5,t.fontSize*.2)&&(r+=` `),r+=t.str),i=t.x+t.width}r.trim()&&e.push(r.trim()),e.length>0&&t.push(e)}return t}function a(e){return/[",\n\r]/.test(e)?`"${e.replace(/"/g,`""`)}"`:e}function o(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&apos;`)}async function s(e,t){let r=new n.default;r.file(`mimetype`,`application/epub+zip`,{compression:`STORE`}),r.file(`META-INF/container.xml`,`<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`);let i=[`<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`],a=[],s=[];t.forEach((e,t)=>{let n=`ch${t+1}`,c=`${n}.xhtml`;i.push(`<item id="${n}" href="${c}" media-type="application/xhtml+xml"/>`),a.push(`<itemref idref="${n}"/>`),s.push(`<li><a href="${c}">${o(e.title)}</a></li>`);let l=e.paragraphs.filter(e=>e.trim().length>0).map(e=>`<p>${o(e)}</p>`).join(`
    `);r.file(`OEBPS/${c}`,`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>${o(e.title)}</title>
  <meta charset="utf-8"/>
</head>
<body>
  <h1>${o(e.title)}</h1>
  ${l||`<p></p>`}
</body>
</html>`)}),r.file(`OEBPS/nav.xhtml`,`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head><title>Table of Contents</title><meta charset="utf-8"/></head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>Contents</h1>
    <ol>
      ${s.join(`
      `)}
    </ol>
  </nav>
</body>
</html>`);let c=`urn:uuid:${Date.now()}`,l=new Date().toISOString().replace(/\.\d+Z$/,`Z`);return r.file(`OEBPS/content.opf`,`<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${c}</dc:identifier>
    <dc:title>${o(e)}</dc:title>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">${l}</meta>
  </metadata>
  <manifest>
    ${i.join(`
    `)}
  </manifest>
  <spine>
    ${a.join(`
    `)}
  </spine>
</package>`),r.generateAsync({type:`uint8array`,mimeType:`application/epub+zip`})}export{r as a,i,a as n,o as r,s as t};