import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/paymentSchedule';
export default function PaymentSchedule({price}){return <ScenarioPlanner title={"Purchase payment schedule"} description={"Plan equal instalments after an initial deposit; excludes interest."} labels={["Initial deposit (%)", "Number of instalments"]} defaults={["20", "12"]} calculate={calculate} price={price}/>;}
