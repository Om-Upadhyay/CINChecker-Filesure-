import test from 'node:test'
import assert from 'node:assert/strict'
import { checkLine, checkLines } from '../src/validation.ts'
import { formatResultsForClipboard, makeResultsCsv } from '../src/export.ts'

test('parses all encoded CIN segments', () => {
  const result = checkLine('U12345MH2010PTC123456', 1)
  assert.equal(result.valid, true)
  assert.equal(result.kind, 'CIN')
  assert.deepEqual(result.cin, {
    listingStatus: 'Unlisted',
    industryCode: '12345',
    stateCode: 'MH',
    stateName: 'Maharashtra',
    incorporationYear: 2010,
    companyTypeCode: 'PTC',
    companyType: 'Private limited Indian non-government company',
    registrationNumber: '123456',
  })
})

test('normalizes lowercase and whitespace and parses listed CIN', () => {
  const result = checkLine(' l01631 ka 2010 plc 096843 ', 1)
  assert.equal(result.valid, true)
  assert.equal(result.normalized, 'L01631KA2010PLC096843')
  assert.equal(result.cin.listingStatus, 'Listed')
  assert.equal(result.cin.stateName, 'Karnataka')
})

test('accepts documented current CIN state and company type codes and preserves leading zeroes', () => {
  const result = checkLine('U00001DH2020OPC000001', 1)
  assert.equal(result.valid, true)
  assert.equal(result.cin.stateName, 'Dadra and Nagar Haveli')
  assert.equal(result.cin.companyType, 'One Person Company')
  assert.equal(result.cin.industryCode, '00001')
  assert.equal(result.cin.registrationNumber, '000001')
})

test('rejects invalid CIN length and reports the exact structural segment', () => {
  assert.match(checkLine('U12345MH2010PTC12345', 1).reason, /exactly 21 characters/)
  assert.match(checkLine('U12X45MH2010PTC123456', 1).reason, /industry code/)
  assert.match(checkLine('U12345M12010PTC123456', 1).reason, /state or territory code/)
  assert.match(checkLine('U12345MH20A0PTC123456', 1).reason, /incorporation year/)
  assert.match(checkLine('U12345MH0000PTC123456', 1).reason, /cannot be 0000/)
  const futureYear = String(new Date().getFullYear() + 1)
  assert.match(checkLine(`U12345MH${futureYear}PTC123456`, 1).reason, /cannot be in the future/)
  assert.match(checkLine('U12345MH2010PT1123456', 1).reason, /company type code/)
  assert.match(checkLine('U12345MH2010PTC12345X', 1).reason, /registration number/)
  assert.match(checkLine('X12345MH2010PTC123456', 1).reason, /first character/)
  assert.match(checkLine('U12345ZZ2010PTC123456', 1).reason, /State code ZZ/)
  assert.match(checkLine('U12345MH2010XYZ123456', 1).reason, /Company type code XYZ/)
})

test('recognizes LLPINs as a separate format and accepts optional displayed hyphen', () => {
  for (const value of ['AAB-1234', 'aab1234']) {
    const result = checkLine(value, 1)
    assert.equal(result.valid, true)
    assert.equal(result.kind, 'LLPIN')
    assert.equal(result.cin, undefined)
  }
  assert.match(checkLine('AA-1234', 1).reason, /three letters/)
  assert.match(checkLine('AAB-123', 1).reason, /four digits/)
  assert.match(checkLine('AA1-2345', 1).reason, /three letters/)
})

test('checks mixed lines independently, skips blanks and flags normalized duplicates', () => {
  const result = checkLines('  u12345 mh2010 ptc123456\n\nAAB-1234\naab1234\nnot-an-id')
  assert.equal(result.blankLines, 1)
  assert.deepEqual(result.checks.map(({ line, kind, valid, duplicateOf }) => ({ line, kind, valid, duplicateOf })), [
    { line: 1, kind: 'CIN', valid: true, duplicateOf: undefined },
    { line: 3, kind: 'LLPIN', valid: true, duplicateOf: undefined },
    { line: 4, kind: 'LLPIN', valid: true, duplicateOf: 3 },
    { line: 5, kind: 'LLPIN', valid: false, duplicateOf: undefined },
  ])
})

test('marks CIN duplicates after case and whitespace normalization without invalidating them', () => {
  const checks = checkLines('U12345MH2010PTC123456\n u 12345 mh 2010 ptc 123456 ').checks
  assert.deepEqual(checks.map(({ line, normalized, valid, duplicateOf }) => ({ line, normalized, valid, duplicateOf })), [
    { line: 1, normalized: 'U12345MH2010PTC123456', valid: true, duplicateOf: undefined },
    { line: 2, normalized: 'U12345MH2010PTC123456', valid: true, duplicateOf: 1 },
  ])
})

test('marks LLPIN duplicates across case, whitespace and optional hyphen variants', () => {
  const checks = checkLines('AAB-1234\n a a b - 1 2 3 4 \naab1234').checks
  assert.deepEqual(checks.map(({ line, normalized, valid, duplicateOf }) => ({ line, normalized, valid, duplicateOf })), [
    { line: 1, normalized: 'AAB-1234', valid: true, duplicateOf: undefined },
    { line: 2, normalized: 'AAB-1234', valid: true, duplicateOf: 1 },
    { line: 3, normalized: 'AAB1234', valid: true, duplicateOf: 1 },
  ])
})

test('handles empty and whitespace-only input explicitly', () => {
  assert.equal(checkLine('   ', 1), null)
  assert.deepEqual(checkLines('  \n\t\n').checks, [])
  assert.equal(checkLines('  \n\t\n').blankLines, 3)
})

test('rejects very long input without returning a huge display value', () => {
  const result = checkLine(`U${'9'.repeat(1_000_000)}`, 1)
  assert.equal(result.valid, false)
  assert.match(result.reason, /maximum supported identifier length/)
  assert.ok(result.normalized.length < 40)
})

test('copies readable result details and exports quoted CSV fields safely', () => {
  const results = checkLines('U12345MH2010PTC123456\n u 12345 mh 2010 ptc 123456\n=1+1').checks
  const clipboardText = formatResultsForClipboard(results)
  assert.match(clipboardText, /Line 1 · CIN · Valid format/)
  assert.match(clipboardText, /Private limited Indian non-government company/)
  assert.match(clipboardText, /Line 2 · CIN · Valid format · Duplicate of line 1/)
  assert.match(clipboardText, /Line 3 · LLPIN · Invalid:/)

  const csv = makeResultsCsv(results)
  assert.match(csv, /"Company type"/)
  assert.match(csv, /"Maharashtra"/)
  assert.match(csv, /"Duplicate status"/)
  assert.match(csv, /"Duplicate of line 1"/)
  assert.match(csv, /"'=1\+1"/)
  assert.equal(csv.split('\r\n').length, 4)
})
