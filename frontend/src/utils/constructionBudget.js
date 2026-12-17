import {numbers} from './plannerNumbers.js';
export function calculate(price,area,rate,contingency){
 const [p,a,r,c]=numbers(price,area,rate,contingency); if(p<=0||a<=0||r<=0||c>100)throw Error('Enter positive area and rate, and contingency from 0 to 100%.'); const building=a*r, reserve=building*c/100; return {'Construction cost (₹)':building,'Contingency (₹)':reserve,'Combined property and construction (₹)':p+building+reserve};
}
