import {numbers} from './plannerNumbers.js';
export function calculate(price,loan,costs,vacancy){
 const [p,l,c,v]=numbers(price,loan,costs,vacancy); if(p<=0||v>=12)throw Error('Use a positive listing price and vacancy below 12 months.'); const annual=l*12+c, rent=annual/(12-v); return {'Annual cash expenses (₹)':annual,'Break-even monthly rent (₹)':rent,'Break-even gross annual yield (%)':rent*12/p*100};
}
