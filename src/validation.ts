export type IdentifierKind = 'CIN' | 'LLPIN' | 'Unknown'

export interface ParsedCin {
  listingStatus: 'Listed' | 'Unlisted'
  industryCode: string
  stateCode: string
  stateName?: string
  incorporationYear: number
  companyTypeCode: string
  companyType?: string
  registrationNumber: string
}

export interface LineCheck {
  line: number
  input: string
  normalized: string
  kind: IdentifierKind
  valid: boolean
  reason?: string
  cin?: ParsedCin
  duplicateOf?: number
}

const states: Record<string, string> = {
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam',
  BR: 'Bihar', CH: 'Chandigarh', CG: 'Chhattisgarh', DD: 'Daman and Diu (legacy code)', DH: 'Dadra and Nagar Haveli',
  DL: 'Delhi', DN: 'Dadra and Nagar Haveli (legacy code)',
  GA: 'Goa', GJ: 'Gujarat', HP: 'Himachal Pradesh', HR: 'Haryana', JH: 'Jharkhand', JK: 'Jammu and Kashmir',
  KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh', LD: 'Lakshadweep', MH: 'Maharashtra', ML: 'Meghalaya', MN: 'Manipur',
  MP: 'Madhya Pradesh', MZ: 'Mizoram', NL: 'Nagaland', OD: 'Odisha', OR: 'Odisha (legacy code)',
  PB: 'Punjab', PY: 'Puducherry', RJ: 'Rajasthan', SK: 'Sikkim', TN: 'Tamil Nadu', TR: 'Tripura',
  TS: 'Telangana', UK: 'Uttarakhand', UA: 'Uttarakhand (legacy code)', UP: 'Uttar Pradesh', WB: 'West Bengal',
}

const companyTypes: Record<string, string> = {
  GOI: 'Union Government company',
  SGC: 'State Government company',
  PLC: 'Public limited Indian non-government company',
  PTC: 'Private limited Indian non-government company',
  OPC: 'One Person Company',
  FLC: 'Public limited foreign company incorporated in India',
  FTC: 'Private limited foreign company incorporated in India',
  ULL: 'Unlimited liabilities public',
  ULT: 'Unlimited liabilities private',
  GAP: 'Guarantee and association public',
  GAT: 'Guarantee and association private',
  NPL: 'Section 25 company',
}

const supportedStateCodes = new Set(Object.keys(states))
const supportedCompanyTypeCodes = new Set(Object.keys(companyTypes))

function detectKind(value: string): IdentifierKind {
  if (/^[LU]/i.test(value) || value.length === 21) return 'CIN'
  if (value.includes('-') || /^[A-Za-z]{3}\s*\d{4}$/.test(value) || value.length <= 8) return 'LLPIN'
  return 'Unknown'
}

function checkCin(value: string, line: number, input: string): LineCheck {
  const base = { line, input, normalized: value, kind: 'CIN' as const }
  if (value.length !== 21) return { ...base, valid: false, reason: `CIN must contain exactly 21 characters; this line has ${value.length}.` }
  if (!/^[LU]/.test(value)) return { ...base, valid: false, reason: 'The first character must be L (listed) or U (unlisted).' }
  if (!/^\d{5}$/.test(value.slice(1, 6))) return { ...base, valid: false, reason: 'Characters 2–6 must be a five-digit industry code.' }
  if (!/^[A-Z]{2}$/.test(value.slice(6, 8))) return { ...base, valid: false, reason: 'Characters 7–8 must be a two-letter state or territory code.' }
  if (!/^\d{4}$/.test(value.slice(8, 12))) return { ...base, valid: false, reason: 'Characters 9–12 must be a four-digit incorporation year.' }
  if (!/^[A-Z]{3}$/.test(value.slice(12, 15))) return { ...base, valid: false, reason: 'Characters 13–15 must be a three-letter company type code.' }
  if (!/^\d{6}$/.test(value.slice(15, 21))) return { ...base, valid: false, reason: 'Characters 16–21 must be a six-digit registration number.' }

  const stateCode = value.slice(6, 8)
  const companyTypeCode = value.slice(12, 15)
  const incorporationYear = Number(value.slice(8, 12))
  if (!supportedStateCodes.has(stateCode)) return { ...base, valid: false, reason: `State code ${stateCode} is not a supported Indian state or territory abbreviation.` }
  if (incorporationYear === 0) return { ...base, valid: false, reason: 'Incorporation year cannot be 0000.' }
  if (incorporationYear > new Date().getFullYear()) return { ...base, valid: false, reason: 'Incorporation year cannot be in the future.' }
  if (!supportedCompanyTypeCodes.has(companyTypeCode)) return { ...base, valid: false, reason: `Company type code ${companyTypeCode} is not in the supported CIN code list.` }
  return {
    ...base,
    valid: true,
    cin: {
      listingStatus: value[0] === 'L' ? 'Listed' : 'Unlisted',
      industryCode: value.slice(1, 6),
      stateCode,
      stateName: states[stateCode],
      incorporationYear,
      companyTypeCode,
      companyType: companyTypes[companyTypeCode],
      registrationNumber: value.slice(15, 21),
    },
  }
}

export function checkLine(input: string, line: number): LineCheck | null {
  const normalized = input.trim().replace(/\s+/g, '').toUpperCase()
  if (!normalized) return null
  const kind = detectKind(normalized)
  if (normalized.length > 21) {
    return {
      line,
      input,
      normalized: `${normalized.slice(0, 36)}…`,
      kind,
      valid: false,
      reason: 'Entry is longer than the maximum supported identifier length of 21 characters.',
    }
  }
  if (kind === 'CIN') return checkCin(normalized, line, input)
  if (kind === 'LLPIN') {
    const base = { line, input, normalized, kind }
    if (/^[A-Z]{3}-?\d{4}$/.test(normalized)) return { ...base, valid: true }
    return { ...base, valid: false, reason: 'LLPIN must have three letters followed by a hyphen (optional) and four digits, for example AAB-1234.' }
  }
  return { line, input, normalized, kind, valid: false, reason: 'This line does not match a recognizable CIN or LLPIN shape. CINs have 21 characters; LLPINs have three letters and four digits.' }
}

export function checkLines(text: string): { checks: LineCheck[]; blankLines: number } {
  const lines = text.split(/\r?\n/)
  const checks: LineCheck[] = []
  const firstByIdentifier = new Map<string, number>()
  let blankLines = 0
  lines.forEach((input, index) => {
    const checked = checkLine(input, index + 1)
    if (!checked) {
      blankLines += 1
      return
    }
    const duplicateKey = checked.kind === 'LLPIN' ? checked.normalized.replace('-', '') : checked.normalized
    const firstLine = firstByIdentifier.get(duplicateKey)
    if (firstLine !== undefined) checked.duplicateOf = firstLine
    else firstByIdentifier.set(duplicateKey, checked.line)
    checks.push(checked)
  })
  return { checks, blankLines }
}
