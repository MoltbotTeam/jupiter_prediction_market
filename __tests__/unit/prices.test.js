const {
  microUsdToUsd,
  usdToMicroUsd,
  formatUsd,
  calculateProbability
} = require('../../src/utils/prices');

const {
  parsePositionsResponse,
  parseMarketResponse,
  parseEventsResponse,
  filterClaimable,
  filterOpen,
  aggregatePnL
} = require('../../src/utils/parser');

describe('Price Utilities', () => {
  describe('microUsdToUsd', () => {
    test('converts micro USD to USD correctly', () => {
      expect(microUsdToUsd(1000000)).toBe(1);
      expect(microUsdToUsd(500000)).toBe(0.5);
      expect(microUsdToUsd(33000)).toBe(0.033);
    });

    test('handles string inputs', () => {
      expect(microUsdToUsd('1000000')).toBe(1);
    });

    test('returns null for null/undefined', () => {
      expect(microUsdToUsd(null)).toBeNull();
      expect(microUsdToUsd(undefined)).toBeNull();
    });
  });

  describe('calculateProbability', () => {
    test('calculates probability from micro USD', () => {
      expect(calculateProbability(500000)).toBe(50);
      expect(calculateProbability(700000)).toBe(70);
    });

    test('calculates probability from decimal', () => {
      expect(calculateProbability(0.5)).toBe(50);
      expect(calculateProbability(0.7)).toBe(70);
    });

    test('returns null for null input', () => {
      expect(calculateProbability(null)).toBeNull();
    });
  });

  describe('formatUsd', () => {
    test('formats micro USD to currency string', () => {
      expect(formatUsd(1000000)).toBe('$1.00');
      expect(formatUsd(500000)).toBe('$0.50');
    });

    test('respects decimals parameter', () => {
      expect(formatUsd(33333, 4)).toBe('$0.0333');
    });
  });
});

describe('Parser Utilities', () => {
  describe('parsePositionsResponse', () => {
    test('parses positions array correctly', () => {
      const response = {
        data: [
          { contracts: '100', totalCostUsd: '650000', pnlUsd: '350000', claimable: true, claimed: false }
        ]
      };

      const result = parsePositionsResponse(response);
      expect(result).toHaveLength(1);
      expect(result[0].contracts).toBe(100);
      expect(result[0].totalCostUsd).toBe(0.65);
      expect(result[0].claimable).toBe(true);
    });

    test('handles null response', () => {
      expect(parsePositionsResponse(null)).toEqual([]);
    });
  });

  describe('parseMarketResponse', () => {
    test('parses market with nested pricing', () => {
      const market = {
        marketId: 'm1',
        pricing: { buyYesPriceUsd: '650000', volume: '450000' }
      };

      const result = parseMarketResponse(market);
      expect(result.buyYesPriceUsd).toBe(0.65);
      expect(result.volumeUsd).toBe(0.45);
    });

    test('parses market with flat pricing', () => {
      const market = {
        marketId: 'm1',
        buyYesPriceUsd: '700000',
        volumeUsd: '500000'
      };

      const result = parseMarketResponse(market);
      expect(result.buyYesPriceUsd).toBe(0.7);
    });
  });

  describe('filterClaimable', () => {
    test('filters claimable positions', () => {
      const positions = [
        { claimable: true, claimed: false },
        { claimable: true, claimed: true },
        { claimable: false, claimed: false }
      ];

      const result = filterClaimable(positions);
      expect(result).toHaveLength(1);
    });
  });

  describe('filterOpen', () => {
    test('filters open positions', () => {
      const positions = [
        { contracts: 100, claimed: false },
        { contracts: 0, claimed: false },
        { contracts: 50, claimed: true }
      ];

      const result = filterOpen(positions);
      expect(result).toHaveLength(1);
      expect(result[0].contracts).toBe(100);
    });
  });

  describe('aggregatePnL', () => {
    test('calculates aggregated P&L', () => {
      const positions = [
        { valueUsd: 100, totalCostUsd: 80, pnlUsd: 20, realizedPnlUsd: 5, feesPaidUsd: 2 },
        { valueUsd: 50, totalCostUsd: 40, pnlUsd: 10, realizedPnlUsd: 3, feesPaidUsd: 1 }
      ];

      const result = aggregatePnL(positions);
      expect(result.totalValue).toBe(150);
      expect(result.totalPnL).toBe(30);
      expect(result.totalRealizedPnL).toBe(8);
    });

    test('handles empty array', () => {
      const result = aggregatePnL([]);
      expect(result.totalValue).toBe(0);
    });
  });
});
