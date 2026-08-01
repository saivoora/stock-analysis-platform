import yahooFinance from 'yahoo-finance2';

// Set up yahoo-finance2 globally
yahooFinance.setGlobalConfig({
  queue: {
    concurrency: 2, // limit concurrent requests to avoid rate limits
    timeout: 5000,
  },
});

export { yahooFinance };
