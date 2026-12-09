import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateBookingSlot } from '../lib/booking';
describe('consultation slot input', () => {
  it('accepts valid date and time', () => assert.equal(validateBookingSlot('2027-01-20','09:30'),true));
  it('rejects invalid dates and times', () => {
    for (const [date,time] of [['2027-02-30','09:30'],['2027-01-20','25:30'],['x','09:30'],['2027-01-20','09:99']]) assert.equal(validateBookingSlot(date,time),false);
  });
});
