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
