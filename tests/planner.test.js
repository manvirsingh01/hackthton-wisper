const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const context=vm.createContext({});
for(const name of ['language','planner'])vm.runInContext(fs.readFileSync('static/'+name+'.js','utf8'),context);
test('two-day voice draft preserves stops, travel time and day breaks',()=>{
 const draft=context.draftItinerary('Two days in Jaipur, Amber Fort, Hawa Mahal, City Palace, and shopping time',{stops:[],start:'2030-02-01'});
 assert.deepEqual(Array.from(draft,s=>s.place),['Amber Fort','Hawa Mahal','City Palace','shopping time']);
 assert.equal(draft[1].at-draft[0].at,75*60);
 assert.equal(new Date(draft[2].at*1000).getDate(),2);
 assert.equal(draft[3].kind,'Shopping')
});
test('code-mixed place and time survive parsing',()=>{
 const stop=context.proposeStop('Kal morning 9 baje temple jaana hai',[]);
 assert.equal(stop.place,'temple');assert.equal(new Date(stop.at*1000).getHours(),9)
});
