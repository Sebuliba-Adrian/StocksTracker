import axios from 'axios';
import { fetchData } from './index';

jest.mock('axios');

const sampleResponse = (entries) => ({
  data: {
    'Time Series (Daily)': entries,
  },
});

const twoDays = sampleResponse({
  '2024-01-02': { '1. open': '100.00' },
  '2024-01-01': { '1. open': '99.50' },
});

describe('fetchData', () => {
  beforeEach(() => {
    axios.get.mockReset();
  });

  test('returns arrays of x and y', async () => {
    axios.get.mockResolvedValue(twoDays);
    const [xs, ys] = await fetchData();
    expect(xs).toHaveLength(2);
    expect(ys).toHaveLength(2);
    expect(ys).toContain('100.00');
  });

  test('uses default symbol FB when none provided', async () => {
    axios.get.mockResolvedValue(twoDays);
    await fetchData();
    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(axios.get.mock.calls[0][0]).toContain('symbol=FB');
  });

  test('uses provided symbol', async () => {
    axios.get.mockResolvedValue(twoDays);
    await fetchData('AAPL');
    expect(axios.get.mock.calls[0][0]).toContain('symbol=AAPL');
  });

  test('returns fresh data each call (no accumulation)', async () => {
    axios.get.mockResolvedValueOnce(sampleResponse({ 'd1': { '1. open': '1' } }));
    axios.get.mockResolvedValueOnce(sampleResponse({ 'd2': { '1. open': '2' } }));
    const first = await fetchData('FB');
    const second = await fetchData('FB');
    expect(first[0]).toEqual(['d1']);
    expect(second[0]).toEqual(['d2']);
  });

  test('export signature unchanged: callable with no args, returns [xs, ys]', async () => {
    axios.get.mockResolvedValue(twoDays);
    const result = await fetchData();
    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(2);
    expect(Array.isArray(result[0])).toBe(true);
    expect(Array.isArray(result[1])).toBe(true);
  });
});
