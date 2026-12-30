require('../scripts/register.cjs');
const assert=require('node:assert/strict');
const {reportDay,dailyAttendance,dateDays,summarizeWorkDays,totalAttendance,workReportMetrics,payrollAttendance}=require('../lib/attendance-engine.ts');
const {normalizePermissions}=require('../lib/permissions.ts');
const {hashPassword,verifyPassword}=require('../lib/passwords.ts');
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS',name)}
const day='1405-06-01',person={id:'p',firstName:'Test',lastName:'Person',personnelCode:'1',shiftId:'s'};
const shift={id:'s',name:'Day',daysOfWeek:['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنج‌شنبه','جمعه'],startTime:'08:00',endTime:'16:00',breakMinutes:0,floatingMinutes:0,allowedDelayMinutes:10,allowedEarlyLeaveMinutes:10};
const log=(time,type,date=day)=>({id:time+type+date,personnelId:'p',time,type,date});
const pair=(start='08:00',end='16:00',date=day)=>[log(start,'CHECK_IN',date),log(end,'CHECK_OUT',date)];
function report(logs,options={},from=day,to=day){return dailyAttendance({person,shifts:[shift],logs,requests:[],holidays:[],settings:{dailyOvertimeHours:2,monthlyOvertimeHours:100},...options},from,to)}
test('full shift has real presence and no shortage',()=>{const r=report(pair())[0];assert.equal(r.presence,480);assert.equal(r.shortage,0);assert.equal(r.workingDays,1)});
test('15 minutes late less 10 minutes grace means 5 shortage',()=>{const r=report(pair('08:15','16:00'))[0];assert.equal(r.delay,5);assert.equal(r.shortage,5)});
test('early leave applies the same grace',()=>{const r=report(pair('08:00','15:45'))[0];assert.equal(r.earlyLeave,5);assert.equal(r.shortage,5)});
test('extra presence and authorized overtime are distinct',()=>{const r=report(pair('08:00','20:00'))[0];assert.equal(r.extra,240);assert.equal(r.overtime,120)});
test('approved request does not double count actual presence',()=>{const r=report(pair('08:00','17:00'),{requests:[{id:'r',personnelId:'p',type:'اضافه کاری ساعتی',status:'تایید شده',startDate:day,endDate:day,startTime:'16:00',endTime:'17:00'}]})[0];assert.equal(r.presence,540);assert.equal(r.overtime,60)});
test('overtime request without actual presence pays nothing',()=>{const r=report([],{requests:[{personnelId:'p',type:'اضافه کاری ساعتی',status:'تایید شده',startDate:day,endDate:day,startTime:'16:00',endTime:'18:00'}]})[0];assert.equal(r.overtime,0)});
test('monthly cap accounts for days before the requested subrange',()=>{const rows=report([...pair('08:00','18:00',day),...pair('08:00','18:00','1405-06-02')],{settings:{dailyOvertimeHours:2,monthlyOvertimeHours:3}},'1405-06-02','1405-06-02');assert.equal(rows[0].overtime,60)});
test('overnight presence belongs to shift starting day',()=>{const rows=report([log('22:00','CHECK_IN'),log('06:00','CHECK_OUT','1405-06-02')],{shifts:[{...shift,startTime:'22:00',endTime:'06:00'}]},day,'1405-06-02');assert.equal(rows[0].presence,480);assert.equal(rows[1].presence,0)});
test('unpaired entry never produces guessed hours',()=>{const r=report([log('08:00','CHECK_IN')])[0];assert.equal(r.presence,0);assert.equal(r.incomplete,1)});
test('multiple pairs exclude the time between sessions',()=>{const r=report([...pair('08:00','12:00'),...pair('13:00','16:00')])[0];assert.equal(r.presence,420);assert.equal(r.shortage,60)});
test('two-period schedule does not count its gap as shortage',()=>{const r=report([...pair('08:00','12:00'),...pair('13:00','17:00')],{shifts:[{...shift,endTime:'12:00',hasSecondPeriod:true,secondStartTime:'13:00',secondEndTime:'17:00'}]})[0];assert.equal(r.shortage,0);assert.equal(r.obligation,480)});
test('break reduces duty and presence once',()=>{const r=report(pair(),{shifts:[{...shift,breakMinutes:30}]})[0];assert.equal(r.presence,450);assert.equal(r.obligation,450);assert.equal(r.shortage,0)});
test('approved full-day leave covers duty, without inventing presence',()=>{const r=report([],{requests:[{personnelId:'p',type:'مرخصی استحقاقی روزانه',status:'تایید شده',startDate:day,endDate:day}]})[0];assert.equal(r.shortage,0);assert.equal(r.leave,480);assert.equal(r.presence,0)});
test('rejected leave never excuses absence',()=>{assert.equal(report([],{requests:[{personnelId:'p',type:'مرخصی استحقاقی',status:'رد شده',startDate:day,endDate:day}]})[0].shortage,480)});
test('holiday has no scheduled shortage',()=>{const r=report([],{holidays:[{date:day}]})[0];assert.equal(r.shortage,0);assert.equal(r.obligation,0)});
test('missing shift is explicit rather than assumed eight hours',()=>{const r=report(pair(),{shifts:[]})[0];assert.equal(r.obligation,0);assert.equal(r.presence,480);assert.equal(r.shiftName,'شیفت تخصیص نیافته')});
test('shift revisions retain historical schedule',()=>{const r=report(pair(),{shifts:[{...shift,endTime:'18:00'}],shiftRevisions:[{shiftId:'s',effectiveFrom:'1405-01-01',value:shift},{shiftId:'s',effectiveFrom:'1405-07-01',value:{...shift,endTime:'18:00'}}]})[0];assert.equal(r.obligation,480)});
test('reports return ascending date order',()=>{const rows=report([...pair('08:00','16:00','1405-06-02'),...pair()],{},day,'1405-06-02');assert.deepEqual(rows.map(r=>r.date),[day,'1405-06-02']);assert.equal(totalAttendance(rows).presence,960)});
test('legacy role labels restore checkbox permissions',()=>{const values=normalizePermissions([{module:'پرسنل',view:true,edit:true,delete:false}]);assert.equal(values.find(v=>v.module==='personnel').edit,true);assert.equal(values.find(v=>v.module==='attendance').view,false)});
test('late arrival may be compensated by configured floating departure',()=>{const r=report(pair('08:15','16:15'),{shifts:[{...shift,floatingMinutes:15}]})[0];assert.equal(r.shortage,0);assert.equal(r.delay,0);assert.equal(r.extra,0)});
test('early arrival compensates early departure within pre-shift floating allowance',()=>{const r=report(pair('07:45','15:45'),{shifts:[{...shift,floatingPreShiftMinutes:15}]})[0];assert.equal(r.shortage,0);assert.equal(r.earlyLeave,0);assert.equal(r.extra,0)});
test('shift-specific overtime cap limits authorized time but retains surplus',()=>{const r=report(pair('08:00','19:00'),{shifts:[{...shift,calendarConfigJson:JSON.stringify({dailyOvertimeLimitMinutes:45})}]})[0];assert.equal(r.extra,180);assert.equal(r.overtime,45)});
test('zero shift overtime cap is respected',()=>{assert.equal(report(pair('08:00','17:00'),{shifts:[{...shift,calendarConfigJson:JSON.stringify({dailyOvertimeLimitMinutes:0})}]})[0].overtime,0)});
test('explicit owner approval authorizes only actual approved overlap beyond caps',()=>{const r=report(pair('08:00','20:00'),{requests:[{personnelId:'p',type:'اضافه کاری ساعتی',status:'تایید شده',startDate:day,endDate:day,startTime:'16:00',endTime:'19:00',requiresManagerApproval:true,reviewedBy:'owner'}]})[0];assert.equal(r.extra,240);assert.equal(r.overtime,180)});
test('seasonal half-year and named custom months respect the calendar',()=>{assert.equal(report(pair(),{shifts:[{...shift,calendarConfigJson:JSON.stringify({seasonalMode:'H2'})}]})[0].obligation,0);assert.equal(report(pair(),{shifts:[{...shift,calendarConfigJson:JSON.stringify({seasonalMode:'CUSTOM',seasonalFromMonth:'مهر',seasonalToMonth:'اسفند'})}]})[0].obligation,0)});
test('ALL season does not restrict reports to the current configured year',()=>{assert.equal(report(pair(),{shifts:[{...shift,calendarConfigJson:JSON.stringify({seasonalMode:'ALL',shiftYear:1406})}]})[0].obligation,480)});
test('custom calendar selected days exclude other dates',()=>{const r=report(pair(),{shifts:[{...shift,type:'CUSTOM',calendarConfigJson:JSON.stringify({customDays:[2,3],shiftYear:1405})}]})[0];assert.equal(r.obligation,0)});
test('approved overlapping leave and mission do not duplicate shortage credit',()=>{const r=report(pair('12:00','16:00'),{requests:['مرخصی استحقاقی ساعتی','ماموریت ساعتی'].map(type=>({personnelId:'p',type,status:'تایید شده',startDate:day,endDate:day,startTime:'08:00',endTime:'12:00'}))})[0];assert.equal(r.shortage,0);assert.equal(r.presence,240)});
test('removed historical shift still uses its preserved revision',()=>{const r=report(pair(),{shifts:[],shiftRevisions:[{shiftId:'s',effectiveFrom:'1405-01-01',value:shift}]})[0];assert.equal(r.obligation,480);assert.equal(r.shortage,0)});
test('invalid zero-length entry and exit are both marked incomplete',()=>{const r=report(pair('08:00','08:00'))[0];assert.equal(r.presence,0);assert.equal(r.incomplete,2)});
test('four attendance days remain distinct from a five-day work obligation',()=>{const dates=['1405-06-01','1405-06-02','1405-06-03','1405-06-04'];const rows=report(dates.flatMap(d=>pair('08:00','16:00',d)),{},dates[0],'1405-06-05');assert.equal(rows.filter(r=>r.hasTraffic).length,4);assert.equal(rows.length,5);assert.equal(rows[4].absence,480);assert.equal(totalAttendance(rows).shortage,480)});
test('unpaired traffic remains visible while a day without records stays out of traffic',()=>{const rows=report([log('08:00','CHECK_IN')],{},day,'1405-06-02');assert.equal(rows.filter(r=>r.hasTraffic).length,1);assert.equal(rows[0].incomplete,1);assert.equal(rows[1].hasTraffic,false)});
test('overnight work attribution does not invent a traffic date before the first record',()=>{const rows=report([log('00:30','CHECK_IN','1405-06-02'),log('06:00','CHECK_OUT','1405-06-02')],{shifts:[{...shift,startTime:'22:00',endTime:'06:00'}]},day,'1405-06-02');assert(rows[0].presence>0);assert.equal(rows[0].hasTraffic,false);assert.equal(rows[1].hasTraffic,true);assert.deepEqual(rows.filter(r=>r.hasTraffic).map(r=>r.date),['1405-06-02'])});
test('password hashes reject incorrect password',()=>{const hash=hashPassword('strong-password-123');assert(!hash.includes('strong-password-123'));assert(verifyPassword('strong-password-123',hash));assert(!verifyPassword('wrong',hash))});


const equivalentWorkDays=(rows,holidays)=>summarizeWorkDays(rows,holidays).equivalentDays;
test('monthly workday equivalents exclude Fridays and overlapping holidays from the full-month threshold',()=>{
 const rows=[
  {date:'1405-06-01',dayOfWeek:'یکشنبه',presence:440},
  {date:'1405-06-02',dayOfWeek:'دوشنبه',presence:440},
  {date:'1405-06-05',dayOfWeek:'پنج‌شنبه',presence:0},
  {date:'1405-06-06',dayOfWeek:'جمعه',presence:0},
 ];
 const holidays=[{date:'1405/06/05'},{date:'1405-06-06'}];
 assert.equal(equivalentWorkDays(rows,holidays),4);
 rows[1].presence=220;
 assert.equal(equivalentWorkDays(rows,holidays),660/(7.33*60));
 assert.equal(equivalentWorkDays([...rows,{date:'1405-07-01',dayOfWeek:'چهارشنبه',presence:880}],holidays),660/(7.33*60)+1);
 assert.equal(equivalentWorkDays(rows.map(row=>({...row,presence:0})),holidays),0);
});


test('Azar with four Fridays credits all 30 days once 26 × 7.33 hours are met',()=>{
 const rows=dateDays('1405-09-01','1405-09-30').map(date=>({date,dayOfWeek:['06','13','20','27'].includes(date.slice(-2))?'جمعه':'شنبه',presence:0,obligation:390}));
 assert.equal(summarizeWorkDays(rows,[]).shortage,11435);
 rows[0].presence=190*60+34;
 assert(equivalentWorkDays(rows,[])<26);
 assert.equal(summarizeWorkDays(rows,[]).shortage,1);
 rows[0].presence=190*60+35;
 assert.equal(equivalentWorkDays(rows,[]),30);
 rows[0].presence=191*60;
 assert.equal(summarizeWorkDays(rows,[]).shortage,0);
 assert.equal(equivalentWorkDays(rows,[]),30);
});
test('absence reduces paid days once and partial shortage stays in minutes',()=>{
 const rows=report(pair('08:15','16:00'),{},day,'1405-06-02');
 assert.deepEqual(workReportMetrics(rows),{shortage:5,absence:480,workingDays:1,extra:0});
 assert.deepEqual(payrollAttendance(rows),{workDays:1,shortageMinutes:5,overtimeHours:0});
});
test('outside-shift presence counts as attendance, with overtime distinct from surplus',()=>{
 const rows=report(pair('17:00','20:00'));
 assert.deepEqual(workReportMetrics(rows),{shortage:0,absence:480,workingDays:1,extra:60});
 assert.equal(payrollAttendance(rows).overtimeHours,2);
});
test('paid and unpaid leave, incomplete pairs and holidays have distinct payroll effects',()=>{
 const leave=type=>report([],{requests:[{personnelId:'p',type,status:'تایید شده',startDate:day,endDate:day}]});
 assert.equal(payrollAttendance(leave('مرخصی استحقاقی')).workDays,1);
 assert.equal(payrollAttendance(leave('مرخصی بدون حقوق')).workDays,0);
 assert.equal(payrollAttendance(report([],{holidays:[{date:day}]})).workDays,1);
 assert.equal(payrollAttendance(report([log('08:00','CHECK_IN')])).workDays,1);
});
test('daily report separates absence from partial shortage and overtime from surplus',()=>{
 const absent=reportDay(report(pair('17:00','20:00'))[0]);
 assert.deepEqual([absent.inShift,absent.shortage,absent.absence,absent.combinedShortage,absent.overtime,absent.extra,absent.workingDays],[0,0,480,480,120,60,1]);
 const partial=reportDay(report(pair('09:00','16:00'))[0]);
 assert.deepEqual([partial.shortage,partial.absence,partial.combinedShortage],[50,0,50]);
});
test('paid leave covers only the scheduled net hours after a break',()=>{
 const r=reportDay(report([],{shifts:[{...shift,breakMinutes:30}],requests:[{personnelId:'p',type:'مرخصی استحقاقی',status:'تایید شده',startDate:day,endDate:day}]})[0]);
 assert.deepEqual([r.estehgaghiLeave,r.inShift,r.combinedShortage,r.workingDays],[450,0,0,0]);
});
console.log(`${passed} engine/security checks passed`);
