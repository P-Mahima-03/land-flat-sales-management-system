export const catalog = [
  {
    "title": "Purchase costs",
    "tools": [
      {
        "id": "PurchaseEstimate",
        "label": "Purchase estimate"
      },
      {
        "id": "PurchaseBreakdown",
        "label": "Purchase price breakdown"
      },
      {
        "id": "BuyerBudget",
        "label": "Buyer budget"
      },
      {
        "id": "JointPurchase",
        "label": "Joint purchase contributions"
      },
      {
        "id": "CashReserve",
        "label": "Cash reserve planning"
      }
    ]
  },
  {
    "title": "Financing",
    "tools": [
      {
        "id": "LoanPlanner",
        "label": "Home loan planner"
      },
      {
        "id": "LoanStress",
        "label": "Loan stress test"
      },
      {
        "id": "PaymentSchedule",
        "label": "Purchase payment schedule"
      },
      {
        "id": "SavingsTimeline",
        "label": "Savings timeline"
      },
      {
        "id": "OfferPlanner",
        "label": "Offer negotiation planner"
      }
    ]
  },
  {
    "title": "Ownership and investment",
    "tools": [
      {
        "id": "RunningCosts",
        "label": "Ownership running costs"
      },
      {
        "id": "RentalYield",
        "label": "Rental yield estimator"
      },
      {
        "id": "BreakEvenRent",
        "label": "Rental break-even rent"
      },
      {
        "id": "Appreciation",
        "label": "Property appreciation scenarios"
      },
      {
        "id": "ResaleProceeds",
        "label": "Resale proceeds"
      }
    ]
  },
  {
    "title": "Construction and renovation",
    "tools": [
      {
        "id": "ConstructionBudget",
        "label": "Construction budget"
      },
      {
        "id": "RenovationAllowance",
        "label": "Renovation allowance"
      }
    ]
  }
];
export function findTools(query){
 const terms=String(query??'').trim().toLowerCase().split(/\s+/).filter(Boolean);
 return catalog.map(group=>({...group,tools:group.tools.filter(tool=>terms.every(term=>`${group.title} ${tool.label}`.toLowerCase().includes(term)))})).filter(group=>group.tools.length);
}
