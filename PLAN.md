# PLAN — Make stock symbol configurable + fix duplicate-data bug

## 1. Scope
**In scope:**
- `fetchData(symbol)` accepts a stock symbol argument (default `"FB"` for backward compatibility).
- Module-level mutable `XValues` / `YValues` arrays moved inside the function so repeated calls return fresh data.
- `API_KEY` read from `process.env.REACT_APP_ALPHA_KEY` with fallback to current hardcoded key (so demo still works without an `.env`).
- Add a small `.env.example` documenting the env var.

**Out of scope:**
- Dashboard UI changes (still uses default symbol for now).
- Error handling improvements (the empty catch stays — separate change).
- Migrating class component to hooks.
- Removing the hardcoded API key entirely (would break the demo for anyone without a key).

## 2. Assumptions
- Jest + React Testing Library are available via CRA — no new test infra needed.
- `axios` mockable via `jest.mock`. We will mock it because hitting Alpha Vantage in tests is flaky.
- No characterization test for `Dashboard.js` since UI rendering with Plotly is brittle in jsdom — we will manually smoke-test the dev server instead.

## 3. Test plan
1. `fetchData_returns_arrays_of_x_and_y` — mocked axios returns 2 days of data, fetchData returns `[xs, ys]` of length 2.
2. `fetchData_uses_default_symbol_FB_when_none_provided` — assert axios was called with a URL containing `symbol=FB`.
3. `fetchData_uses_provided_symbol` — call `fetchData("AAPL")`, assert URL contains `symbol=AAPL`.
4. `fetchData_returns_fresh_data_each_call` — call twice with different mocked responses, both calls return only their own data (no accumulation).
5. **Characterization test** `fetchData_export_signature_unchanged` — `fetchData` is still callable with no args and returns an array of two arrays (unchanged contract).

## 4. File plan
| File | Change | Purpose |
|---|---|---|
| `src/apis/index.js` | edit | Accept `symbol` param, move arrays inside, read env var |
| `src/apis/index.test.js` | new | All 5 tests above (CRA convention: `*.test.js` next to source) |
| `.env.example` | new | Document `REACT_APP_ALPHA_KEY` |

## 5. Out-of-scope files (legacy guard)
- `src/App.js` — entry point unchanged
- `src/components/DashBoard/Dashboard.js` — still calls `fetchData()` with no args, default symbol applies
- `src/index.js`, `public/*` — untouched
- `package.json` — no new deps, axios already mockable

## 6. Rollback
Single commit. `git revert HEAD` reverts the API change. Dashboard continues working because the default symbol preserves prior behavior.
