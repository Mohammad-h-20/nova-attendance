require('./register.cjs');
const {prisma}=require('../lib/prisma.ts');
const {hashPassword}=require('../lib/passwords.ts');
async function main(){const username=process.env.BOOTSTRAP_ADMIN_USERNAME,password=process.env.BOOTSTRAP_ADMIN_PASSWORD;if(!username||!password||password.length<16)throw Error('Configure BOOTSTRAP_ADMIN_USERNAME and a password of at least 16 characters.');const existing=await prisma.userAccount.findUnique({where:{username}});if(existing){if(!existing.systemAdmin)throw Error('Bootstrap username belongs to an existing personnel account; choose a separate owner username.');console.log('Organization owner already exists; password unchanged.');return;}await prisma.userAccount.create({data:{username,passwordHash:hashPassword(password),systemAdmin:true}});console.log('Organization owner created from private environment settings.');}
const optional=process.argv.includes('--if-configured');
async function initialize(){
 if(optional&&!process.env.BOOTSTRAP_ADMIN_USERNAME&&!process.env.BOOTSTRAP_ADMIN_PASSWORD){
  if(!await prisma.userAccount.count({where:{systemAdmin:true,active:true}}))console.warn('No active organization owner: configure BOOTSTRAP_ADMIN_USERNAME and BOOTSTRAP_ADMIN_PASSWORD, then restart.');
  return;
 }
 await main();
}
initialize().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>prisma.$disconnect());
