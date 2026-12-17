import {numbers} from './plannerNumbers.js';
export function calculate(price,offer,budget){
 const [p,o,b]=numbers(price,offer,budget);
 if(p<=0||o<=0||b<=0)throw Error('Enter positive prices and budget.');
 return {'Difference from listing (₹)':p-o,'Discount (%)':(p-o)/p*100,'Remaining budget (₹)':b-o};
}
