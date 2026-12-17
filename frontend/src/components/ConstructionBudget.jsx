import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/constructionBudget';
export default function ConstructionBudget({price}){return <ScenarioPlanner title={"Construction budget"} description={"Estimate additional building costs using a proposed built area and contingency."} labels={["Proposed built area (sq ft)", "Construction rate (\u20b9/sq ft)", "Contingency (%)"]} defaults={["1000", "2000", "10"]} calculate={calculate} price={price}/>;}
