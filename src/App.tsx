import { useState } from 'react'
import { checkLines, type LineCheck } from './validation'
import { formatResultsForClipboard, makeResultsCsv } from './export'

const exampleIds = 'U12345MH2010PTC123456\nL01631KA2010PLC096843\nAAB-1234'

function App() {
  const [value, setValue] = useState('')
  const [checks, setChecks] = useState<LineCheck[] | null>(null)
  const [blankLines, setBlankLines] = useState(0)
  const [checking, setChecking] = useState(false)
  const [actionMessage, setActionMessage] = useState('')

  function runCheck(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setChecking(true)
    setActionMessage('')
    window.setTimeout(() => {
      const result = checkLines(value)
      setChecks(result.checks)
      setBlankLines(result.blankLines)
      setChecking(false)
    }, 100)
  }

  function clearInput() {
    setValue('')
    setChecks(null)
    setBlankLines(0)
    setActionMessage('Input and results cleared.')
  }

  async function copyResults() {
    if (!checks) return
    try {
      await navigator.clipboard.writeText(formatResultsForClipboard(checks))
      setActionMessage('Results copied to clipboard.')
    } catch {
      setActionMessage('Could not access the clipboard. Check your browser permissions and try again.')
    }
  }

  function exportCsv() {
    if (!checks) return
    const url = URL.createObjectURL(new Blob([`\uFEFF${makeResultsCsv(checks)}`], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'filesure-identifier-checks.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setActionMessage('CSV results exported.')
  }

  const cinCount = checks?.filter((check) => check.kind === 'CIN').length ?? 0
  const llpinCount = checks?.filter((check) => check.kind === 'LLPIN').length ?? 0
  const validCount = checks?.filter((check) => check.valid).length ?? 0

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="FileSure home">
          <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.8 20 6v5.7c0 5-3.4 8.2-8 9.5-4.6-1.3-8-4.5-8-9.5V6l8-3.2Z"/><path d="m8.4 12 2.3 2.3 4.9-5"/></svg></span>
          <span>filesure<span className="brand-period">.</span></span>
        </a>
        <div className="topbar-right"><span className="secure-dot" /> Business identification tools</div>
      </header>

      <main id="home">
        <section className="intro">
          <div className="eyebrow"><span className="eyebrow-line" /> COMPANY IDENTIFICATION</div>
          <h1>Company ID checker</h1>
          <p className="intro-copy">Check CIN and LLPIN formats in one place. Paste a list to review each identifier and see the information encoded in a CIN.</p>
        </section>

        <section className="checker-card" aria-labelledby="checker-title">
          <div className="card-heading">
            <div><p className="section-label">FILESURE CHECKER</p><h2 id="checker-title">Check identifiers</h2></div>
            <span className="heading-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2M8 10.8h5.6M10.8 8v5.6"/></svg></span>
          </div>

          <form onSubmit={runCheck}>
            <div className="input-heading"><label className="input-label" htmlFor="company-ids">Paste one CIN or LLPIN per line</label><button type="button" className="text-button" disabled={checking} onClick={() => { setValue(exampleIds); setChecks(null); setActionMessage('Example identifiers added.') }}>Load examples</button></div>
            <textarea id="company-ids" value={value} onChange={(event) => { setValue(event.target.value); setChecks(null); setActionMessage('') }} placeholder={'U12345MH2010PTC123456\nL01631KA2010PLC096843\nAAB-1234'} rows={7} spellCheck={false} disabled={checking} aria-describedby="format-hint" />
            <div className="input-meta" id="format-hint"><span>Mixed CIN and LLPIN entries are accepted.</span><span>Blank lines are skipped.</span></div>
            <div className="form-actions">
              <button className="check-button" type="submit" disabled={checking}><span className={checking ? 'button-spinner' : ''} aria-hidden="true" />{checking ? 'Checking formats…' : 'Check identifiers'}{!checking && <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" /></svg>}</button>
              <button className="clear-button" type="button" disabled={checking} onClick={clearInput}>Clear</button>
            </div>
          </form>

          {checking && <div className="loading-state" role="status"><span className="small-spinner" />Checking identifier formats locally…</div>}
          {!checking && checks && <section className="results" aria-live="polite" aria-label="Identifier check results">
            <div className="results-heading">
              <div><p className="section-label">RESULTS</p><h3>{validCount} of {checks.length} valid format{checks.length === 1 ? '' : 's'}</h3></div>
              <div className="result-counts"><span className="count-cin">{cinCount} CIN</span><span className="count-llpin">{llpinCount} LLPIN</span></div>
            </div>
            {checks.length === 0 ? <div className="empty-result"><span className="empty-symbol" aria-hidden="true">↳</span><div><strong>No identifiers to check</strong><p>Enter one or more CINs or LLPINs above, then check again.</p></div></div> : <ol className="result-list">
              {checks.map((check) => <li className={`result-item ${check.valid ? 'success' : 'error'}`} key={`${check.line}-${check.normalized}`}>
                <span className="result-icon" aria-label={check.valid ? 'Valid format' : 'Invalid format'}>{check.valid ? '✓' : '!'}</span>
                <div className="result-main">
                  <div className="result-title"><span className="line-number">Line {check.line}</span><code>{check.normalized}</code><span className={`kind-badge ${check.kind.toLowerCase()}`}>{check.kind}</span>{check.duplicateOf && <span className="duplicate-badge">Duplicate of line {check.duplicateOf}</span>}</div>
                  {check.valid && check.kind === 'CIN' && check.cin && <div className="decoded-grid">
                    <span><small>Listing status</small>{check.cin.listingStatus}</span><span><small>Industry code</small>{check.cin.industryCode}</span>
                    <span><small>State</small>{check.cin.stateName ? `${check.cin.stateName} (${check.cin.stateCode})` : check.cin.stateCode}</span>
                    <span><small>Incorporation year</small>{check.cin.incorporationYear}</span>
                    <span><small>Company type</small>{check.cin.companyType ? `${check.cin.companyType} (${check.cin.companyTypeCode})` : `Code ${check.cin.companyTypeCode}`}</span>
                    <span><small>Registration number</small>{check.cin.registrationNumber}</span>
                  </div>}
                  {check.valid && check.kind === 'LLPIN' && <p className="result-detail">Valid LLPIN structure. Identifier characters do not encode company details.</p>}
                  {!check.valid && <p className="result-detail">{check.reason}</p>}
                </div>
              </li>)}
            </ol>}
            {blankLines > 0 && <p className="blank-note">{blankLines} blank line{blankLines === 1 ? '' : 's'} skipped.</p>}
            <p className="registry-note">Format and decoded identifier fields only. This does not confirm MCA registration or current company registry information.</p>
            <div className="result-actions"><button className="secondary-button" type="button" onClick={copyResults} disabled={!checks.length}>Copy results</button><button className="secondary-button" type="button" onClick={exportCsv} disabled={!checks.length}>Export CSV</button></div>
          </section>}

          {actionMessage && <p className="action-message" role="status">{actionMessage}</p>}
          <div className="privacy-note"><span className="lock-icon" aria-hidden="true"><svg viewBox="0 0 20 20"><rect x="4" y="8" width="12" height="9" rx="2"/><path d="M7 8V6a3 3 0 0 1 6 0v2m-3 4v2"/></svg></span><span>Your identifiers are checked in your browser and are not stored.</span></div>
        </section>

        <section className="about-row" aria-label="About this check">
          <div className="about-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg></div>
          <p><strong>Format check, not a registry lookup.</strong><br />CINs encode a listing marker, industry code, state, year, company type and registration number. LLPINs are identified by structure and do not contain those decoded company details.</p>
        </section>
      </main>

      <footer><span>© 2026 FileSure</span><span>Company information, made clearer.</span></footer>
    </div>
  )
}

export default App
