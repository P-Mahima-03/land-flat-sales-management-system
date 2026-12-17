import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/offerPlanner';
export default function OfferPlanner({price}){return <ScenarioPlanner title={"Offer negotiation planner"} description={"Compare a proposed offer against the listing price."} labels={["Proposed offer (\u20b9)", "Maximum budget (\u20b9)"]} defaults={["", ""]} calculate={calculate} price={price}/>;}
