import {numbers} from './plannerNumbers.js';
export function calculate(price,deposit,savings,monthly){
 const [p,d,s,m]=numbers(price,deposit,savings,monthly); if(p<=0||d>100||m<=0)throw Error('Use a positive price and monthly savings, with deposit from 0 to 100%.'); const target=p*d/100, gap=Math.max(0,target-s); return {'Target deposit (₹)':target,'Savings still needed (₹)':gap,'Months needed':Math.ceil(gap/m)};
}
