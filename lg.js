/* Deadpool 2027 — league switching shared by every page.
   Leagues come from the "League" column of the Picks tab; the page shows the one in ?league=,
   else the last one viewed on this device, else the first league in the sheet. */
window.DPL=(function(){
  const slug=s=>String(s||"").trim().toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const want=slug(new URLSearchParams(location.search).get("league"));
  let mem="";try{mem=localStorage.getItem("dp_league")||""}catch(e){}

  const css=`.lgbar{background:#0b1e4d;border-bottom:1px solid #1d2a4d}
.lgbar .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:6px 6px;padding-top:7px;padding-bottom:7px}
.lgbar span{flex:none;color:#9db4e8;font:700 12px "Roboto Condensed",Arial,sans-serif;text-transform:uppercase;letter-spacing:.6px;margin-right:4px}
.lgbar a{flex:none;color:#fff;text-decoration:none;font:700 italic 14px Oswald,Arial,sans-serif;text-transform:uppercase;padding:5px 12px;border:1px solid #2c4a8c;background:#06132f;transform:skewX(-10deg)}
.lgbar a b{display:inline-block;transform:skewX(10deg);font-weight:700}
.lgbar a:hover,.lgbar a:focus-visible{border-color:#ffd100;outline:none}
.lgbar a.on{background:#ffd100;color:#050a1a;border-color:#ffd100}`;

  function bar(leagues,cur){
    if(leagues.length<2)return;
    let el=document.getElementById("lgbar");
    if(!el){
      const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
      el=document.createElement("div");el.id="lgbar";el.className="lgbar";
      const nav=document.querySelector("nav");(nav||document.body.firstChild).after(el);
    }
    el.innerHTML=`<div class="wrap" role="navigation" aria-label="Choose league"><span>League</span>${leagues.map(l=>
      `<a href="?league=${encodeURIComponent(l.slug)}${esc(location.hash)}"${l.slug===cur.slug?' class="on" aria-current="page"':""}><b>${esc(l.name)}</b></a>`).join("")}</div>`;
  }
  function links(cur){
    if(!cur.slug)return;
    document.querySelectorAll('a[href^="index.html"],a[href^="ideas.html"],a[href^="draft.html"]').forEach(a=>{
      const [p,h]=a.getAttribute("href").split("#");
      a.setAttribute("href",p.split("?")[0]+"?league="+encodeURIComponent(cur.slug)+(h?"#"+h:""));
    });
    try{
      const u=new URL(location.href);
      if(u.searchParams.get("league")!==cur.slug){u.searchParams.set("league",cur.slug);history.replaceState(null,"",u)}
    }catch(e){}
  }
  /* P = Picks CSV rows including the header. Returns {leagues, cur, rows, col}. */
  function pick(P){
    const head=(P[0]||[]).map(x=>String(x).trim().toLowerCase());
    const col=head.indexOf("league");
    const names=[];
    if(col>=0)P.slice(1).forEach(r=>{const n=String(r[col]||"").trim();if(n&&!names.includes(n))names.push(n)});
    const leagues=names.map(n=>({name:n,slug:slug(n)}));
    const cur=leagues.find(l=>l.slug===want)||leagues.find(l=>l.slug===mem)||leagues[0]||{name:"",slug:""};
    try{if(cur.slug)localStorage.setItem("dp_league",cur.slug)}catch(e){}
    const rows=col<0?P.slice(1):P.slice(1).filter(r=>String(r[col]||"").trim()===cur.name);
    bar(leagues,cur);links(cur);
    if(cur.name&&!document.title.includes(cur.name))document.title=document.title+" · "+cur.name;
    return {leagues,cur,rows,col};
  }
  return {pick,slug};
})();
