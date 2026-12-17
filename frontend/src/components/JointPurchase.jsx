import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/jointPurchase';
export default function JointPurchase({price}){return <ScenarioPlanner title={"Joint purchase contributions"} description={"Plan two buyers\u2019 cash contributions based on an agreed percentage. Does not determine legal ownership."} labels={["Buyer A contribution (%)", "Shared additional expenses (\u20b9)"]} defaults={["50", "0"]} calculate={calculate} price={price}/>;}
