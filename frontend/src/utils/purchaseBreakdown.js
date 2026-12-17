import {numbers} from './plannerNumbers.js';
export function calculate(price,fees,discount){
 const [p,f,d]=numbers(price,fees,discount); if(p<=0||d>p)throw Error('Discount cannot exceed a positive listing price.'); return {'Negotiated price (₹)':p-d,'Extra fees (₹)':f,'Total purchase amount (₹)':p-d+f};
}
