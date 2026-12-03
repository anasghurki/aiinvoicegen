"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import TemplatesGallery from "@/components/TemplatesGallery";
import { apiFetch } from "@/lib/api";

export default function AppTemplatesPage() {
  const { getToken, isSignedIn } = useAuth();
  const [profile, setProfile] = useState(null);
  const [selected, setSelected] = useState("modern");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isSignedIn) return;
    (async () => {
      try {
        const token = await getToken();
        const res = await apiFetch("/api/businessProfile/me", { token });
        if (res?.data) {
          setProfile(res.data);
          setSelected(res.data.defaultTemplate || "modern");
        }
      } catch {
        /* ignore */
      }
    })();
  }, [getToken, isSignedIn]);

  const handleSetDefault = async (templateId) => {
    setSelected(templateId);
    try {
      const token = await getToken();
      if (profile?._id) {
        const fd = new FormData();
        fd.append("defaultTemplate", templateId);
        await apiFetch(`/api/businessProfile/${profile._id}`, {
          method: "PUT",
          token,
          body: fd,
          isFormData: true,
        });
      } else {
        const fd = new FormData();
        fd.append("businessName", "My Business");
        fd.append("defaultTemplate", templateId);
        const created = await apiFetch("/api/businessProfile", {
          method: "POST",
          token,
          body: fd,
          isFormData: true,
        });
        if (created?.data) setProfile(created.data);
      }
      setMessage(`Default template updated to "${templateId}".`);
      setTimeout(() => setMessage(""), 3500);
    } catch (err) {
      setMessage(err?.message || "Could not save default template.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Invoice Templates
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Preview all 7 templates and choose your default layout for new invoices.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          {message}
        </div>
      )}

      <TemplatesGallery
        selectedTemplate={selected}
        onSelectTemplate={handleSetDefault}
        useInApp
      />
    </div>
  );
}
