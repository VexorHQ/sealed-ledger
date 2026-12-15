const people=[{n:"Amara Chen",r:"Protocol lead",s:5200},{n:"Diego Ramos",r:"Frontend",s:4100},{n:"Priya Nair",r:"Community",s:3400}];
let role="member",raised=false,approved=false;const cap=14000,logEl=document.getElementById("log");
const notes={member:"You see policy, cap and approvals. Salaries are ciphertext to you.",admin:"You manage encrypted entries. You cannot decrypt salaries without scoped grants.",employee:"You can decrypt only your own payslip (Amara). Others stay sealed.",auditor:"Scoped grant: totals pass/fail only, expires in 7 days. Every access is logged."};
function log(m){const li=document.createElement("li");li.textContent=new Date().toLocaleTimeString()+" — "+m;logEl.prepend(li)}
async function cipher(v){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("sealed"+v+raised));return "0x"+[...new Uint8Array(b)].slice(0,10).map(x=>x.toString(16).padStart(2,"0")).join("")+"…"}
async function render(){document.getElementById("roleNote").textContent=notes[role];const tb=document.getElementById("rows");tb.innerHTML="";
for(const [i,p] of people.entries()){const amt=Math.round(p.s*(raised?1.05:1));const canSee=(role==="employee"&&i===0);
const tr=document.createElement("tr");tr.innerHTML=`<td>${p.n}</td><td>${p.r}</td><td>${canSee?"$"+amt.toLocaleString():'<span class="bar">████████</span><span class="cipher">'+await cipher(amt)+"</span>"}</td><td>${canSee?'<span class="open">OPEN — your key</span>':'<span class="sealed">■ SEALED</span>'}</td>`;tb.appendChild(tr)}
document.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c.dataset.role===role))}
document.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{role=c.dataset.role;log("Viewed as "+role);render()});
document.getElementById("raise").onclick=()=>{if(raised)return log("Raise already applied");raised=true;log("5% raise applied to encrypted salaries (FHE.add in production)");render()};
document.getElementById("check").onclick=()=>{const total=people.reduce((a,p)=>a+p.s*(raised?1.05:1),0);const pass=total<=cap;document.getElementById("capResult").textContent=pass?"PASS — within approved cap":"FAIL — exceeds cap";log("Budget cap check: "+(pass?"PASS":"FAIL")+" (total not revealed)")};
document.getElementById("approve").onclick=()=>{approved=true;document.getElementById("status").textContent="Approved";log("Payroll approved by 2 signers; breakdown stays encrypted")};
document.getElementById("export").onclick=()=>{const blob=new Blob([[...logEl.children].map(x=>x.textContent).join("\n")],{type:"text/plain"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="sealed-ledger-audit-log.txt";a.click()};
log("Payroll draft created with encrypted salaries");render();
