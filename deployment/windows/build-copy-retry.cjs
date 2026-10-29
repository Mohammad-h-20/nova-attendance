// Windows scanners and parallel Next traces can briefly lock the same output file.
const fs=require('node:fs');
const copy=fs.promises.copyFile.bind(fs.promises);
fs.promises.copyFile=async(...args)=>{
 for(let attempt=0;;attempt++){
  try{return await copy(...args)}catch(error){
   if(error.code!=='EBUSY'||attempt>=7)throw error;
   await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
  }
 }
};
