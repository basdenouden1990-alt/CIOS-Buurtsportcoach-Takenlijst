import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  QrCode,
  RotateCcw,
  X,
} from 'lucide-react';
import { CiosLogo } from './CiosLogo';

interface QrShareModalProps {
  open: boolean;
  onClose: () => void;
}

type ShareTarget = 'google-tasks' | 'takenlijst';

const SAVED_URL_KEY = 'bsc_qr_published_url_v1';

function getDefaultBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  const { origin, hostname, protocol, port } = window.location;
  if (hostname.startsWith('ais-dev-')) {
    try {
      const saved = localStorage.getItem(SAVED_URL_KEY);
      if (saved && saved.trim()) {
        return saved.trim();
      }
    } catch {
      // Ignore storage failure
    }
    const sharedHost = hostname.replace(/^ais-dev-/, 'ais-pre-');
    return `${protocol}//${sharedHost}${port ? `:${port}` : ''}`;
  }
  return origin;
}

function getGuessedSharedOrigin(): string {
  if (typeof window === 'undefined') return '';
  const { origin, hostname, protocol, port } = window.location;
  if (hostname.startsWith('ais-dev-')) {
    const sharedHost = hostname.replace(/^ais-dev-/, 'ais-pre-');
    return `${protocol}//${sharedHost}${port ? `:${port}` : ''}`;
  }
  return origin;
}

function buildTargetUrl(rawUrl: string, target: ShareTarget): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  const withProto = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withProto);
    if (target === 'google-tasks') {
      parsed.searchParams.set('tab', 'google-tasks');
    } else {
      parsed.searchParams.delete('tab');
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export const QrShareModal: React.FC<QrShareModalProps> = ({ open, onClose }) => {
  const [baseUrl, setBaseUrl] = useState<string>(() => getDefaultBaseUrl());
  const [target, setTarget] = useState<ShareTarget>('google-tasks');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isLargeView, setIsLargeView] = useState(false);
  const [copied, setCopied] = useState(false);

  const isDevEnvironment =
    typeof window !== 'undefined' &&
    window.location.hostname.startsWith('ais-dev-');

  const fullUrl = useMemo(
    () => buildTargetUrl(baseUrl, target),
    [baseUrl, target]
  );

  const isPointingToDevHost = useMemo(() => {
    try {
      if (!fullUrl) return false;
      return new URL(fullUrl).hostname.startsWith('ais-dev-');
    } catch {
      return false;
    }
  }, [fullUrl]);

  const isUsingAutoPreviewHost = useMemo(() => {
    try {
      if (!fullUrl || !isDevEnvironment) return false;
      return new URL(fullUrl).hostname.startsWith('ais-pre-');
    } catch {
      return false;
    }
  }, [fullUrl, isDevEnvironment]);

  const handleUrlChange = (val: string) => {
    setBaseUrl(val);
    if (isDevEnvironment) {
      try {
        if (val.trim()) {
          localStorage.setItem(SAVED_URL_KEY, val.trim());
        } else {
          localStorage.removeItem(SAVED_URL_KEY);
        }
      } catch {
        // Ignore storage error
      }
    }
  };

  const handleResetUrl = () => {
    const resetVal = getGuessedSharedOrigin();
    setBaseUrl(resetVal);
    try {
      localStorage.removeItem(SAVED_URL_KEY);
    } catch {
      // Ignore storage error
    }
  };

  useEffect(() => {
    if (!open || !fullUrl) {
      setQrDataUrl('');
      return;
    }
    let active = true;
    QRCode.toDataURL(fullUrl, {
      width: 680,
      margin: 4,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [open, fullUrl]);

  if (!open) return null;

  const handleCopy = async () => {
    if (!fullUrl) return;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadPng = async () => {
    if (!fullUrl) return;
    try {
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, fullUrl, {
        width: 640,
        margin: 4,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });

      const card = document.createElement('canvas');
      card.width = 800;
      card.height = 980;
      const ctx = card.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, card.width, card.height);

      ctx.fillStyle = '#125E84';
      ctx.fillRect(0, 0, card.width, 150);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CIOS Zuidwest-NL · Buurtsportcoach', card.width / 2, 66);

      ctx.fillStyle = '#E0F2FE';
      ctx.font = '22px sans-serif';
      ctx.fillText(
        target === 'google-tasks'
          ? 'Scan om de takenlijst uit te rollen in Google Tasks'
          : 'Scan om je persoonlijke datapunten-takenlijst te openen',
        card.width / 2,
        112
      );

      ctx.drawImage(qrCanvas, 80, 190, 640, 640);

      ctx.fillStyle = '#0B243D';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(
        'Open met je camera en log in met je eigen Google-account',
        card.width / 2,
        880
      );

      ctx.fillStyle = '#64748B';
      ctx.font = '15px monospace';
      const displayUrl =
        fullUrl.length > 68 ? `${fullUrl.slice(0, 65)}...` : fullUrl;
      ctx.fillText(displayUrl, card.width / 2, 922);

      const pngUrl = card.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download =
        target === 'google-tasks'
          ? 'qr-code-takenlijst-google-tasks.png'
          : 'qr-code-takenlijst-buurtsportcoach.png';
      a.click();
    } catch {
      if (!qrDataUrl) return;
      const a = document.createElement('a');
      a.href = qrDataUrl;
      a.download = 'qr-code-buurtsportcoach.png';
      a.click();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl transition-all ${
          isLargeView ? 'max-w-3xl' : 'max-w-lg'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-[#125E84] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="rounded bg-white px-2 py-1">
              <CiosLogo className="h-5 w-auto" />
            </div>
            <div>
              <h2 id="qr-modal-title" className="text-base font-semibold">
                QR-code voor studenten
              </h2>
              <p className="text-xs text-sky-100">
                Scan om de takenlijst direct in Google Tasks uit te rollen
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsLargeView((v) => !v)}
              title={
                isLargeView
                  ? 'Normale grootte'
                  : 'Vergroten voor digibord of beamer'
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20"
            >
              {isLargeView ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  Kleiner
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  Digibord
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Sluiten"
              className="rounded-lg p-1.5 text-sky-100 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 overflow-y-auto px-6 py-5">
          {/* Warning when running inside private dev editor */}
          {(isPointingToDevHost || isUsingAutoPreviewHost) && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div className="space-y-1 leading-relaxed">
                  {isPointingToDevHost ? (
                    <>
                      <p className="font-semibold">
                        Let op: deze link werkt alleen voor jouw eigen docent-account
                      </p>
                      <p>
                        Studenten kunnen een <code className="font-mono">ais-dev-</code>{' '}
                        link niet openen. Klik in AI Studio op{' '}
                        <strong>Publish</strong> of <strong>Share app</strong> en
                        plak de echte publieke URL hieronder (of open de QR-code
                        vanuit die gepubliceerde link).
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold">
                        Controleer eerst of de app al gedeeld of gepubliceerd is
                      </p>
                      <p>
                        De automatische <code className="font-mono">ais-pre-</code>{' '}
                        link geeft een <strong>404-fout</strong> totdat je in AI
                        Studio op <strong>Share</strong> klikt. Heb je op{' '}
                        <strong>Publish</strong> geklikt (Cloud Run URL)? Plak
                        dan jouw definitieve{' '}
                        <code className="font-mono">.run.app</code>-link
                        hieronder.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Destination Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setTarget('google-tasks')}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  target === 'google-tasks'
                    ? 'bg-white text-[#0B243D] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Direct naar Google Tasks uitrollen
              </button>
              <button
                type="button"
                onClick={() => setTarget('takenlijst')}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  target === 'takenlijst'
                    ? 'bg-white text-[#0B243D] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Openen op takenlijst
              </button>
            </div>
          </div>

          {/* QR Display */}
          <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50/70 px-6 py-5 text-center">
            {qrDataUrl ? (
              <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-xs">
                <img
                  src={qrDataUrl}
                  alt="QR-code om de Buurtsportcoach takenlijst te openen en uit te rollen in Google Tasks"
                  className={isLargeView ? 'h-80 w-80' : 'h-60 w-60'}
                />
              </div>
            ) : (
              <div className="flex h-60 w-60 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-4 text-center text-xs text-slate-500">
                <div>
                  <QrCode className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                  Vul hieronder een geldige web-URL in (https://...)
                </div>
              </div>
            )}

            <p className="mt-4 text-sm font-semibold text-[#0B243D]">
              {target === 'google-tasks'
                ? 'Scan om direct uit te rollen naar Google Tasks'
                : 'Scan om je persoonlijke takenlijst te openen'}
            </p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600">
              {target === 'google-tasks'
                ? 'Studenten openen direct het Google Tasks-scherm, loggen in met hun eigen Google-account en rollen alle 14 datapunten in één klik uit.'
                : 'Studenten openen direct het overzicht met alle 14 datapunten, toetsinstructies, rubrics en alarmen.'}
            </p>
          </div>

          {/* URL Field */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="qr-share-url"
                className="block text-xs font-semibold text-slate-700"
              >
                Publieke app-link achter de QR-code
              </label>
              {isDevEnvironment && (
                <button
                  type="button"
                  onClick={handleResetUrl}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#125E84] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Herstel standaard
                </button>
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <input
                id="qr-share-url"
                type="url"
                value={baseUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://jouw-gepubliceerde-app.run.app"
                className="min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800 focus:border-[#125E84] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                disabled={!fullUrl}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Gekopieerd
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Kopieer link
                  </>
                )}
              </button>
              {fullUrl && (
                <a
                  href={fullUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#125E84]/30 bg-sky-50 px-3 py-2 text-xs font-medium text-[#125E84] hover:bg-sky-100"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Test link
                </a>
              )}
            </div>
            {fullUrl && (
              <p className="mt-1.5 truncate font-mono text-[11px] text-slate-500">
                QR opent: {fullUrl}
              </p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Sluiten
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!qrDataUrl}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#125E84] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B243D] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Download QR-poster (PNG)
          </button>
        </div>
      </div>
    </div>
  );
};
