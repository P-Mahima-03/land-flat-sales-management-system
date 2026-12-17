import {numbers} from './plannerNumbers.js';
export function calculate(price,growth,years){
 const [p,g,y]=numbers(price,growth,years);
 if(p<=0||g>100||!Number.isInteger(y)||y<1||y>50)throw Error('Use growth of 0–100% and 1–50 years.');
 const future=p*(1+g/100)**y;
 return {'Hypothetical future value (₹)':future,'Estimated increase (₹)':future-p};
}
