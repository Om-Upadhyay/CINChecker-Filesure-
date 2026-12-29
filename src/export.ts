import type { LineCheck } from './validation.ts'

function csvCell(value: string | number | boolean | undefined) {
  let text = value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export function formatCheckResult(check: LineCheck) {
  const duplicate = check.duplicateOf ? ` · Duplicate of line ${check.duplicateOf}` : ''
  const prefix = `Line ${check.line} · ${check.kind} · ${check.valid ? 'Valid format' : `Invalid: ${check.reason}`}${duplicate}`
  if (!check.valid || check.kind !== 'CIN' || !check.cin) return `${prefix} · ${check.normalized}`
  const cin = check.cin
  return `${prefix} · ${check.normalized} · ${cin.listingStatus} · Industry ${cin.industryCode} · ${cin.stateName ?? cin.stateCode} · ${cin.incorporationYear} · ${cin.companyType ?? `Code ${cin.companyTypeCode}`} · Registration ${cin.registrationNumber}`
}

export function formatResultsForClipboard(checks: LineCheck[]) {
  return checks.map(formatCheckResult).join('\n')
}

export function makeResultsCsv(checks: LineCheck[]) {
  const headers = ['Line', 'Input', 'Normalized identifier', 'Identifier type', 'Valid format', 'Duplicate status', 'Reason', 'Listing status', 'Industry code', 'State code', 'State', 'Incorporation year', 'Company type code', 'Company type', 'Registration number']
  const rows = checks.map((check) => [
    check.line, check.input, check.normalized, check.kind, check.valid,
    check.duplicateOf ? `Duplicate of line ${check.duplicateOf}` : '',
    check.reason, check.cin?.listingStatus, check.cin?.industryCode, check.cin?.stateCode,
    check.cin?.stateName, check.cin?.incorporationYear, check.cin?.companyTypeCode,
    check.cin?.companyType, check.cin?.registrationNumber,
  ])
  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}
