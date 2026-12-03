"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Save, Upload, Trash2, Check, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import CurrencySelector from "@/components/CurrencySelector";
import {
  apiFetch,
  INVOICE_TEMPLATES,
  PAYMENT_TERMS,
  resolveImageUrl,
} from "@/lib/api";

const DEFAULT_META = {
  businessName: "",
  email: "",
  address: "",
  phone: "",
  website: "",
  taxId: "",
  logoUrl: null,
  stampUrl: null,
  signatureUrl: null,
  signatureOwnerName: "",
  signatureOwnerTitle: "",
  defaultTaxPercent: 0,
  defaultCurrency: "USD",
  defaultPaymentTerms: "Net 30",
  defaultTemplate: "modern",
  profileId: null,
};

export default function BusinessProfile() {
  const { getToken, isSignedIn, isLoaded } = useAuth();
  const [meta, setMeta] = useState(DEFAULT_META);
  const [files, setFiles] = useState({ logo: null, stamp: null, signature: null });
  const [previews, setPreviews] = useState({ logo: null, stamp: null, signature: null });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadProfile = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;
    try {
      const token = await getToken();
      if (!token) return;
      const res = await apiFetch("/api/businessProfile/me", { token });
      const data = res?.data;
      if (!data) return;

      setMeta({
        businessName: data.businessName || "",
        email: data.email || "",
        address: data.address || "",
        phone: data.phone || "",
        website: data.website || "",
        taxId: data.taxId || "",
        logoUrl: data.logoUrl || null,
        stampUrl: data.stampUrl || null,
        signatureUrl: data.signatureUrl || null,
        signatureOwnerName: data.signatureOwnerName || "",
        signatureOwnerTitle: data.signatureOwnerTitle || "",
        defaultTaxPercent: data.defaultTaxPercent ?? 0,
        defaultCurrency: data.defaultCurrency || "USD",
        defaultPaymentTerms: data.defaultPaymentTerms || "Net 30",
        defaultTemplate: data.defaultTemplate || "modern",
        profileId: data._id || null,
      });
      setPreviews({
        logo: resolveImageUrl(data.logoUrl),
        stamp: resolveImageUrl(data.stampUrl),
        signature: resolveImageUrl(data.signatureUrl),
      });
    } catch (err) {
      console.error("loadProfile error:", err);
    }
  }, [getToken, isLoaded, isSignedIn]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadProfile();
    }, 0);
    return () => clearTimeout(t);
  }, [loadProfile]);

  const updateMeta = (field, value) => setMeta((prev) => ({ ...prev, [field]: value }));

  const handleFilePick = (kind, file) => {
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    setFiles((prev) => ({ ...prev, [kind]: file }));
    setPreviews((prev) => ({ ...prev, [kind]: objUrl }));
  };

  const handleRemoveImage = (kind) => {
    if (previews[kind]?.startsWith("blob:")) URL.revokeObjectURL(previews[kind]);
    setFiles((prev) => ({ ...prev, [kind]: null }));
    setPreviews((prev) => ({ ...prev, [kind]: null }));
    const field = kind === "logo" ? "logoUrl" : kind === "stamp" ? "stampUrl" : "signatureUrl";
    updateMeta(field, null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", message: "" });

    try {
      const token = await getToken();
      if (!token) throw new Error("Please sign in first.");

      const fd = new FormData();
      Object.entries(meta).forEach(([key, value]) => {
        if (key === "profileId") return;
        if (key === "logoUrl" || key === "stampUrl" || key === "signatureUrl") {
          fd.append(key, value === null || value === undefined ? "" : value);
        } else if (value !== null && value !== undefined) {
          fd.append(key, String(value));
        }
      });

      if (files.logo) fd.append("logo", files.logo);
      if (files.stamp) fd.append("stamp", files.stamp);
      if (files.signature) fd.append("signature", files.signature);

      const url = meta.profileId
        ? `/api/businessProfile/${meta.profileId}`
        : "/api/businessProfile";
      const method = meta.profileId ? "PUT" : "POST";

      const res = await apiFetch(url, { method, token, body: fd, isFormData: true });
      const saved = res?.data;
      if (saved) {
        setMeta((prev) => ({
          ...prev,
          profileId: saved._id || prev.profileId,
          logoUrl: saved.logoUrl ?? null,
          stampUrl: saved.stampUrl ?? null,
          signatureUrl: saved.signatureUrl ?? null,
        }));
        setPreviews({
          logo: resolveImageUrl(saved.logoUrl),
          stamp: resolveImageUrl(saved.stampUrl),
          signature: resolveImageUrl(saved.signatureUrl),
        });
        setFiles({ logo: null, stamp: null, signature: null });
      }
      setFeedback({ type: "success", message: "Business settings saved successfully." });
    } catch (err) {
      setFeedback({ type: "error", message: err?.message || "Failed to save business settings." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Business Settings
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            These defaults auto-fill whenever you create a new invoice.
          </p>
        </div>
        <button type="submit" disabled={saving} className="pti-btn-primary">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {feedback.message && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
              : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4" />
          ) : (
            <Check className="h-4 w-4" />
          )}
          {feedback.message}
        </div>
      )}

      {/* Company Information */}
      <div className="pti-card p-6">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
          Company Information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="pti-label">Business Name *</label>
            <input
              required
              value={meta.businessName}
              onChange={(e) => updateMeta("businessName", e.target.value)}
              placeholder="Acme Studio LLC"
              className="pti-input"
            />
          </div>
          <div>
            <label className="pti-label">Business Email</label>
            <input
              type="email"
              value={meta.email}
              onChange={(e) => updateMeta("email", e.target.value)}
              placeholder="billing@acmestudio.com"
              className="pti-input"
            />
          </div>
          <div>
            <label className="pti-label">Phone</label>
            <input
              value={meta.phone}
              onChange={(e) => updateMeta("phone", e.target.value)}
              placeholder="+1 (555) 123-4567"
              className="pti-input"
            />
          </div>
          <div>
            <label className="pti-label">Website</label>
            <input
              value={meta.website}
              onChange={(e) => updateMeta("website", e.target.value)}
              placeholder="https://acmestudio.com"
              className="pti-input"
            />
          </div>
          <div>
            <label className="pti-label">Tax ID (EIN / VAT)</label>
            <input
              value={meta.taxId}
              onChange={(e) => updateMeta("taxId", e.target.value)}
              placeholder="12-3456789"
              className="pti-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="pti-label">Business Address</label>
            <textarea
              rows={2}
              value={meta.address}
              onChange={(e) => updateMeta("address", e.target.value)}
              placeholder="123 Main St, Suite 400, San Francisco, CA"
              className="pti-input"
            />
          </div>
        </div>
      </div>

      {/* Invoice Defaults */}
      <div className="pti-card p-6">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
          Invoice Defaults
        </h2>
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="pti-label">Default Currency</label>
            <CurrencySelector
              value={meta.defaultCurrency}
              onChange={(code) => updateMeta("defaultCurrency", code)}
            />
          </div>
          <div>
            <label className="pti-label">Default Tax (%)</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={meta.defaultTaxPercent}
              onChange={(e) => updateMeta("defaultTaxPercent", e.target.value)}
              className="pti-input"
            />
          </div>
          <div>
            <label className="pti-label">Payment Terms</label>
            <select
              value={meta.defaultPaymentTerms}
              onChange={(e) => updateMeta("defaultPaymentTerms", e.target.value)}
              className="pti-input"
            >
              {PAYMENT_TERMS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="pti-label">Default Template</label>
            <select
              value={meta.defaultTemplate}
              onChange={(e) => updateMeta("defaultTemplate", e.target.value)}
              className="pti-input"
            >
              {INVOICE_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Branding Assets */}
      <div className="pti-card p-6">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
          Branding Assets (Logo, Stamp & Signature)
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { kind: "logo", label: "Company Logo" },
            { kind: "stamp", label: "Digital Stamp" },
            { kind: "signature", label: "Signature Image" },
          ].map(({ kind, label }) => (
            <div
              key={kind}
              className="flex flex-col items-center justify-between rounded-xl border border-dashed border-slate-200 p-4 dark:border-slate-700"
            >
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {label}
              </span>
              <div className="my-3 flex h-20 w-full items-center justify-center">
                {previews[kind] ? (
                  <img
                    src={previews[kind]}
                    alt={label}
                    className="max-h-20 max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-slate-400">No image uploaded</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label className="pti-btn-secondary cursor-pointer px-2.5 py-1 text-xs">
                  <Upload className="h-3.5 w-3.5" /> Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFilePick(kind, e.target.files?.[0])}
                  />
                </label>
                {previews[kind] && (
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(kind)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    title={`Remove ${label}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="pti-label">Signature Owner Name</label>
            <input
              value={meta.signatureOwnerName}
              onChange={(e) => updateMeta("signatureOwnerName", e.target.value)}
              placeholder="Jane Doe"
              className="pti-input"
            />
          </div>
          <div>
            <label className="pti-label">Signature Title</label>
            <input
              value={meta.signatureOwnerTitle}
              onChange={(e) => updateMeta("signatureOwnerTitle", e.target.value)}
              placeholder="Managing Director"
              className="pti-input"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
