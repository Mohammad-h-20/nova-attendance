require('../scripts/register.cjs');
const assert=require('node:assert/strict');
const {parseWorkplaceQr}=require('../lib/workplace-qr.ts');
const qr=(host,type='CHECK_OUT',wp='workplace-1')=>`${host}/portal?action=scan&type=${type}&wp=${wp}&t=old-poster`;
for(const host of ['http://localhost:3000','https://expired.lhr.life','https://current.lhr.life']) {
 assert.equal(parseWorkplaceQr(qr(host),'workplace-1'),'CHECK_OUT');
 assert.equal(parseWorkplaceQr(qr(host,'CHECK_IN'),'workplace-1'),'CHECK_IN');
}
assert.equal(parseWorkplaceQr(qr('https://old.example','EXIT'),'workplace-1'),'CHECK_OUT');
assert.equal(parseWorkplaceQr(qr('https://old.example','ENTRANCE'),'workplace-1'),'CHECK_IN');
for(const value of ['not a URL','javascript:alert(1)',qr('ftp://old.example'),qr('https://old.example').replace('/portal?','/other?'),qr('https://old.example').replace('action=scan','action=other'),qr('https://old.example','DELETE'),qr('https://old.example','CHECK_OUT','another-workplace'),qr('https://user:password@old.example')])
 assert.throws(()=>parseWorkplaceQr(value,'workplace-1'));
assert.throws(()=>parseWorkplaceQr(qr('https://old.example'),null));
console.log('17 QR checks passed: cross-domain entrance/exit, legacy directions, invalid payloads and workplace mismatch.');
