-- Run this ONLY if you already ran the earlier helpline_schema.sql seed data.
-- Corrects the HDFC number and removes unverified SBI/ICICI/Axis numbers.

USE scamtrana1;

UPDATE helplines
SET phone_number = '1800-1600 / 1800-2600',
    description = 'Toll-free, all-India. Also part of official "L-B-W" fraud response: Law (1930) - Bank - Wipe device/change passwords.'
WHERE helpline_name = 'HDFC Bank Fraud Helpline';

UPDATE helplines
SET phone_number = NULL,
    description = 'Verify the current fraud-reporting number on the official bank website or the number printed on the back of your card before publishing.'
WHERE helpline_name IN (
    'SBI Card/Account Block & Fraud',
    'ICICI Bank Fraud Helpline',
    'Axis Bank Fraud Helpline'
);
