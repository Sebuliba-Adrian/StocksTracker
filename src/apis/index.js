import axios from 'axios';

const API_KEY = process.env.REACT_APP_ALPHA_KEY || 'HGJWFG4N8AQ66ICD';
const DEFAULT_SYMBOL = 'FB';

const buildUrl = (symbol) =>
    `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY_ADJUSTED&symbol=${symbol}&outputsize=compact&apikey=${API_KEY}`;

export const fetchData = async (symbol = DEFAULT_SYMBOL) => {
    const xs = [];
    const ys = [];
    try {
        const results = await axios.get(buildUrl(symbol));
        for (var key in results['data']['Time Series (Daily)']) {
            xs.push(key);
            ys.push(results['data']['Time Series (Daily)'][key]['1. open']);
        }
        return [xs, ys];
    } catch (error) {
        return [xs, ys];
    }
};
