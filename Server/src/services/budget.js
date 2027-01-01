const WARNING_PERCENT = 80;

function budgetStatus(total, budget) {
    if (total > budget) return "over";
    return total * 100 >= budget * WARNING_PERCENT ? "warning" : "ok";
}

export function summarizeBudget(budget, agorotAmounts) {
    const total = agorotAmounts.reduce((sum, amount) => sum + amount, 0);
    if (budget == null) {
        return { budget: null, total: total / 100, remaining: null, percent: null, status: null };
    }

    const budgetAgorot = Math.round(budget * 100);
    return {
        budget,
        total: total / 100,
        remaining: (budgetAgorot - total) / 100,
        percent: budgetAgorot === 0 ? null : Math.round((total * 1000) / budgetAgorot) / 10,
        status: budgetStatus(total, budgetAgorot),
    };
}
