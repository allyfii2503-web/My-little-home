(() => {
const KEY='my-little-home-v2';
const initial={
 transactions:[], shopping:[], chores:[], weights:[],
 family:[{id:'adult1',name:'Saya',role:'Dewasa',age:'',emoji:'👩'},{id:'child1',name:'Anak',role:'Anak',age:'2 tahun',emoji:'🧸'}],
 recipes:[
  {id:'r1',name:'Sup ayam sayur',ingredients:'ayam, wortel, kentang, bawang putih',steps:'Rebus ayam hingga empuk. Masukkan sayur dan bumbu, masak sampai matang.',time:'35 menit'},
  {id:'r2',name:'Telur dadar bayam',ingredients:'telur, bayam, bawang merah',steps:'Iris bayam dan bawang. Campur dengan telur, lalu masak hingga matang.',time:'15 menit'},
  {id:'r3',name:'Tumis tahu wortel',ingredients:'tahu, wortel, bawang putih, kecap',steps:'Tumis bawang, masukkan wortel dan tahu. Tambahkan sedikit kecap dan masak hingga matang.',time:'20 menit'}
 ],
 mealPlan:[], budget:2000000
};
let state; try{state=JSON.parse(localStorage.getItem(KEY))||structuredClone(initial)}catch{state=structuredClone(initial)}
const $=s=>document.querySelector(s), money=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const today=()=>new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function empty(t){return `<div class="empty">${t}</div>`}
function field(label,name,placeholder='',type='text',extra=''){return `<div class="field ${extra}"><label>${label}</label><input name="${name}" type="${type}" placeholder="${placeholder}" required></div>`}
function page(title,html){$('#pageTitle').textContent=title;$('#pageContent').innerHTML=html}
function nav(){let p=location.hash.slice(1)||'dashboard';document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page===p));return p}
function render(){
 $('#todayLabel').textContent=today();let p=nav();
 if(p==='dashboard')dashboard();
 else if(p==='finance')finance();
 else if(p==='shopping')shopping();
 else if(p==='meals')meals();
 else if(p==='recipes')recipes();
 else if(p==='chores')chores();
 else if(p==='family')family();
 else if(p==='weight')weight();
}
function dashboard(){
 page('Beranda keluarga',$('#dashboardTemplate').innerHTML);
 const income=state.transactions.filter(x=>x.type==='income').reduce((a,x)=>a+x.amount,0), expense=state.transactions.filter(x=>x.type==='expense').reduce((a,x)=>a+x.amount,0);
 const open=state.chores.filter(x=>!x.done).length, buy=state.shopping.filter(x=>!x.done).length;
 $('#dashboardStats').innerHTML=[['♡','Saldo tercatat',money(income-expense)],['⌂','Tugas tersisa',open],['♧','Belanja tersisa',buy],['✿','Anggota keluarga',state.family.length]].map(x=>`<div class="stat-card"><div class="stat-icon">${x[0]}</div><div><small>${x[1]}</small><b>${x[2]}</b></div></div>`).join('');
 $('#dashChores').innerHTML=state.chores.filter(x=>!x.done).slice(0,4).map(x=>`<div class="mini-row"><span>☐</span><div class="grow">${esc(x.name)}<small>${esc(x.when||'Belum dijadwalkan')}</small></div></div>`).join('')||empty('Belum ada tugas rumah. Tambahkan dari menu planner.');
 $('#dashFinance').innerHTML=`<div class="mini-row"><div class="grow">Pemasukan<small>Total tercatat</small></div><b class="positive">${money(income)}</b></div><div class="mini-row"><div class="grow">Pengeluaran<small>Total tercatat</small></div><b class="negative">${money(expense)}</b></div>`;
 const plan=state.mealPlan[0];$('#dashMeal').innerHTML=plan?`<b>${esc(plan.day)} · ${esc(plan.menu)}</b><small class="muted">Menu yang direncanakan</small>`:empty('Belum ada menu yang direncanakan.');
 $('#dashShopping').innerHTML=state.shopping.filter(x=>!x.done).slice(0,4).map(x=>`<div class="mini-row"><span>○</span><div class="grow">${esc(x.name)}<small>${esc(x.qty||'')}</small></div></div>`).join('')||empty('Daftar belanja masih kosong.');
}
function finance(){
 page('Keuangan keluarga',`<div class="page-grid"><section class="panel"><h3>Catat transaksi</h3><form id="financeForm" class="form-grid">${field('Keterangan','note','Contoh: belanja sayur') }<div class="field"><label>Jenis</label><select name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></div>${field('Nominal (Rp)','amount','50000','number')}<div class="field"><label>Tanggal</label><input name="date" type="date" value="${new Date().toISOString().slice(0,10)}" required></div><div class="field full"><button class="btn">Simpan transaksi</button></div></form></section><section class="panel"><h3>Anggaran bulanan</h3><form id="budgetForm" class="form-grid">${field('Target anggaran (Rp)','budget',String(state.budget),'number','full')}<div class="field full"><button class="btn soft">Simpan anggaran</button></div></form><div class="progress"><span style="width:${Math.min(100,state.budget?state.transactions.filter(x=>x.type==='expense').reduce((a,x)=>a+x.amount,0)/state.budget*100:0)}%"></span></div><small class="muted">Pengeluaran tercatat: ${money(state.transactions.filter(x=>x.type==='expense').reduce((a,x)=>a+x.amount,0))} dari ${money(state.budget)}</small><div class="notice">Catatan sederhana untuk membantu mengatur anggaran, bukan layanan keuangan atau perbankan.</div></section></div><section class="panel"><h3>Riwayat transaksi</h3>${state.transactions.slice().reverse().map(x=>`<div class="list-row"><div class="grow"><b>${esc(x.note)}</b><small>${esc(x.date)}</small></div><b class="amount ${x.type==='income'?'positive':'negative'}">${x.type==='income'?'+':'−'} ${money(x.amount)}</b><button class="btn pink small" data-delete="transaction" data-id="${x.id}">Hapus</button></div>`).join('')||empty('Belum ada transaksi yang dicatat.')}</section>`);
 $('#financeForm').onsubmit=e=>{e.preventDefault();let d=new FormData(e.target);state.transactions.push({id:id(),note:d.get('note'),type:d.get('type'),amount:Number(d.get('amount')),date:d.get('date')});save()};
 $('#budgetForm').onsubmit=e=>{e.preventDefault();state.budget=Number(new FormData(e.target).get('budget'));save()};
}
function shopping(){
 page('Daftar belanja',`<section class="panel"><h3>Tambah kebutuhan</h3><form id="shoppingForm" class="form-grid">${field('Nama barang','name','Contoh: susu')}${field('Jumlah','qty','2 bungkus')}<div class="field full"><button class="btn">Tambah ke daftar</button></div></form></section><section class="panel"><div class="section-heading"><h3>Yang perlu dibeli</h3><span class="pill">${state.shopping.filter(x=>!x.done).length} belum dibeli</span></div>${state.shopping.map(x=>`<div class="list-row ${x.done?'done':''}"><input class="check" type="checkbox" data-toggle="shopping" data-id="${x.id}" ${x.done?'checked':''}><div class="grow"><b class="row-title">${esc(x.name)}</b><small>${esc(x.qty||'')}</small></div><button class="btn pink small" data-delete="shopping" data-id="${x.id}">Hapus</button></div>`).join('')||empty('Belum ada barang. Tambahkan kebutuhan rumah di atas.')}</section>`);
 $('#shoppingForm').onsubmit=e=>{e.preventDefault();let d=new FormData(e.target);state.shopping.push({id:id(),name:d.get('name'),qty:d.get('qty'),done:false});save()};
}
function meals(){
 page('Meal planner',`<section class="panel"><h3>Bahan yang tersedia</h3><p class="muted">Pisahkan bahan dengan koma. Kami akan mencocokkannya dengan bahan resep yang tersimpan.</p><form id="ingredientForm" class="form-grid"><div class="field full"><label>Bahan di rumah</label><input name="ingredients" placeholder="Contoh: telur, bayam, tahu, wortel" required></div><div class="field full"><button class="btn">Cari ide masakan</button></div></form><div id="mealMatches"></div></section><section class="panel"><h3>Rencana menu</h3><form id="mealForm" class="form-grid"><div class="field"><label>Hari / tanggal</label><input name="day" placeholder="Contoh: Senin" required></div><div class="field"><label>Menu</label><input name="menu" placeholder="Nama masakan" required></div><div class="field full"><button class="btn soft">Simpan rencana</button></div></form>${state.mealPlan.map(x=>`<div class="list-row"><div class="grow"><b>${esc(x.day)}</b><small>${esc(x.menu)}</small></div><button class="btn pink small" data-delete="meal" data-id="${x.id}">Hapus</button></div>`).join('')||empty('Belum ada rencana menu.')}</section>`);
 $('#ingredientForm').onsubmit=e=>{e.preventDefault();let have=new FormData(e.target).get('ingredients').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);let matched=state.recipes.map(r=>({...r,found:r.ingredients.toLowerCase().split(',').map(x=>x.trim()).filter(x=>have.includes(x)).length,total:r.ingredients.split(',').length})).filter(r=>r.found>0).sort((a,b)=>b.found-a.found);$('#mealMatches').innerHTML='<h3 style="margin-top:20px">Resep yang cocok</h3>'+(matched.map(r=>`<div class="recipe-card"><h4>${esc(r.name)}</h4><p>${r.found} dari ${r.total} bahan tersedia · ${esc(r.time)}</p><p>Bahan: ${esc(r.ingredients)}</p></div>`).join('')||empty('Belum ada resep yang cocok. Coba tambahkan bahan lain atau simpan resep baru di Buku Resep.'))};
 $('#mealForm').onsubmit=e=>{e.preventDefault();let d=new FormData(e.target);state.mealPlan.push({id:id(),day:d.get('day'),menu:d.get('menu')});save()};
}
function recipes(){
 page('Buku resep',`<section class="panel"><h3>Simpan resep keluarga</h3><form id="recipeForm" class="form-grid">${field('Nama resep','name','Contoh: sup sayur')}<div class="field"><label>Waktu memasak</label><input name="time" placeholder="30 menit"></div><div class="field full"><label>Bahan (pisahkan dengan koma)</label><input name="ingredients" placeholder="kentang, wortel, ayam" required></div><div class="field full"><label>Langkah memasak</label><textarea name="steps" placeholder="Tulis langkah-langkahnya..." required></textarea></div><div class="field full"><button class="btn">Simpan resep</button></div></form></section><section class="panel"><h3>Koleksi resep</h3>${state.recipes.map(r=>`<article class="recipe-card"><div class="section-heading"><h4>${esc(r.name)}</h4><button class="btn pink small" data-delete="recipe" data-id="${r.id}">Hapus</button></div><p>⏱ ${esc(r.time||'Waktu belum diisi')}</p><p><b>Bahan:</b> ${esc(r.ingredients)}</p><p><b>Cara membuat:</b> ${esc(r.steps)}</p></article>`).join('')||empty('Belum ada resep tersimpan.')}</section>`);
 $('#recipeForm').onsubmit=e=>{e.preventDefault();let d=new FormData(e.target);state.recipes.push({id:id(),name:d.get('name'),time:d.get('time'),ingredients:d.get('ingredients'),steps:d.get('steps')});save()};
}
function chores(){
 page('Planner pekerjaan rumah',`<section class="panel"><h3>Tambah pekerjaan</h3><form id="choreForm" class="form-grid">${field('Nama pekerjaan','name','Contoh: menyapu ruang tamu')}<div class="field"><label>Jadwal</label><input name="when" placeholder="Contoh: Setiap pagi"></div><div class="field full"><button class="btn">Tambah pekerjaan</button></div></form></section><section class="panel"><div class="section-heading"><h3>Daftar pekerjaan</h3><span class="pill">${state.chores.filter(x=>!x.done).length} tersisa</span></div>${state.chores.map(x=>`<div class="list-row ${x.done?'done':''}"><input class="check" type="checkbox" data-toggle="chore" data-id="${x.id}" ${x.done?'checked':''}><div class="grow"><b class="row-title">${esc(x.name)}</b><small>${esc(x.when||'Tanpa jadwal')}</small></div><button class="btn pink small" data-delete="chore" data-id="${x.id}">Hapus</button></div>`).join('')||empty('Belum ada pekerjaan rumah yang dijadwalkan.')}</section>`);
 $('#choreForm').onsubmit=e=>{e.preventDefault();let d=new FormData(e.target);state.chores.push({id:id(),name:d.get('name'),when:d.get('when'),done:false});save()};
}
function family(){
 page('Profil keluarga',`<section class="panel"><h3>Anggota keluarga</h3>${state.family.map(x=>`<div class="profile-card"><div class="avatar">${esc(x.emoji)}</div><div class="grow"><b>${esc(x.name)}</b><small>${esc(x.role)} ${x.age?'· '+esc(x.age):''}</small></div><button class="btn pink small" data-delete="family" data-id="${x.id}">Hapus</button></div>`).join('')}</section><section class="panel"><h3>Tambah profil</h3><form id="familyForm" class="form-grid">${field('Nama panggilan','name','Nama anggota') }<div class="field"><label>Peran</label><select name="role"><option>Dewasa</option><option>Anak</option></select></div>${field('Usia (opsional)','age','Contoh: 2 tahun')}<div class="field"><label>Ikon</label><select name="emoji"><option>👩</option><option>👨</option><option>🧸</option><option>👧</option><option>👦</option><option>🐣</option></select></div><div class="field full"><button class="btn">Tambah anggota</button></div></form><div class="notice">Profil anak pada versi ini hanya untuk catatan keluarga umum. Jangan masukkan informasi sensitif yang tidak diperlukan.</div></section>`);
 $('#familyForm').onsubmit=e=>{e.preventDefault();let d=new FormData(e.target);state.family.push({id:id(),name:d.get('name'),role:d.get('role'),age:d.get('age'),emoji:d.get('emoji')});save()};
}
function weight(){
 let adults=state.family.filter(x=>x.role==='Dewasa');
 page('Pelacakan berat badan',`<section class="panel"><h3>Catat berat badan dewasa</h3><form id="weightForm" class="form-grid"><div class="field"><label>Profil dewasa</label><select name="member">${adults.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></div>${field('Berat badan (kg)','kg','Contoh: 58.5','number')}<div class="field"><label>Tanggal</label><input type="date" name="date" value="${new Date().toISOString().slice(0,10)}" required></div><div class="field full"><button class="btn">Simpan catatan</button></div></form>${adults.length?'':'<div class="notice">Tambahkan profil dewasa terlebih dahulu di menu Profil Keluarga.</div>'}</section><section class="panel"><h3>Riwayat berat badan</h3>${state.weights.slice().reverse().map(w=>{let m=state.family.find(x=>x.id===w.member);return `<div class="list-row"><div class="grow"><b>${esc(m?.name||'Profil dihapus')}</b><small>${esc(w.date)}</small></div><b class="amount">${Number(w.kg).toLocaleString('id-ID')} kg</b><button class="btn pink small" data-delete="weight" data-id="${w.id}">Hapus</button></div>`}).join('')||empty('Belum ada catatan berat badan.') }<div class="notice">Fitur ini hanya menyimpan catatan pribadi, bukan alat diagnosis atau rekomendasi medis.</div></section>`);
 const f=$('#weightForm');f.onsubmit=e=>{e.preventDefault();let d=new FormData(f);state.weights.push({id:id(),member:d.get('member'),kg:Number(d.get('kg')),date:d.get('date')});save()};
}
document.addEventListener('click',e=>{
 const del=e.target.closest('[data-delete]');if(del){let map={transaction:'transactions',shopping:'shopping',meal:'mealPlan',recipe:'recipes',chore:'chores',family:'family',weight:'weights'};let key=map[del.dataset.delete];state[key]=state[key].filter(x=>x.id!==del.dataset.id);save();return}
 const toggle=e.target.closest('[data-toggle]');if(toggle){let key=toggle.dataset.toggle==='chore'?'chores':'shopping';let item=state[key].find(x=>x.id===toggle.dataset.id);if(item){item.done=toggle.checked;save()}}
});
window.addEventListener('hashchange',render);if(!location.hash)location.hash='#dashboard';render();
})();