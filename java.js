// ==== Datos ====
const motos = [
 {modelo:"Honda CBR1000RR",cc:999,hp:214},
 {modelo:"Yamaha YZF-R1",cc:998,hp:200},
 {modelo:"Kawasaki ZX-10R",cc:998,hp:210},
 {modelo:"Suzuki GSX-R750",cc:750,hp:150},
 {modelo:"BMW S1000R",cc:999,hp:165},
 {modelo:"Ducati Panigale V4",cc:1103,hp:215},
 {modelo:"Aprilia RSV4",cc:1099,hp:217},
 {modelo:"Ducati Streetfighter V4",cc:1103,hp:208},
 {modelo:"Kawasaki Z900",cc:948,hp:125},
 {modelo:"Kawasaki Z1000",cc:1043,hp:140},
 {modelo:"Yamaha MT-10",cc:998,hp:165}
];
const colores = {
  Honda:"#e74c3c",Yamaha:"#3498db",Kawasaki:"#27ae60",Suzuki:"#2980b9",
  BMW:"#8e44ad",Ducati:"#c0392b",Aprilia:"#d35400","default":"#555"
};

const tbody=document.querySelector("#tabla-motos tbody");
const canvas=document.getElementById("graficoPotencia");
const ctx=canvas.getContext("2d");

function renderTablaYGrafico(lista){
  tbody.innerHTML="";
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(lista.length===0) return;
  const maxHP=Math.max(...lista.map(m=>m.hp));
  const barW=canvas.width/(lista.length);
  ctx.font="10px Inter, sans-serif";
  lista.forEach((m,i)=>{
    const tr=document.createElement("tr");
    tr.innerHTML=`<td>${m.modelo}</td><td>${m.cc}</td><td>${m.hp}</td>`;
    tbody.appendChild(tr);
    const marca=m.modelo.split(" ")[0];
    const color=colores[marca]||colores.default;
    const h=(m.hp/maxHP)*(canvas.height-40);
    const x=i*barW;
    ctx.fillStyle=color;
    ctx.fillRect(x+6,canvas.height-h-30,barW-12,h);
    ctx.fillStyle="#dfefff";
    ctx.fillText(m.hp+" HP",x+8,canvas.height-h-36);
    ctx.save();
    ctx.translate(x+barW/2,canvas.height-6);
    ctx.rotate(-Math.PI/3);
    ctx.fillText(marca,0,0);
    ctx.restore();
  });
}

function filtrar(){
  const marca=document.getElementById("marca").value;
  const cil=document.getElementById("cilindrada").value;
  const filtradas=motos.filter(m=>{
    let ok=true;
    if(marca!=="todas"&&!m.modelo.toLowerCase().includes(marca.toLowerCase())) ok=false;
    if(cil!=="todas"){
      if(cil==="menor800"&&m.cc>=800) ok=false;
      if(cil==="800a1000"&&(m.cc<800||m.cc>1000)) ok=false;
      if(cil==="mayor1000"&&m.cc<=1000) ok=false;
    }
    return ok;
  });
  renderTablaYGrafico(filtradas);
}
document.getElementById("marca").addEventListener("change",filtrar);
document.getElementById("cilindrada").addEventListener("change",filtrar);
renderTablaYGrafico(motos);

const searchInput = document.getElementById('q');
const searchBtn = document.getElementById('searchBtn');

const searchBadge = document.createElement('span'); searchBadge.style.marginLeft='8px'; searchBadge.style.fontWeight='700'; searchBadge.style.color='var(--muted)';
document.querySelector('.search').appendChild(searchBadge);

function clearHighlights(){
  document.querySelectorAll('#catalogo .highlight').forEach(el=>el.classList.remove('highlight'));
}
function performSearch(){
  const q = (searchInput.value||'').trim().toLowerCase();
  const cards = document.querySelectorAll('#catalogo section.card');
  let total = 0;
  clearHighlights();
  cards.forEach(card=>{
    const text = card.textContent.toLowerCase();
    const match = q && text.includes(q);
    card.style.display = q && !match ? 'none' : '';
    if(q && match){ total++; card.classList.add('highlight'); }
  });
  // tender-cards
  document.querySelectorAll('tender-card').forEach(tc=>{
    const text = tc.textContent.toLowerCase();
    const match = q && text.includes(q);
    tc.style.display = q && !match ? 'none' : '';
    if(q && match) total++;
  });
  searchBadge.textContent = q ? (total>0? `${total} resultados` : '0 resultados') : '';
  const first = document.querySelector('#catalogo .highlight');
  if(first){ first.scrollIntoView({behavior:'smooth', block:'center'}); }
}

searchInput?.addEventListener('input', performSearch);
searchInput?.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); performSearch(); } if(e.key==='Escape'){ searchInput.value=''; performSearch(); }});
searchBtn?.addEventListener('click', e=>{ e.preventDefault(); performSearch(); });

// accesibilidad
document.addEventListener('keydown', e=>{ if(e.key==='Tab') document.body.classList.add('user-is-tabbing'); });

// contacto con el perfil
function attachTenderContactButtons(){
  document.querySelectorAll('tender-card').forEach(tc=>{
    if(tc.__contactAttached) return;
    const btn = document.createElement('button'); btn.className='btn'; btn.textContent='✉️ Contactar'; btn.style.marginTop='6px';
    btn.addEventListener('click', ()=>{
      const name = tc.getAttribute('name') || '';
      const phone = tc.getAttribute('phone') || '';
      const address = tc.getAttribute('address') || '';
      const formName = document.getElementById('contact-name');
      const formPhone = document.getElementById('contact-phone');
      const formMessage = document.getElementById('contact-message');
      if(formName) formName.value = name;
      if(formPhone) formPhone.value = phone;
      if(formMessage) formMessage.value = `Hola ${name},\n\nEstoy interesado en información sobre sus servicios.\nDirección: ${address}`;
      location.hash = '#contacto';
      setTimeout(()=>formMessage?.focus(),400);
    });
    tc.parentNode.insertBefore(btn, tc.nextSibling);
    tc.__contactAttached = true;
  });
}
attachTenderContactButtons();
new MutationObserver(attachTenderContactButtons).observe(document.body,{childList:true,subtree:true});

// ---- abrir y cerrar dialogos  ----

// Dialogos
document.querySelectorAll("dialog").forEach(d=>{
  const id=d.id.replace("dialog-","");
  document.getElementById("open-"+id)?.addEventListener("click",()=>d.showModal());
  document.getElementById("close-"+id)?.addEventListener("click",()=>d.close());
});


class TenderCard extends HTMLElement{
  constructor(){
    super();
    const name = this.getAttribute("name") || "Concesionario";
    const phoneRaw = (this.getAttribute("phone") || "").replace(/\D/g,'');
    const address = this.getAttribute("address") || "";
    const intl = "52" + phoneRaw;
    const s=this.attachShadow({mode:"open"});
    const fmtPhone = phoneRaw.length===10 ? `${phoneRaw.slice(0,3)} ${phoneRaw.slice(3,6)} ${phoneRaw.slice(6)}` : phoneRaw;

    s.innerHTML=`
    <style>
    :host{display:block}
        .card{background:linear-gradient(180deg, rgba(255,255,255,0.02), transparent);border-radius:10px;padding:.8rem;border:1px solid rgba(255,255,255,0.03);box-shadow: 0 8px 24px rgba(2,6,23,0.6);display:flex;gap:.6rem;align-items:flex-start;transition:transform .18s ease, box-shadow .18s ease}
        .card:hover{transform:translateY(-6px);box-shadow:0 18px 48px rgba(2,6,23,0.7)}
        .info{flex:1}
        .name{font-weight:700;color:#fff;margin-bottom:.2rem}
        .meta{font-size:.9rem;color:var(--muted);margin-bottom:.25rem}
        .address{font-size:.85rem;color:var(--muted);line-height:1.2}
        .actions{display:flex;flex-direction:column;gap:.45rem;align-items:flex-end}
        a.btn{display:inline-flex;align-items:center;gap:.6rem;padding:.45rem .6rem;border-radius:8px;font-weight:700;text-decoration:none;color:inherit;border:1px solid rgba(255,255,255,0.04);background:transparent}
        a.whatsapp{background:linear-gradient(90deg, rgba(37,211,102,0.14), transparent);color:var(--success);border:none}
        a.call{background:linear-gradient(90deg, rgba(255,107,33,0.06), transparent);color:var(--accent)}
        .chip{font-size:.78rem;color:var(--muted);padding:.15rem .5rem;border-radius:999px;border:1px solid rgba(255,255,255,0.02);background:rgba(255,255,255,0.01)}
      </style>
      <div class="card" role="group" aria-label="Concesionario ${name}">
        <div class="info">
          <div class="name">${name}</div>
          <div class="meta">Tel: <span class="chip">${fmtPhone}</span></div>
          <div class="address">${address}</div>
        </div>
        <div class="actions">
          <a class="btn whatsapp" href="https://api.whatsapp.com/send?phone=${intl}&text=${encodeURIComponent('Hola, quisiera más información')}" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
          <a class="btn call" href="tel:+${intl}">📞 Llamar</a>
        </div>
      </div>
    `;
  }
}
customElements.define("tender-card",TenderCard);
document.addEventListener("DOMContentLoaded", () => {

  const carruseles = document.querySelectorAll(".carrusel");

  carruseles.forEach(carrusel => {
    let imgs = carrusel.querySelectorAll("img");
    let index = 0;

    imgs[index].classList.add("active");

    setInterval(() => {
      imgs[index].classList.remove("active");
      index = (index + 1) % imgs.length;
      imgs[index].classList.add("active");
    }, 3000); // cambia cada 3 segundos
  });

});