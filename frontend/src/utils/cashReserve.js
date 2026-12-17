import {numbers} from './plannerNumbers.js';
export function calculate(price,deposit,expenses,spending,months,cash){
 const [p,d,e,s,m,c]=numbers(price,deposit,expenses,spending,months,cash); if(p<=0||d>100||!Number.isInteger(m)||m>60)throw Error('Use a positive price, deposit up to 100%, and 0–60 whole reserve months.'); const reserve=s*m, needed=p*d/100+e+reserve; return {'Emergency reserve (₹)':reserve,'Cash required (₹)':needed,'Cash surplus or shortfall (₹)':c-needed};
}
