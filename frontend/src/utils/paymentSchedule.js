import {numbers} from './plannerNumbers.js';
export function calculate(price,deposit,count){
 const [p,d,n]=numbers(price,deposit,count);
 if(p<=0||d>100||!Number.isInteger(n)||n<1||n>120)throw Error('Use a deposit of 0–100% and 1–120 instalments.');
 const upfront=p*d/100, balance=p-upfront;
 return {'Initial payment (₹)':upfront,'Remaining balance (₹)':balance,'Each instalment (₹)':balance/n};
}
