import {numbers} from './plannerNumbers.js';
import {loanEstimate} from './loanEstimate.js';
export function calculate(price,deposit,rate,increase,years){
 const [p,d,r,i,y]=numbers(price,deposit,rate,increase,years); const current=loanEstimate(p,d,r,y).monthly, stressed=loanEstimate(p,d,r+i,y).monthly; return {'Current monthly payment (₹)':current,'Stressed monthly payment (₹)':stressed,'Additional monthly payment (₹)':stressed-current};
}
