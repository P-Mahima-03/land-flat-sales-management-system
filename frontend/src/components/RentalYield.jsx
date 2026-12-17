import React from 'react';
import ScenarioPlanner from './ScenarioPlanner';
import {calculate} from '../utils/rentalYield';
export default function RentalYield({price}){return <ScenarioPlanner title={"Rental yield estimator"} description={"Estimate rental income after vacancy and annual expenses."} labels={["Monthly rent (\u20b9)", "Vacant months per year", "Annual expenses (\u20b9)"]} defaults={["15000", "1", "12000"]} calculate={calculate} price={price}/>;}
