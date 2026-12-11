// Slot arithmetic the clock and engine/once.sh depend on. node engine/slots.test.mjs
import { times, openSlot, latestSlot, slotState } from "./slots.mjs";
import s from "./schedule.json" with { type: "json" };
const W=s.workflows, iso=(x)=>x===null?null:new Date(x).toISOString(), T=(t)=>Date.parse(t);
const eq=(a,b,m)=>{ if(JSON.stringify(a)!==JSON.stringify(b)){console.log("FAIL",m,a,b);process.exitCode=1}else console.log("ok",m)};
eq(times(W["publish.yml"].cron).length,12,"publish 12 slots");
eq(times(W["doctor.yml"].cron).length,12,"doctor 12 slots");
eq(iso(openSlot(W["publish.yml"],T("2026-12-11T12:50:00Z"))),"2026-12-11T12:45:00.000Z","publish in grace");
eq(openSlot(W["publish.yml"],T("2026-12-11T05:00:00Z")),null,"publish at night: no slot");
eq(iso(latestSlot(W["publish.yml"].cron,T("2026-12-11T05:00:00Z"))),"2026-12-10T19:45:00.000Z","wraps to yesterday");
eq(iso(openSlot(W["doctor.yml"],T("2026-12-11T00:25:00Z"))),"2026-12-11T00:20:00.000Z","doctor midnight");
eq(iso(openSlot(W["produce.yml"],T("2026-12-11T01:30:00Z"))),"2026-12-11T01:30:00.000Z","exact slot time");
const t=(st,c,title="x · tick")=>({status:st,conclusion:c,display_title:title});
eq(slotState([]),{claimed:false,failed:0},"empty");
eq(slotState([t("in_progress",null)]),{claimed:true,failed:0},"running claims");
eq(slotState([t("completed","cancelled")]),{claimed:false,failed:0},"cancelled not a try");
eq(slotState([t("completed","failure"),t("completed","success","x · 2026-12-10-foo")]),{claimed:false,failed:1},"hand run ignored");
