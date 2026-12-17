export function displayFact(value){return value==null||String(value).trim()===''?'Not provided':String(value).trim();}
export function roadDescription(width,type){const w=displayFact(width),t=displayFact(type);if(w==='Not provided'&&t==='Not provided')return 'Not provided';return [w,t].filter(v=>v!=='Not provided').join(' · ');}
export function communityDescription(value){return value===true?'Gated community':value===false?'Standalone plot':'Not provided';}
