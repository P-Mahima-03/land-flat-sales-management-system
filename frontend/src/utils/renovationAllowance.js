import {numbers} from './plannerNumbers.js';
export function calculate(price,renovation,contingency,budget){
 const [p,r,c,b]=numbers(price,renovation,contingency,budget); if(p<=0||b<=0||c>100)throw Error('Enter positive price and budget, and contingency from 0 to 100%.'); const allowance=r*(1+c/100); return {'Renovation plus contingency (₹)':allowance,'Total planned cost (₹)':p+allowance,'Budget remaining (₹)':b-p-allowance};
}
