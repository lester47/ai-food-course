import {TRAVEL_QUIZZES,TRAVEL_CITY_IDS} from '../data/travel-quiz.js';
const randomIndex=(length,rng)=>Math.max(0,Math.min(length-1,Math.floor(rng()*length)));
function shuffledOptions(rng){const result=[0,1,2,3];for(let i=3;i>0;i--){const j=randomIndex(i+1,rng);[result[i],result[j]]=[result[j],result[i]];}return result;}
export function createTravelState(){return {phase:'ready',round:1,steps:{red:0,green:0},owners:Array(6).fill(null),winner:null,lastClaim:null,quiz:null,lastAttempt:null,usedQuestions:Array.from({length:6},()=>[])};}
export function travelCounts(state){return {red:state.owners.filter(x=>x==='red').length,green:state.owners.filter(x=>x==='green').length};}
export function getTravelQuestion(quiz){return quiz?TRAVEL_QUIZZES[TRAVEL_CITY_IDS[quiz.town]]?.questions.find(q=>q.id===quiz.questionId):null;}
export function reduceTravel(state,action,{rng=Math.random}={}){
  if(action.type==='reset')return createTravelState();
  if(action.type==='start'&&state.phase==='ready')return {...state,phase:'racing',steps:{red:0,green:0},winner:null,quiz:null};
  if(action.type==='step'&&state.phase==='racing'&&['red','green'].includes(action.team)){
    const steps={...state.steps,[action.team]:Math.min(20,state.steps[action.team]+1)};
    return {...state,steps,phase:steps[action.team]===20?'claiming':'racing',winner:steps[action.team]===20?action.team:null};
  }
  if(action.type==='choose'&&state.phase==='claiming'&&action.team===state.winner&&Number.isInteger(action.town)&&action.town>=0&&action.town<6&&state.owners[action.town]===null){
    const all=TRAVEL_QUIZZES[TRAVEL_CITY_IDS[action.town]].questions,used=state.usedQuestions[action.town];
    let pool=all.filter(q=>!used.includes(q.id)),nextUsed=used;
    if(!pool.length){pool=all.filter(q=>q.id!==used.at(-1));nextUsed=[];}
    const selected=pool[randomIndex(pool.length,rng)];
    const quiz={town:action.town,questionId:selected.id,key:`${state.round}:${action.town}:${selected.id}`,optionOrder:shuffledOptions(rng)};
    return {...state,phase:'answering',quiz,usedQuestions:state.usedQuestions.map((list,i)=>i===action.town?[...nextUsed,selected.id]:list)};
  }
  if(['answer','abandon'].includes(action.type)&&state.phase==='answering'&&action.team===state.winner&&action.key===state.quiz.key){
    if(action.type==='answer'&&(!Number.isInteger(action.choice)||action.choice<0||action.choice>3))return state;
    const question=getTravelQuestion(state.quiz),correct=action.type==='answer'&&action.choice===question.answer;
    const owners=correct?state.owners.map((owner,i)=>i===state.quiz.town?state.winner:owner):state.owners;
    const lastAttempt={town:state.quiz.town,questionId:question.id,team:state.winner,choice:action.type==='answer'?action.choice:null,correct,abandoned:action.type==='abandon'};
    return {...state,phase:'feedback',owners,lastClaim:correct?state.quiz.town:state.lastClaim,lastAttempt};
  }
  if(action.type==='continue'&&state.phase==='feedback')return {...state,phase:state.owners.every(Boolean)?'finished':'ready',round:state.owners.every(Boolean)?state.round:state.round+1,quiz:null};
  return state;
}
