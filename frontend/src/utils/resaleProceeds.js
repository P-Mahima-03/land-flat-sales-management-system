import {numbers} from './plannerNumbers.js';
export function calculate(price,sale,fees,loan){
 const [p,s,f,l]=numbers(price,sale,fees,loan); if(p<=0||s<=0||f>100)throw Error('Enter positive prices and fees from 0 to 100%.'); const cost=s*f/100; return {'Selling fees (₹)':cost,'Net sale proceeds (₹)':s-cost-l,'Price change before costs (₹)':s-p};
}
