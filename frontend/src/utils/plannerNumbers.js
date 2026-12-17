export function numbers(...values){
 if(values.some(v=>v==null||String(v).trim()===''||!Number.isFinite(Number(v))||Number(v)<0))throw Error('Enter valid non-negative numbers in all fields.');
 return values.map(Number);
}
