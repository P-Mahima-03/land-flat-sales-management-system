import {numbers} from './plannerNumbers.js';
export function calculate(price,maintenance,tax,insurance,repairs){
 const [p,m,t,i,r]=numbers(price,maintenance,tax,insurance,repairs);
 if(p<=0)throw Error('Listing price must be positive.');
 const annual=m*12+t+i+r;
 return {'Annual running costs (₹)':annual,'Monthly average (₹)':annual/12,'Annual cost as price (%)':annual/p*100};
}
