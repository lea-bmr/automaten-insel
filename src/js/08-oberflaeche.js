/* =========================================================
   OVERLAYS
   ========================================================= */
const ov=document.getElementById("ov"),ovBox=document.getElementById("ovBox");
function showOv(html){ovBox.innerHTML=html;ov.classList.remove("hidden");mode="ui";}
function closeOv(){if(ov.classList.contains("hidden")||mode==="menu")return;if(ovBox.dataset.lock==="1"&&!confirm("Mission verlassen? Dein Fortschritt in dieser Mission bleibt gespeichert."))return;ov.classList.add("hidden");ovBox.dataset.lock="";mode="play";if(document.activeElement)document.activeElement.blur();updTask();}
document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{b.blur();if(ovBox.dataset.lock==="1"&&!ov.classList.contains("hidden"))return;if(mode==="play"||mode==="ui")openOv(b.dataset.open);});
function head(t){return `<button class="btn small grey close" onclick="closeOv()">✕</button><h2 class="title">${t}</h2>`;}
function openOv(w){
  ovBox.dataset.lock="";
  if(w==="inv"){showOv(head("🎒 Inventar")+(S.inv.length?`<div class="grid">${S.inv.map(k=>`<div class="item"><div class="ic">${ITEMS[k].ic}</div><b>${ITEMS[k].n}</b><div style="opacity:.85;font-size:14px">${ITEMS[k].d}</div></div>`).join("")}</div>`:`<p>Dein Inventar ist noch leer. Erkunde die Insel!</p>`));}
  if(w==="book"){if(!has("book"))return showOv(head("📒 Handbuch")+"<p>Du hast noch kein Handbuch. Tilda weiß, wo es ist.</p>");
    showOv(head("📒 Mechaniker-Handbuch")+`<p style="margin-top:0">Deine Wissenskarten. Übertrage sie auch in dein Papier-Handbuch!</p><div class="grid">${CARD_ORDER.map(k=>{const c=CARDS[k];const got=c&&S.cards.includes(k);return got?`<div class="item" style="background:#fffbe6;color:#10213a;border-color:#ffb703"><div style="font:900 italic 18px sans-serif;color:#b35c00;text-transform:uppercase">${c.t}</div><div style="font-size:15px;margin:6px 0">${c.x}</div><div style="font-size:14px;background:#eef4ff;border-radius:8px;padding:6px">${c.b}</div></div>`:`<div class="item locked"><div class="ic">❔</div><b>${c?"???":"???"}</b><div style="font-size:13px;opacity:.8">Noch nicht gefunden</div></div>`;}).join("")}</div>`);}
  if(w==="mis"){let h=head("🗺️ Missionen")+`<h3 style="margin:6px 0">Hauptmissionen</h3>`;
    MAIN.forEach((m,i)=>{const done=S.f[m.id+"done"];const open=m.id==="m1"||un(m.id);let tag;
      if(done)tag=`<span class="tag t-ok">✓ geschafft</span>`;else if(open&&PLAYABLE.includes(m.id))tag=`<span class="tag t-on">▶ aktiv</span>`;else if(open)tag=`<span class="tag t-soon">freigegeben · kommt bald</span>`;else tag=`<span class="tag t-lock">🔒 Freigabe durch Lehrkraft</span>`;
      h+=`<div class="mrow"><span><b>${i+1}. ${m.t}</b> <span style="opacity:.7">· ${m.o}</span></span>${tag}</div>`;});
    h+=`<h3 style="margin:14px 0 6px">Nebenmissionen</h3>`;
    SIDE.forEach((p,i)=>{h+=`<div style="font-weight:800;margin-top:8px">Paket ${i+1} · ${p.lvl} ${un(p.pk)?'<span class="tag t-soon">freigegeben · kommt bald</span>':'<span class="tag t-lock">🔒 Freigabe durch Lehrkraft</span>'}</div>`;p.list.forEach(n=>h+=`<div class="mrow ${un(p.pk)?"":"item locked"}" style="margin-left:14px"><span>⭐ ${n}</span></div>`);});
    showOv(h);}
  if(w==="save"){const code=makeCode();showOv(head("💾 Fortschrittscode")+`<p style="margin-top:0">Kopiere diesen Code und speichere ihn gut (z. B. in einer Datei oder Notiz). Mit dem Code spielst du <b>genau an dieser Stelle</b> weiter.</p><div class="light"><textarea id="codeBox" rows="4" readonly>${code}</textarea></div><div class="row" style="margin-top:12px;justify-content:space-between"><span>Spieler: <b>${esc(S.name)}</b></span><button class="btn" id="bCopy">📋 Code kopieren</button></div>`);
    document.getElementById("bCopy").onclick=()=>copyText(code);document.getElementById("codeBox").onclick=e=>e.target.select();}
  if(w==="teach"){showOv(head("🔒 Lehrkraft-Freigabe")+`<p style="margin-top:0">Nur für die Lehrkraft: Passwort eingeben, um eine Mission oder ein Nebenmissions-Paket freizugeben.</p><div class="light"><input type="text" id="inPw" placeholder="Passwort" autocomplete="off"></div><div id="pwMsg" style="font-weight:800;margin-top:8px;min-height:24px"></div><div class="row" style="justify-content:flex-end"><button class="btn" id="bPw">Freigeben</button></div><div style="margin-top:10px;font-size:14px;opacity:.85">Bisher freigegeben: ${S.un.length?S.un.map(unName).join(", "):"nichts"}</div>`);
    const inp=document.getElementById("inPw");inp.focus();const go=()=>{const k=PW[hsh(inp.value)];const msg=document.getElementById("pwMsg");
      if(!k){msg.style.color="#ffb3b3";msg.textContent="Falsches Passwort.";return;}
      if(!un(k))S.un.push(k);msg.style.color="#8dffa8";msg.textContent="✓ Freigegeben: "+unName(k);inp.value="";autosave();updTask();};
    document.getElementById("bPw").onclick=go;inp.onkeydown=e=>{if(e.key==="Enter")go();};}
}
function unName(k){const m=MAIN.find(x=>x.id===k);if(m)return "Mission "+(MAIN.indexOf(m)+1)+" – "+m.t;const i=SIDE.findIndex(p=>p.pk===k);return "Nebenmissionen Paket "+(i+1)+" ("+SIDE[i].lvl+")";}
function esc(t){return String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function copyText(t){const done=()=>toast("📋 Code kopiert!");if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t).then(done,fallback);}else fallback();
  function fallback(){const ta=document.getElementById("codeBox")||document.createElement("textarea");ta.value=t;if(!ta.parentNode)document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(e){toast("Bitte den Code markieren und mit Strg+C kopieren.");}}}

/* =========================================================
   WISSENSKARTE
   ========================================================= */
function showCard(key,onDone){
  const c=CARDS[key];const prev=ovBox.innerHTML;
  ovBox.innerHTML=`<div class="wcard"><div style="font-size:13px;font-weight:800;color:#b35c00">📒 NEUE WISSENSKARTE</div><div class="wt">${c.t}</div><div class="wx">${c.x}</div><div class="wb">${c.b}</div><hr style="border:0;border-top:2px dashed #ffd27a;margin:14px 0"><div style="font-weight:800;font-size:17px">Prüfe dich: ${c.q}</div><div class="qopts" id="cq">${c.o.map((t,i)=>`<button class="qopt" data-i="${i}">${t}</button>`).join("")}</div><div id="cqMsg" style="margin-top:8px;font-weight:700;min-height:22px"></div></div>`;
  document.querySelectorAll("#cq .qopt").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;const m=document.getElementById("cqMsg");
    if(i!==c.c){b.classList.add("bad");m.style.color="#c1121f";m.textContent="Noch nicht. Tipp: "+c.h;return;}
    b.classList.add("good");m.style.color="#2a9d50";m.textContent="Richtig! Die Karte kommt in dein Handbuch.";
    if(!S.cards.includes(key))S.cards.push(key);autosave();
    setTimeout(()=>{toast("📒 Wissenskarte „"+c.t+"“ gesammelt");onDone();},900);});
}

