const integer=(n,label)=>{if(!Number.isSafeInteger(n)||n<0||n>1e9)throw Error(label+' harus bilangan bulat 0–1.000.000.000');return n}
export function upgradeEstimate({stock,reserved,cost,perRun}){
 stock=integer(stock,'Stok');reserved=integer(reserved,'Cadangan');cost=integer(cost,'Biaya')
 if(reserved>stock)throw Error('Cadangan tidak boleh melebihi stok.')
 const free=stock-reserved,deficit=Math.max(0,cost-free)
 if(perRun!==null){perRun=integer(perRun,'Hasil per sesi');if(!perRun)throw Error('Hasil per sesi harus lebih dari nol.')}
 return {free,deficit,runs:deficit===0?0:perRun===null?null:Math.ceil(deficit/perRun)}
}
export function energyEstimate({stock,target,available,runCost,reward}){
 stock=integer(stock,'Zenny saat ini');target=integer(target,'Target Zenny');available=integer(available,'Energy tersedia');runCost=integer(runCost,'Energy per run');reward=integer(reward,'Zenny per run')
 if(!runCost||!reward)throw Error('Energy dan reward per run harus lebih dari nol.')
 const runs=Math.floor(available/runCost),need=Math.max(0,target-stock),required=Math.ceil(need/reward),gain=runs*reward
 if(!Number.isSafeInteger(gain)||!Number.isSafeInteger(stock+gain))throw Error('Angka hasil terlalu besar.')
 return {runs,need,required,gain,remaining:Math.max(0,need-gain)}
}

export function shopEstimate({budget,price,packSize,limit,desired}){
 budget=integer(budget,'Saldo bebas');price=integer(price,'Harga paket');packSize=integer(packSize,'Isi paket');limit=integer(limit,'Batas paket');desired=integer(desired,'Target barang')
 if(!packSize)throw Error('Isi paket harus lebih dari nol.')
 const affordable=price===0?limit:Math.min(limit,Math.floor(budget/price)),needed=Math.ceil(desired/packSize),packs=Math.min(affordable,needed),items=packs*packSize,spent=packs*price
 if(!Number.isSafeInteger(items)||!Number.isSafeInteger(spent))throw Error('Angka hasil terlalu besar.')
 return {affordable,packs,items,spent,balance:budget-spent,deficit:Math.max(0,desired-items)}
}
export function parseUtcInput(raw){
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw))throw Error('Isi tanggal dan jam UTC.')
 const value=new Date(raw+':00Z')
 if(!Number.isFinite(value.getTime())||value.toISOString().slice(0,16)!==raw)throw Error('Tanggal atau jam tidak valid.')
 return value
}
