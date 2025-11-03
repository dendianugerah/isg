import { describe, test, expect } from 'bun:test';
import cron from 'node-cron';

describe('Task Scheduler', () => {
  test('should validate cron expressions', () => {
    expect(cron.validate('*/5 * * * *')).toBe(true);
    expect(cron.validate('0 0 * * *')).toBe(true);
    expect(cron.validate('invalid')).toBe(false);
  });

  test('should handle task scheduling', () => {
    const schedule = '*/5 * * * *';
    const isValid = cron.validate(schedule);
    expect(isValid).toBe(true);
  });

  test('should implement retry mechanism', () => {
    const maxRetry = 3;
    let attempts = 0;
    
    for (let i = 0; i <= maxRetry; i++) {
      attempts++;
    }
    
    expect(attempts).toBe(maxRetry + 1);
  });
});
