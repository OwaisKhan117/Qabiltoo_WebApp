import React, { useState } from "react";
import { CheckCircle2, FileText, ShieldCheck, Upload } from "lucide-react";
import { ACCEPTED_ID_DOC_TYPES, DOC_TYPES_WITH_BACK_SIDE } from "../data/qabiltooData";
import type { ValidatedIdDocument } from "../types/qabiltoo";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

function detectMimeByMagicBytes(bytes: Uint8Array): "image/jpeg" | "image/png" | "application/pdf" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d // -
  ) {
    return "application/pdf";
  }
  return null;
}

async function readAndValidateIdFile(file: File): Promise<ValidatedIdDocument> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("File must be 5 MB or smaller.");
  }
  const headerBuf = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const detectedMime = detectMimeByMagicBytes(headerBuf);
  if (!detectedMime) {
    throw new Error("Invalid file format. Please upload a valid JPEG, PNG, or PDF government ID.");
  }

  if (detectedMime === "application/pdf") {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Could not read PDF file."));
      reader.readAsDataURL(file);
    });
    if (base64.length > 620_000) {
      throw new Error("PDF is too large for encrypted vault storage. Please upload a compressed PDF or clear photo.");
    }
    return {
      fileName: file.name,
      mimeType: detectedMime,
      originalSizeBytes: file.size,
      encodedDataUri: base64,
    };
  }

  const bitmap = await createImageBitmap(file);
  const maxDim = 1024;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process image.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let q = 0.82;
  let encoded = canvas.toDataURL("image/jpeg", q);
  while (encoded.length > 620_000 && q >= 0.4) {
    q -= 0.12;
    encoded = canvas.toDataURL("image/jpeg", q);
  }
  return {
    fileName: file.name,
    mimeType: "image/jpeg",
    originalSizeBytes: file.size,
    encodedDataUri: encoded,
  };
}

export function IdDocumentUploadSection({
  docType,
  onDocTypeChange,
  lastFourDigits,
  onLastFourChange,
  frontDoc,
  onFrontDocSelected,
  backDoc,
  onBackDocSelected,
  guardianDoc,
  onGuardianDocSelected,
  dpdpConsent,
  onDpdpConsentChange,
}: {
  docType: string;
  onDocTypeChange: (t: string) => void;
  lastFourDigits: string;
  onLastFourChange: (d: string) => void;
  frontDoc: ValidatedIdDocument | null;
  onFrontDocSelected: (d: ValidatedIdDocument) => void;
  backDoc: ValidatedIdDocument | null;
  onBackDocSelected: (d: ValidatedIdDocument) => void;
  guardianDoc: ValidatedIdDocument | null;
  onGuardianDocSelected: (d: ValidatedIdDocument) => void;
  dpdpConsent: boolean;
  onDpdpConsentChange: (c: boolean) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [digitWarning, setDigitWarning] = useState<string | null>(null);
  const requiresBack = DOC_TYPES_WITH_BACK_SIDE.has(docType);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    cb: (doc: ValidatedIdDocument) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const validated = await readAndValidateIdFile(file);
      cb(validated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to validate document.");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-4 sm:p-5 space-y-4">
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 text-[var(--q-primary)] shrink-0 mt-0.5" />
        <div>
          <h4 className="font-serif-display text-base font-bold text-[var(--q-on-surface)]">
            Private Government ID Vault (DPDP Act 2023)
          </h4>
          <p className="text-xs text-[var(--q-on-surface-variant)] mt-0.5">
            Stored strictly in our admin-only verification vault. Never shown to other members.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[var(--q-error-container)] text-[var(--q-on-error-container)] px-3 py-2 text-xs font-medium">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1.5">
          Accepted Document Type *
        </label>
        <div className="flex flex-wrap gap-2">
          {ACCEPTED_ID_DOC_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onDocTypeChange(type)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition min-h-[40px] ${
                docType === type
                  ? "bg-[var(--q-primary)] text-[var(--q-on-primary)] border-[var(--q-primary)]"
                  : "bg-[var(--q-surface)] text-[var(--q-on-surface)] border-[var(--q-outline)]"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--q-on-surface-variant)] mb-1">
          Last 4 Digits Only (Optional — Never enter full ID number)
        </label>
        <input
          type="text"
          inputMode="numeric"
          value={lastFourDigits}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "");
            if (digits.length > 4) {
              setDigitWarning(
                "For your privacy (DPDP Act 2023), enter only the last 4 digits — never your full ID number.",
              );
            } else {
              setDigitWarning(null);
            }
            onLastFourChange(digits.slice(-4));
          }}
          placeholder="e.g. 4821"
          className="w-full sm:w-48 rounded-xl border border-[var(--q-outline)] bg-[var(--q-surface)] px-3 py-2.5 text-sm tabular-nums text-[var(--q-on-surface)] min-h-[44px]"
        />
        {digitWarning && <p className="text-xs text-[var(--q-error)] mt-1">{digitWarning}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="rounded-xl border border-dashed border-[var(--q-outline)] p-3.5 flex items-center justify-between gap-2 cursor-pointer hover:border-[var(--q-primary)]">
          <div className="flex items-center gap-2.5 min-w-0">
            {frontDoc ? (
              <CheckCircle2 className="w-5 h-5 text-[var(--q-tier-green-fg)] shrink-0" />
            ) : (
              <Upload className="w-5 h-5 text-[var(--q-primary)] shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--q-on-surface)] truncate">
                {frontDoc ? frontDoc.fileName : `Upload ${docType} Front *`}
              </p>
              <p className="text-[11px] text-[var(--q-on-surface-variant)]">JPEG, PNG or PDF · Max 5MB</p>
            </div>
          </div>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
            onChange={(e) => handleUpload(e, onFrontDocSelected)}
            className="hidden"
          />
        </label>

        {requiresBack && (
          <label className="rounded-xl border border-dashed border-[var(--q-outline)] p-3.5 flex items-center justify-between gap-2 cursor-pointer hover:border-[var(--q-primary)]">
            <div className="flex items-center gap-2.5 min-w-0">
              {backDoc ? (
                <CheckCircle2 className="w-5 h-5 text-[var(--q-tier-green-fg)] shrink-0" />
              ) : (
                <Upload className="w-5 h-5 text-[var(--q-primary)] shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--q-on-surface)] truncate">
                  {backDoc ? backDoc.fileName : `Upload ${docType} Back (Recommended)`}
                </p>
                <p className="text-[11px] text-[var(--q-on-surface-variant)]">JPEG, PNG or PDF · Max 5MB</p>
              </div>
            </div>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
              onChange={(e) => handleUpload(e, onBackDocSelected)}
              className="hidden"
            />
          </label>
        )}

        <label className="rounded-xl border border-dashed border-[var(--q-outline)] p-3.5 flex items-center justify-between gap-2 cursor-pointer hover:border-[var(--q-primary)] sm:col-span-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {guardianDoc ? (
              <CheckCircle2 className="w-5 h-5 text-[var(--q-tier-green-fg)] shrink-0" />
            ) : (
              <FileText className="w-5 h-5 text-[var(--q-secondary)] shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--q-on-surface)] truncate">
                {guardianDoc ? guardianDoc.fileName : "Guardian / Wali ID (Optional — for Gold Elite Tier)"}
              </p>
              <p className="text-[11px] text-[var(--q-on-surface-variant)]">Helps earn Gold Elite Verified faster</p>
            </div>
          </div>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
            onChange={(e) => handleUpload(e, onGuardianDocSelected)}
            className="hidden"
          />
        </label>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[var(--q-on-surface)] cursor-pointer">
        <input
          type="checkbox"
          checked={dpdpConsent}
          onChange={(e) => onDpdpConsentChange(e.target.checked)}
          className="mt-0.5 accent-[#0B5345]"
        />
        <span>
          I consent to Qabiltoo reviewing my ID document strictly for manual identity verification under the Digital Personal Data Protection (DPDP) Act 2023.
        </span>
      </label>
    </div>
  );
}
