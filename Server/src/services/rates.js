import { createHttpError } from "../controllers/auth.js";

const RATES_URL = "https://api.frankfurter.dev/v1/latest";

export const SUPPORTED_CURRENCIES = new Set([
    "AUD", "BRL", "CAD", "CHF", "CNY", "CZK", "DKK", "EUR", "GBP", "HKD",
    "HUF", "IDR", "ILS", "INR", "ISK", "JPY", "KRW", "MXN", "MYR", "NOK",
    "NZD", "PHP", "PLN", "RON", "SEK", "SGD", "THB", "TRY", "USD", "ZAR",
]);

// Fixed rates for the budget test cases, e.g. {"USD":3.7,"EUR":4}
const mockRates = JSON.parse(process.env.MOCK_RATES || "{}");

export async function getRate(currency) {
    if (currency === "ILS") {
        return 1;
    }
    if (mockRates[currency]) {
        return mockRates[currency];
    }

    try {
        const response = await fetch(`${RATES_URL}?base=${currency}&symbols=ILS`, {
            signal: AbortSignal.timeout(5000),
        });
        const rate = (await response.json()).rates?.ILS;
        if (!rate) {
            throw new Error(`No ILS rate for ${currency}`);
        }
        return rate;
    } catch (err) {
        console.error("Failed to fetch exchange rate:", err);
        throw createHttpError(503, "Exchange rate service is unavailable");
    }
}

export async function convertToAgorot(amounts) {
    const currencies = [...new Set(amounts.map(({ currency }) => currency))];
    const rates = new Map(
        await Promise.all(currencies.map(async (currency) => [currency, await getRate(currency)]))
    );
    return amounts.map(({ amount, currency }) => Math.round(Math.round(amount * 100) * rates.get(currency)));
}
