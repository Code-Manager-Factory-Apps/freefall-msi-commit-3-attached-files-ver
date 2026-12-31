import { badge, clear, copyButton, el } from '../../shared/dom.js';
import { formatTimestamp } from '../../shared/format.js';

function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const trimmed = value.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed, 'https://example.invalid');
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
  } catch {
    return null;
  }
  return null;
}

function makeCodeBlock(codeText, copyLabel) {
  return el('div', {}, [
    el('div', { className: 'filter-bar' }, [
      copyButton(codeText, copyLabel),
    ]),
    el('pre', { className: 'log-viewer', text: codeText }),
  ]);
}

function makeCertField(label, value, copyable = false, fallback = 'Pending Windows signing run') {
  const hasValue = Boolean(value && String(value).trim());
  const display = hasValue ? String(value) : fallback;
  return [
    el('dt', { text: label }),
    el('dd', {}, [
      el('span', { className: hasValue ? 'hash' : 'muted', text: display }),
      copyable && hasValue ? [' ', copyButton(display, `Copy ${label}`)] : null,
    ]),
  ];
}

/** Render the Windows GUI and PowerShell certificate trust guide with live metadata. */
export function renderTrustGuide(container, data) {
  if (!container) return;
  clear(container);

  const hasEnvelope = Boolean(data && typeof data === 'object' && ('evidence' in data || 'errors' in data));
  const rawEvidence = hasEnvelope ? data.evidence : data;
  const evidenceError = data?.errors?.evidence || (hasEnvelope && !rawEvidence ? 'Evidence data is unavailable.' : null);
  const evidence = rawEvidence && typeof rawEvidence === 'object' ? rawEvidence : {};
  const cert = evidence?.certificate ?? {};
  const release = evidence?.release ?? {};

  const cerFilename = 'Freefall-v0.6.0-SelfSigned.cer';
  const pemFilename = 'Freefall-v0.6.0-SelfSigned.pem';
  const msiFilename = release.msi_filename || 'Freefall-windows-x64.msi';
  const cerUrl = safeUrl(release.cert_cer_url);
  const pemUrl = safeUrl(release.cert_pem_url);
  const hasCertMetadata = !evidenceError && Boolean(cert.thumbprint_sha1 || cert.sha256_fingerprint || cert.subject);

  container.append(
    el('p', { className: 'section-kicker', text: 'Certificate Trust Guide' }),
    el('h2', { text: 'Install the Self-Signed Public Certificate First' }),
    el('p', {
      className: 'section-intro',
      text: 'Because this MSI is signed with a self-signed Authenticode certificate instead of a paid commercial CA, Windows will not trust it until you import the public .cer file. Never import a .pfx, .p12, or private key.',
    }),
  );

  if (evidenceError) {
    container.append(
      el('div', { className: 'error-state' }, [
        el('p', {}, [
          badge('DATA ERROR', 'fail'),
          ' ',
          el('strong', { text: 'Certificate identity could not be loaded.' }),
        ]),
        el('p', { text: `Unable to read data/evidence.json (${evidenceError}). Do not trust any certificate without verified fingerprint metadata.` }),
      ]),
    );
  }

  const certCard = el('article', { className: 'trust-card' }, [
    el('div', { className: 'section-heading' }, [
      el('div', {}, [
        el('h3', { text: 'Live Certificate Identity' }),
        el('p', { text: 'Match this subject and thumbprint when Windows prompts you to confirm trust.' }),
      ]),
      badge(
        evidenceError ? 'Data Error' : (hasCertMetadata ? 'Certificate Recorded' : 'Pending Build'),
        evidenceError ? 'fail' : (hasCertMetadata ? 'pass' : 'na'),
      ),
    ]),
    el('dl', { className: 'data-list' }, [
      ...makeCertField('Subject', cert.subject, true, evidenceError ? 'Unavailable (evidence load error)' : 'Pending Windows signing run'),
      ...makeCertField('Thumbprint (SHA-1)', cert.thumbprint_sha1, true, evidenceError ? 'Unavailable (evidence load error)' : 'Pending Windows signing run'),
      ...makeCertField('Fingerprint (SHA-256)', cert.sha256_fingerprint, true, evidenceError ? 'Unavailable (evidence load error)' : 'Pending Windows signing run'),
      ...makeCertField('Algorithm', cert.algorithm || (evidenceError ? '' : 'RSA / SHA-256 Authenticode'), false, evidenceError ? 'Unavailable (evidence load error)' : 'Pending Windows signing run'),
      ...makeCertField('Valid From', cert.not_before ? formatTimestamp(cert.not_before) : '', false, evidenceError ? 'Unavailable (evidence load error)' : 'Pending Windows signing run'),
      ...makeCertField('Valid Until', cert.not_after ? formatTimestamp(cert.not_after) : '', false, evidenceError ? 'Unavailable (evidence load error)' : 'Pending Windows signing run'),
      el('dt', { text: 'Public Cert Files' }),
      el('dd', {}, [
        cerUrl
          ? el('a', { href: cerUrl, target: cerUrl.startsWith('http') ? '_blank' : undefined, rel: cerUrl.startsWith('http') ? 'noopener noreferrer' : undefined, text: cerFilename })
          : el('span', { className: 'muted', text: `${cerFilename} (${evidenceError ? 'unavailable — data error' : 'unavailable — pending signing run'})` }),
        ' · ',
        pemUrl
          ? el('a', { href: pemUrl, target: pemUrl.startsWith('http') ? '_blank' : undefined, rel: pemUrl.startsWith('http') ? 'noopener noreferrer' : undefined, text: pemFilename })
          : el('span', { className: 'muted', text: `${pemFilename} (${evidenceError ? 'unavailable — data error' : 'unavailable — pending signing run'})` }),
        ' · ',
        el('a', { href: 'public-cert/README.md', text: 'Certificate directory notes' }),
      ]),
    ]),
  ]);

  const guiCard = el('article', { className: 'trust-card' }, [
    el('h3', { text: 'Option A: Windows GUI (Certificate Import Wizard)' }),
    el('p', { text: 'Use the built-in Windows wizard if you prefer a graphical setup.' }),
    el('ol', {}, [
      el('li', { text: `Double-click ${cerFilename} and choose Install Certificate...` }),
      el('li', { text: 'Select Local Machine (all users, requires Administrator) or Current User (no Administrator required), then click Next.' }),
      el('li', { text: 'Choose Place all certificates in the following store -> Browse... -> Trusted Root Certification Authorities.' }),
      el('li', { text: 'Click Finish and verify the thumbprint in the Windows security prompt matches the live thumbprint above before clicking Yes.' }),
      el('li', { text: 'Optional but recommended for MSI publisher trust: repeat steps 1–4 and place the certificate in Trusted Publishers as well.' }),
    ]),
  ]);

  const adminPs = [
    `# Run in PowerShell as Administrator (LocalMachine)`,
    `Import-Certificate -FilePath .\\${cerFilename} -CertStoreLocation Cert:\\LocalMachine\\Root`,
    `Import-Certificate -FilePath .\\${cerFilename} -CertStoreLocation Cert:\\LocalMachine\\TrustedPublisher`,
  ].join('\n');

  const userPs = [
    `# Or run as a standard user without Administrator rights (CurrentUser)`,
    `Import-Certificate -FilePath .\\${cerFilename} -CertStoreLocation Cert:\\CurrentUser\\Root`,
    `Import-Certificate -FilePath .\\${cerFilename} -CertStoreLocation Cert:\\CurrentUser\\TrustedPublisher`,
  ].join('\n');

  const verifyPs = `Get-AuthenticodeSignature .\\${msiFilename} | Format-List Status, StatusMessage, SignerCertificate`;

  const psCard = el('article', { className: 'trust-card' }, [
    el('h3', { text: 'Option B: PowerShell (Import-Certificate)' }),
    el('p', { text: 'Import the public certificate into Root and TrustedPublisher stores, then verify the MSI signature.' }),
    makeCodeBlock(adminPs, 'Copy Admin PowerShell'),
    makeCodeBlock(userPs, 'Copy CurrentUser PowerShell'),
    el('h3', { text: 'Verify Signature Before Installing' }),
    makeCodeBlock(verifyPs, 'Copy Verify Command'),
    el('p', {
      text: 'Expected result: Status : Valid. To remove trust later, open certlm.msc or certmgr.msc and delete the Freefall certificate from Trusted Root Certification Authorities and Trusted Publishers.',
    }),
  ]);

  container.append(
    certCard,
    el('div', { className: 'trust-grid' }, [guiCard, psCard]),
  );
}
