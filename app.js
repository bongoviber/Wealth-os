const KEY = "myWealthDataV1";
const defaultData = {
  transactions: [],
  business: [],
  goals: [],
  allocations: [
    {name:"Personal needs", percent:30, color:"#6d8fff"},
    {name:"Savings", percent:20, color:"#58d6a5"},
    {name:"Business reinvestment", percent:25, color:"#b58aff"},
    {name:"Emergency fund", percent:15, color:"#ffb46b"},
    {name:"Enjoyment", percent:10, color:"#55cfe5"}
  ]
};
let data = loadData();
const fmt = n => "TZS " + Math.round(Number(n)||0).toLocaleString("en-US");
const today = () => new Date().toISOString().slice(0,10);
function loadData(){try{return {...structuredClone(defaultData),...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){return structuredClone(defaultData)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));renderAll()}
function sum(list, key, val){return list.filter(x=>x[key]===val).reduce((a,x)=>a+Number(x.amount||0),0)}
function totals(){
  const income=sum(data.transactions,"type","income"), expenses=sum(data.transactions,"type","expense");
  const saved=data.allocations.filter(x=>["Savings","Emergency fund"].includes(x.name)).reduce((s,x)=>s+x.allocated,0);
  return {income,expenses,balance:income-expenses,saved};
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function openModal(id){document.getElementById(id).classList.add("open")}
function closeModals(){document.querySelectorAll(".modal-backdrop").forEach(x=>x.classList.remove("open"))}
function go(view){document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id==="view-"+view));document.querySelectorAll(".nav-item[data-view]").forEach(x=>x.classList.toggle("active",x.dataset.view===view));const labels={overview:"Command Centre",transactions:"Transactions",budget:"Smart Budget",goals:"Savings Goals",business:"Business Finance",intelligence:"Wealth Intelligence",academy:"Wealth Academy",settings:"Settings"};document.getElementById("pageTitle").textContent=labels[view]||"MY WEALTH";document.getElementById("sidebar").classList.remove("open");if(view==="intelligence")renderSnapshot()}
function renderOverview(){
 const t=totals();document.getElementById("totalBalance").textContent=fmt(t.balance);document.getElementById("totalIncome").textContent=fmt(t.income);document.getElementById("totalExpenses").textContent=fmt(t.expenses);document.getElementById("totalSaved").textContent=fmt(t.saved);
 const recent=[...data.transactions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
 document.getElementById("recentRows").innerHTML=recent.length?recent.map(rowHTML).join(""):'<tr><td colspan="4" class="empty-cell">No transactions yet. Add your first one above.</td></tr>';
 const inc=t.income,exp=t.expenses,max=Math.max(inc,exp,1);
 document.getElementById("overviewChart").innerHTML=inc+exp?`<div class="chart-pair"><div class="chart-bar" style="height:${Math.max(3,inc/max*100)}%" title="Income ${fmt(inc)}"></div><div class="chart-bar expense" style="height:${Math.max(3,exp/max*100)}%" title="Expenses ${fmt(exp)}"></div></div><div style="align-self:end;padding-bottom:8px;color:#8190af;font-size:9px">All recorded time</div>`:'<div class="empty-state">Add transactions to see your money movement.</div>';
 let title="Your financial workspace is ready.",text="Add your first income or expense. I'll help you understand the numbers and plan your next move.";
 if(t.income){title=t.balance>=0?"You're keeping money in your records.":"Your recorded expenses are higher than income.";text=`You've recorded ${fmt(t.income)} income and ${fmt(t.expenses)} expenses. Your current recorded balance is ${fmt(t.balance)}. Review your budget before making new commitments.`}
 document.getElementById("insightTitle").textContent=title;document.getElementById("insightText").textContent=text;
}
function rowHTML(x){return `<tr><td>${esc(x.description)}</td><td>${esc(x.category||"—")}</td><td>${x.type==="income"?'<span class="amount-income">Income</span>':'<span class="amount-expense">Expense</span>'}</td><td>${esc(x.date)}</td><td class="right ${x.type==="income"?"amount-income":"amount-expense"}">${x.type==="income"?"+":"−"}${fmt(x.amount)}</td><td><button class="row-delete" data-delete-transaction="${x.id}" title="Delete">×</button></td></tr>`}
function renderTransactions(){
 const q=(document.getElementById("transactionSearch")?.value||"").toLowerCase(),type=document.getElementById("typeFilter")?.value||"all";
 const rows=[...data.transactions].filter(x=>(type==="all"||x.type===type)&&(`${x.description} ${x.category}`.toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date));
 document.getElementById("transactionRows").innerHTML=rows.length?rows.map(rowHTML).join(""):'<tr><td colspan="6" class="empty-cell">No matching transactions.</td></tr>';
}
function renderBudget(){
 const box=document.getElementById("budgetRows");
 box.innerHTML=data.allocations.map((a,i)=>`<div class="budget-row"><div><div class="budget-label">${esc(a.name)}</div><div class="progress-track" style="margin-top:8px"><div class="progress-fill" style="width:${Math.max(0,Math.min(100,a.percent))}%;background:${a.color}"></div></div></div><input class="field allocation-input" type="number" min="0" max="100" value="${a.percent}" data-index="${i}"></div>`).join("");
 const total=data.allocations.reduce((s,a)=>s+Number(a.percent),0);document.getElementById("allocationTotal").textContent=total+"%";document.getElementById("allocationTotal").style.color=total===100?"#58d6a5":"#ffb46b";renderScenario();
}
function renderScenario(){
 const amount=Math.max(0,Number(document.getElementById("scenarioAmount")?.value)||0);
 document.getElementById("scenarioResults").innerHTML=data.allocations.map(a=>`<div class="scenario-line"><span>${esc(a.name)} (${a.percent}%)</span><b>${fmt(amount*a.percent/100)}</b></div>`).join("");
}
function renderGoals(){
 const grid=document.getElementById("goalGrid");
 grid.innerHTML=data.goals.length?data.goals.map(g=>{const pct=Math.min(100,Math.round(g.saved/g.target*100));return `<article class="panel goal-card"><div class="eyebrow">SAVINGS TARGET</div><h3>${esc(g.name)}</h3><div class="goal-amount">${fmt(g.saved)} <small style="font-size:10px;color:#8291b0;font-weight:400">of ${fmt(g.target)}</small></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="goal-meta"><span>${pct}% complete</span><span>${fmt(Math.max(0,g.target-g.saved))} to go</span></div><form class="goal-add" data-goal-id="${g.id}"><input class="field" type="number" min="1" name="amount" placeholder="Add contribution" required><button class="primary-btn">＋</button></form></article>`}).join(""):'<div class="panel empty-state">No goals yet. Create your first savings goal.</div>';
}
function renderBusiness(){
 const rev=sum(data.business,"type","revenue"),cost=sum(data.business,"type","cost");
 document.getElementById("bizRevenue").textContent=fmt(rev);document.getElementById("bizCosts").textContent=fmt(cost);document.getElementById("bizProfit").textContent=fmt(rev-cost);
 const rows=[...data.business].sort((a,b)=>b.date.localeCompare(a.date));
 document.getElementById("businessRows").innerHTML=rows.length?rows.map(x=>`<tr><td>${esc(x.project)}</td><td>${esc(x.detail||"—")}</td><td>${x.type==="revenue"?'<span class="amount-income">Revenue</span>':'<span class="amount-expense">Cost</span>'}</td><td>${esc(x.date)}</td><td class="right">${fmt(x.amount)}</td><td><button class="row-delete" data-delete-business="${x.id}">×</button></td></tr>`).join(""):'<tr><td colspan="6" class="empty-cell">No business records yet.</td></tr>';
}
function renderSnapshot(){const t=totals();document.getElementById("intelBalance").textContent=fmt(t.balance);document.getElementById("intelIncome").textContent=fmt(t.income);document.getElementById("intelExpenses").textContent=fmt(t.expenses);document.getElementById("intelGoals").textContent=data.goals.length+" active"}
function renderAll(){renderOverview();renderTransactions();renderBudget();renderGoals();renderBusiness();renderSnapshot()}
function addChat(text,who){const el=document.createElement("div");el.className="chat-message "+who;el.innerHTML=esc(text).replace(/\n/g,"<br>");document.getElementById("chatArea").appendChild(el);document.getElementById("chatArea").scrollTop=99999}
function assistantReply(q){
 const s=q.toLowerCase(),t=totals();let answer="";
 const num=s.match(/(?:tzs\s*)?([\d,]+)\s*(?:tzs)?/);const amount=num?Number(num[1].replace(/,/g,"")):100000;
 if(/summar|financial position|my finances|balance/.test(s))answer=`Here is your recorded snapshot:\n• Income: ${fmt(t.income)}\n• Expenses: ${fmt(t.expenses)}\n• Recorded balance: ${fmt(t.balance)}\n• Savings and emergency allocations from income: ${fmt(t.saved)}\n\nThis is based only on entries you've added here. Check that your records are complete.`;
 else if(/split|distribut|allocat|receive|income/.test(s)){answer=`For a hypothetical income of ${fmt(amount)}, your current plan suggests:\n`+data.allocations.map(a=>`• ${a.name}: ${fmt(amount*a.percent/100)} (${a.percent}%)`).join("\n")+`\n\nThis is a planning example, not an automatic transfer. Adjust the percentages to match essential costs and obligations.`}
 else if(/save|saving|goal/.test(s))answer="Start with a small target you can reach consistently. Choose a purpose, set a realistic amount and add contributions whenever you can. Try to build an emergency buffer before taking financial risks. Avoid saving money you need for essential bills or debt payments.";
 else if(/profit|business|revenue|cost/.test(s)){const rev=sum(data.business,"type","revenue"),cost=sum(data.business,"type","cost");answer=`Your business records show:\n• Revenue: ${fmt(rev)}\n• Costs: ${fmt(cost)}\n• Estimated profit: ${fmt(rev-cost)}\n\nProfit here is only as accurate as the business entries you record. Include hosting, internet, tools, payment fees and other business costs.`}
 else if(/debt|loan|borrow/.test(s))answer="List each debt with its remaining balance, interest rate, minimum payment and due date. Keep essential payments current where possible. Paying high-interest debt often deserves priority, but keep enough for basic needs and a small emergency buffer. Avoid borrowing to invest in something uncertain.";
 else if(/invest/.test(s))answer="Before investing, build basic savings, understand your risk, check fees and only use money you can afford to leave invested or potentially lose. Be cautious of guaranteed high returns and pressure to send money quickly. Learn about regulated providers in your country before committing.";
 else answer="I can help with your recorded money snapshot, income allocation scenarios, savings habits and basic business revenue-versus-cost calculations. Try asking: “Summarize my finances”, “How should I split TZS 100,000?” or “How can I start saving?”";
 return answer;
}
document.getElementById("navigation").addEventListener("click",e=>{const b=e.target.closest("[data-view]");if(b)go(b.dataset.view)});
document.addEventListener("click",e=>{
 const opener=e.target.closest("[data-open]");if(opener)openModal(opener.dataset.open);
 if(e.target.closest("[data-close]"))closeModals();
 const nav=e.target.closest("[data-go]");if(nav)go(nav.dataset.go);
 const del=e.target.closest("[data-delete-transaction]");if(del&&confirm("Delete this transaction?")){data.transactions=data.transactions.filter(x=>x.id!==del.dataset.deleteTransaction);save();toast("Transaction deleted")}
 const bd=e.target.closest("[data-delete-business]");if(bd&&confirm("Delete this business entry?")){data.business=data.business.filter(x=>x.id!==bd.dataset.deleteBusiness);save();toast("Business entry deleted")}
 const prompt=e.target.closest("[data-prompt]");if(prompt){document.getElementById("chatInput").value=prompt.dataset.prompt;document.getElementById("chatForm").requestSubmit()}
});
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModals()}));
document.getElementById("menuBtn").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("transactionForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);data.transactions.push({id:crypto.randomUUID(),description:f.get("description"),type:f.get("type"),category:f.get("category"),amount:Number(f.get("amount")),date:f.get("date")});save();e.target.reset();e.target.elements.date.value=today();closeModals();toast("Transaction saved")});
document.getElementById("goalForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);data.goals.push({id:crypto.randomUUID(),name:f.get("name"),target:Number(f.get("target")),saved:Number(f.get("saved"))||0});save();e.target.reset();closeModals();toast("Savings goal created")});
document.getElementById("businessForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);data.business.push({id:crypto.randomUUID(),project:f.get("project"),detail:f.get("detail"),type:f.get("type"),amount:Number(f.get("amount")),date:f.get("date")});save();e.target.reset();e.target.elements.date.value=today();closeModals();toast("Business entry saved")});
document.getElementById("transactionSearch").addEventListener("input",renderTransactions);document.getElementById("typeFilter").addEventListener("change",renderTransactions);
document.getElementById("scenarioAmount").addEventListener("input",renderScenario);
document.getElementById("budgetRows").addEventListener("input",e=>{if(e.target.matches(".allocation-input")){data.allocations[Number(e.target.dataset.index)].percent=Math.max(0,Math.min(100,Number(e.target.value)||0));const total=data.allocations.reduce((s,a)=>s+a.percent,0);document.getElementById("allocationTotal").textContent=total+"%";document.getElementById("allocationTotal").style.color=total===100?"#58d6a5":"#ffb46b";renderScenario()}});
document.getElementById("saveBudget").addEventListener("click",()=>{const total=data.allocations.reduce((s,a)=>s+a.percent,0);if(total!==100){toast("Your allocation must total exactly 100%");return}save();toast("Allocation plan saved")});
document.getElementById("goalGrid").addEventListener("submit",e=>{if(!e.target.matches(".goal-add"))return;e.preventDefault();const goal=data.goals.find(g=>g.id===e.target.dataset.goalId);const amount=Number(new FormData(e.target).get("amount"));if(goal&&amount>0){goal.saved+=amount;save();toast("Goal contribution added") }});
document.getElementById("chatForm").addEventListener("submit",e=>{e.preventDefault();const input=document.getElementById("chatInput"),q=input.value.trim();if(!q)return;addChat(q,"user");addChat(assistantReply(q),"bot");input.value=""});
document.getElementById("exportData").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="my-wealth-backup.json";a.click();URL.revokeObjectURL(a.href);toast("Backup exported")});
document.getElementById("importData").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const imported=JSON.parse(await file.text());if(!Array.isArray(imported.transactions)||!Array.isArray(imported.allocations))throw Error();data={...structuredClone(defaultData),...imported};save();toast("Backup restored")}catch(err){toast("That backup file is not valid")}e.target.value=""});
document.getElementById("resetData").addEventListener("click",()=>{if(confirm("This permanently deletes all MY WEALTH data saved in this browser. Export a backup first if needed. Continue?")){data=structuredClone(defaultData);save();toast("Local data deleted")}});
document.querySelectorAll(".modal form input[type=date]").forEach(x=>x.value=today());
document.getElementById("dateLabel").textContent=new Intl.DateTimeFormat("en",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date()).toUpperCase();
renderAll();
  
