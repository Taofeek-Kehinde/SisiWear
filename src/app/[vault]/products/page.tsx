// src/app/[vault]/products/page.tsx

"use client";

import { VaultGuard } from "@/components/admin/VaultGuard";
import React, { useState } from "react";
import {
  Upload,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Trash2,
  FileJson,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";

interface UploadedImage {
  url: string;
  name: string;
}

const EMPTY_TEMPLATE = `{
  "name": "",
  "category": "",
  "subcategory": "",
  "description": "",
  "images": [],
  "variants": [
    {
      "sku": "",
      "size": "",
      "color": "",
      "price": 0,
      "old_price": 0,
      "stock": 0,
      "low_stock_alert": 5
    }
  ]
}`;

export default function VaultProductsPage() {
  const [jsonText, setJsonText] = useState("");
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setError(null);
    setUploadingImage(true);

    const supabase = getSupabase();
    if (!supabase) {
      setError("Database is not configured.");
      setUploadingImage(false);
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setError("Please sign in as admin.");
      setUploadingImage(false);
      return;
    }

    const verified2FA =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem("luxe_admin_2fa") === "verified";

    if (!verified2FA) {
      setError("Complete two-factor verification first.");
      setUploadingImage(false);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    for (const file of Array.from(files)) {
      if (!allowedTypes.includes(file.type)) {
        setError(`Rejected ${file.name}: only JPG, PNG and WEBP are allowed.`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`Rejected ${file.name}: file exceeds 5MB.`);
        continue;
      }

      try {
        const signRes = await fetch("/api/cloudinary/sign", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
            "x-luxe-2fa-verified": "true",
          },
          body: JSON.stringify({
            contentType: file.type,
            fileSize: file.size,
          }),
        });

        const signJson = (await signRes.json().catch(() => null)) as
          | {
              cloudName?: string;
              apiKey?: string;
              timestamp?: number;
              folder?: string;
              signature?: string;
              uploadUrl?: string;
              error?: string;
            }
          | null;

        if (!signRes.ok || !signJson?.uploadUrl || !signJson.signature) {
          setError(signJson?.error ?? `Could not sign upload for ${file.name}`);
          continue;
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", signJson.apiKey as string);
        formData.append("timestamp", String(signJson.timestamp));
        formData.append("folder", signJson.folder as string);
        formData.append("signature", signJson.signature);

        const cloudRes = await fetch(signJson.uploadUrl, {
          method: "POST",
          body: formData,
        });

        const cloudJson = (await cloudRes.json().catch(() => null)) as
          | { secure_url?: string; error?: { message?: string } }
          | null;

        if (!cloudRes.ok || !cloudJson?.secure_url) {
          setError(
            cloudJson?.error?.message ?? `Cloudinary upload failed for ${file.name}`
          );
          continue;
        }

        setUploadedImages((prev) => [
          ...prev,
          { url: cloudJson.secure_url as string, name: file.name },
        ]);
      } catch {
        setError(`Upload failed for ${file.name}`);
      }
    }

    setUploadingImage(false);
    e.target.value = "";
  };

  const handleRemoveUploaded = (url: string) => {
    setUploadedImages((prev) => prev.filter((img) => img.url !== url));
  };

  const handleCopyImageUrls = () => {
    if (uploadedImages.length === 0) return;
    const urls = uploadedImages.map((i) => i.url);
    navigator.clipboard
      .writeText(JSON.stringify(urls, null, 2))
      .then(() => setMessage("Cloudinary image URLs copied to clipboard."))
      .catch(() => setError("Could not copy to clipboard."));
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);

    if (!jsonText.trim()) {
      setError("Paste product JSON or a JSON array of products first.");
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      setError("Invalid JSON. Please check the format.");
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setError("Database is not configured.");
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setError("Please sign in as admin.");
      return;
    }

    const verified2FA =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem("luxe_admin_2fa") === "verified";

    if (!verified2FA) {
      setError("Complete two-factor verification first.");
      return;
    }

    setSubmitting(true);

    try {
      const payloads = Array.isArray(parsed) ? parsed : [parsed];
      let successCount = 0;
      const errors: string[] = [];

      for (const item of payloads) {
        const itemObj = item as Record<string, unknown>;
        if (
          (!Array.isArray(itemObj.images) || itemObj.images.length === 0) &&
          uploadedImages.length > 0
        ) {
          itemObj.images = uploadedImages.map((i) => i.url);
        }

        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
            "x-luxe-2fa-verified": "true",
          },
          body: JSON.stringify(itemObj),
        });

        const body = (await res.json().catch(() => null)) as
          | { error?: string; name?: string }
          | null;

        if (!res.ok) {
          errors.push(
            `${(itemObj.name as string) || "Item"}: ${body?.error ?? res.statusText}`
          );
        } else {
          successCount++;
        }
      }

      if (successCount > 0) {
        setMessage(
          `Published ${successCount} product(s) live to the store.${
            errors.length > 0 ? ` ${errors.length} failed.` : ""
          }`
        );
        setJsonText("");
        setUploadedImages([]);
      }

      if (errors.length > 0) {
        setError(errors.join(" | "));
      }
    } catch {
      setError("Network error while publishing. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setMessage(null);
    setError(null);

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Only .csv files are allowed.");
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setError("Database is not configured.");
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setError("Please sign in as admin.");
      return;
    }

    const verified2FA =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem("luxe_admin_2fa") === "verified";

    if (!verified2FA) {
      setError("Complete two-factor verification first.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/products/bulk-csv", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "x-luxe-2fa-verified": "true",
        },
        body: formData,
      });

      const body = (await res.json().catch(() => null)) as
        | {
            inserted?: number;
            failed?: number;
            errors?: string[];
            error?: string;
          }
        | null;

      if (!res.ok) {
        setError(body?.error ?? "CSV import failed.");
      } else {
        const inserted = body?.inserted ?? 0;
        const failed = body?.failed ?? 0;
        setMessage(
          `CSV import complete: ${inserted} product(s) inserted${
            failed > 0 ? `, ${failed} failed` : ""
          }.`
        );
        if (body?.errors && body.errors.length > 0) {
          setError(body.errors.join(" | "));
        }
      }
    } catch {
      setError("Network error while uploading CSV.");
    } finally {
      setSubmitting(false);
      e.target.value = "";
    }
  };

  return (
    <VaultGuard>
      <div className="max-w-4xl space-y-6">
        <h1 className="font-script text-3xl text-luxe-pink">Upload Products</h1>

        {/* Step 1: Cloudinary images */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <h2 className="text-sm font-bold text-luxe-ink flex items-center gap-2">
            <ImagePlus className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <span>1. Upload Product Images to Cloudinary</span>
          </h2>
          <p className="text-[11px] text-luxe-muted mt-1">
            Only JPG, PNG, WEBP allowed. Max 5MB per image. Links are
            automatically inserted into the product JSON if its images array is
            empty.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 bg-luxe-pink-soft text-luxe-pink-dark border border-luxe-border rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer hover:border-luxe-pink">
              {uploadingImage ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{uploadingImage ? "Uploading..." : "Select Images"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploadingImage}
              />
            </label>

            {uploadedImages.length > 0 ? (
              <Button size="sm" variant="outline" onClick={handleCopyImageUrls}>
                Copy {uploadedImages.length} URLs as JSON
              </Button>
            ) : null}
          </div>

          {uploadedImages.length > 0 ? (
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {uploadedImages.map((img) => (
                <li
                  key={img.url}
                  className="flex items-center justify-between gap-2 bg-luxe-cream border border-luxe-border rounded-xl px-3 py-2"
                >
                  <span className="text-[11px] text-luxe-ink truncate">
                    {img.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveUploaded(img.url)}
                    className="text-luxe-red shrink-0"
                    aria-label={`Remove ${img.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        {/* Step 2: JSON */}
        <form
          onSubmit={handlePublish}
          className="bg-white border border-luxe-border rounded-2xl p-4 space-y-3"
        >
          <h2 className="text-sm font-bold text-luxe-ink flex items-center gap-2">
            <FileJson className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <span>2. Paste Product JSON (Single Object or Array)</span>
          </h2>

          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            rows={16}
            placeholder={EMPTY_TEMPLATE}
            className="w-full text-[11px] font-mono rounded-xl border border-luxe-border bg-luxe-cream p-3 outline-none focus:border-luxe-pink text-luxe-ink"
          />

          {error ? <p className="text-xs text-luxe-red">{error}</p> : null}

          {message ? (
            <p className="text-xs text-luxe-green flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{message}</span>
            </p>
          ) : null}

          <Button
            type="submit"
            loading={submitting}
            leftIcon={<Upload className="h-4 w-4" aria-hidden="true" />}
          >
            Publish Live
          </Button>
        </form>

        {/* Step 3: CSV bulk import */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <h2 className="text-sm font-bold text-luxe-ink flex items-center gap-2">
            <Upload className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <span>3. Bulk CSV Import (10,000+ Products)</span>
          </h2>
          <p className="text-[11px] text-luxe-muted mt-1">
            Upload a .csv file with headers:{" "}
            <span className="font-mono">
              name,category,subcategory,description,images,sku,size,color,density,price,old_price,stock,low_stock_alert,store_name
            </span>
            . Separate multiple Cloudinary image URLs in the{" "}
            <span className="font-mono">images</span> column with a pipe{" "}
            <span className="font-mono">|</span>.
          </p>

          <div className="mt-3">
            <label className="inline-flex items-center gap-2 bg-luxe-pink text-white rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer hover:bg-luxe-pink-dark">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? "Importing..." : "Select CSV File"}</span>
              <input
                type="file"
                accept=".csv"
                onChange={handleCsvUpload}
                className="hidden"
                disabled={submitting}
              />
            </label>
          </div>
        </section>
      </div>
    </VaultGuard>
  );
}