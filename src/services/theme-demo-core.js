export const DEMO_TARGET=20;
export function createDemoState(){return {phase:'ready',round:1,steps:{red:0,green:0},owners:Array(6).fill(null),winner:null,lastClaim:null};}
export function demoCounts(state){return {red:state.owners.filter(x=>x==='red').length,green:state.owners.filter(x=>x==='green').length};}
export function reduceDemo(state,action){
  if(action.type==='reset')return createDemoState();
  if(action.type==='start'&&state.phase==='ready')return {...state,phase:'racing',steps:{red:0,green:0},winner:null};
  if(action.type==='step'&&state.phase==='racing'&&['red','green'].includes(action.team)){
    const steps={...state.steps,[action.team]:Math.min(DEMO_TARGET,state.steps[action.team]+1)};
    return {...state,steps,phase:steps[action.team]===DEMO_TARGET?'claiming':'racing',winner:steps[action.team]===DEMO_TARGET?action.team:null};
  }
  if(action.type==='claim'&&state.phase==='claiming'&&action.team===state.winner&&Number.isInteger(action.town)&&action.town>=0&&action.town<6&&state.owners[action.town]===null){
    const owners=state.owners.map((v,i)=>i===action.town?state.winner:v),finished=owners.every(Boolean);
    return {...state,owners,phase:finished?'finished':'ready',round:finished?6:state.round+1,lastClaim:action.town};
  }
  return state;
}
