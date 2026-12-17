import {numbers} from './plannerNumbers.js';
export function calculate(price,rent,vacancy,expenses){
 const [p,r,v,e]=numbers(price,rent,vacancy,expenses);
 if(p<=0||v>12)throw Error('Enter a positive price and vacancy between 0 and 12 months.');
 const gross=r*12, net=r*(12-v)-e;
 return {'Gross annual rent (₹)':gross,'Net annual income (₹)':net,'Net yield (%)':net/p*100};
}
