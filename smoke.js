const assert=require('assert'), fs=require('fs'), path=require('path');
const root=path.resolve('apps/mclusterpro');
const app=n=>require(root+'/'+n);
const {driveModeOf,SignalStore}=app('signals'), {ClusterEngine,STAGE_MS,SETTLE_MS,STRIP_Y}=app('engine');
const quick=app('quick'),theme=app('theme_diesel');
const settings={get:k=>app('app.json').settings.find(x=>x.key===k).default};
const signals=new SignalStore();signals.set('transmission.gear',1);signals.set('transmission.mode','D');signals.set('vehicle.speed',0);signals.set('engine.rpm',800);
let serial=0,now=5000;
const display=new Map(),client=new(require('events').EventEmitter)();
Object.assign(client,{ready:true,asset:()=>++serial,drop:r=>display.delete(r),set:(r,o)=>Object.assign(display.get(r),o),uniform(){},pixels(){},bind(){}});
for(const k of ['image','text','effect'])client[k]=o=>{display.set(++serial,o);return serial};
const hide=quick.gate(client);hide(true);
const e=new ClusterEngine({client,theme,signals,fonts:{sans:{metrics:app('font_sans'),pixels:fs.readFileSync(root+'/font_sans.wad')}},target:'panel',now:()=>now,stageMs:STAGE_MS,settleMs:SETTLE_MS,sweep:()=>false,log:console,stripY:()=>STRIP_Y,loadImage:i=>fs.readFileSync(root+'/'+i.file)});
const count=()=>[...display.values()].filter(o=>o.visible).length;
for(let j=0;j<200;j++){e.tick();now+=50;assert.equal(count(),0)}
assert(e.shown&&display.size>15&&!e.waiting.length);
const start=serial;
for(const [name,show] of [['SPORT_DYNAMIC',1],['COMFORT',0],['SPORT_INDIVIDUAL',1],['SPORT_EXPERT',1],['ECO_PRO_EFFICIENT',0],[null,0],['SPORT',1],['COMFORT',0]]){
 const mode=driveModeOf(name);const decision=quick.decide(settings,mode,theme.id);
 hide(decision.factory);assert.equal(!!count(),!!show);assert.equal(serial,start);console.log(name,count());
}
e.setShown(false);assert.equal(display.size,0);
