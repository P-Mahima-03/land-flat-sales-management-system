import {numbers} from './plannerNumbers.js';
export function calculate(price,share,expenses){
 const [p,a,e]=numbers(price,share,expenses); if(p<=0||a>100)throw Error('Use a positive price and contribution from 0 to 100%.'); const total=p+e, first=total*a/100; return {'Combined purchase cost (₹)':total,'Buyer A contribution (₹)':first,'Buyer B contribution (₹)':total-first};
}
