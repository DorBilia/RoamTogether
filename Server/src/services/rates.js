import { createHttpError } from "../controllers/auth.js";

const RATES_URL = "https://api.frankfurter.dev/v1/latest";

export async function getRate(currency) {
    if (currency === "ILS") {
        return 1;
    }

    let response;
    let body;
    try {
        response = await fetch(`${RATES_URL}?base=${encodeURIComponent(currency)}&symbols=ILS`, {
            signal: AbortSignal.timeout(5000),
        });
        body = await response.json();
    } catch {
        throw createHttpError(503, "Exchange rate service is unavailable");
    }

    if (response.status === 404) {
        throw createHttpError(400, `Unsupported currency: ${currency}`);
    }
    if (!response.ok || !body.rates?.ILS) {
        throw createHttpError(503, "Exchange rate service is unavailable");
    }
    return body.rates.ILS;
}

export async function sumInAgorot(amounts) {
    const currencies = [...new Set(amounts.map(({ currency }) => currency))];
    const rates = new Map(
        await Promise.all(currencies.map(async (currency) => [currency, await getRate(currency)]))
    );
    return amounts.reduce(
        (sum, { amount, currency }) => sum + Math.round(Math.round(amount * 100) * rates.get(currency)),
        0
    );
}
