// client/src/app/(private)/dashboard/owner/add-equipment/page.tsx
"use client";

import Image from "next/image";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { uploadImageToImgbb } from "@/lib/auth-helpers";
import type { RentalType } from "@/types/equipment";

const CATEGORIES = [
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
] as const;

const DEFAULT_TERMS =
  "Renter is responsible for safe operation, routine care, and timely return.";

export default function AddEquipmentPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [location, setLocation] = useState("");
  const [rentalPrice, setRentalPrice] = useState("");
  const [rentalType, setRentalType] = useState<RentalType>("Daily");
  const [availableQuantity, setAvailableQuantity] = useState("1");
  const [condition, setCondition] = useState("Like New");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [image, setImage] = useState("");
  const [terms, setTerms] = useState(DEFAULT_TERMS);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function resetForm() {
    setName("");
    setDescription("");
    setCategory(CATEGORIES[0]);
    setLocation("");
    setRentalPrice("");
    setRentalType("Daily");
    setAvailableQuantity("1");
    setCondition("Like New");
    setBrand("");
    setModel("");
    setImage("");
    setTerms(DEFAULT_TERMS);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const uploadedUrl = await uploadImageToImgbb(file);
      setImage(uploadedUrl);
      toast.success("Equipment image uploaded to imgbb.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!image.trim()) {
      toast.error("Please upload an image or provide a direct image URL.");
      return;
    }

    const numericPrice = Number(rentalPrice);
    const numericQty = Number(availableQuantity);
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      toast.error("Please enter a valid rental price greater than 0.");
      return;
    }
    if (Number.isNaN(numericQty) || numericQty < 1) {
      toast.error("Available quantity must be at least 1.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/equipment", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          category: category.trim(),
          location: location.trim(),
          rentalPrice: numericPrice,
          rentalType,
          availableQuantity: Math.floor(numericQty),
          condition: condition.trim(),
          brand: brand.trim(),
          model: model.trim(),
          image: image.trim(),
          terms: terms.trim(),
        }),
      });

      resetForm();
      toast.success("Equipment submitted! Status is pending admin approval.");
      router.push("/dashboard/owner/my-equipment");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create equipment listing."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Add Equipment
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          New listings start with{" "}
          <span className="font-semibold text-amber-600 dark:text-amber-400">
            pending
          </span>{" "}
          status until approved by an Admin.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="eq-name"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Equipment Name
            </label>
            <input
              id="eq-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Caterpillar 301.7 Mini Excavator"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="eq-category"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Category
            </label>
            <select
              id="eq-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="eq-location"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Location
            </label>
            <input
              id="eq-location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Dhaka, Rajbari, Chattogram"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="eq-price"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Rental Price ($)
              </label>
              <input
                id="eq-price"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={rentalPrice}
                onChange={(e) => setRentalPrice(e.target.value)}
                placeholder="120"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="eq-rental-type"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Rental Type
              </label>
              <select
                id="eq-rental-type"
                value={rentalType}
                onChange={(e) => setRentalType(e.target.value as RentalType)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="eq-qty"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Available Quantity
            </label>
            <input
              id="eq-qty"
              type="number"
              min="1"
              required
              value={availableQuantity}
              onChange={(e) => setAvailableQuantity(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="eq-condition"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Condition
            </label>
            <input
              id="eq-condition"
              type="text"
              required
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="New / Like New / Good"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="eq-brand"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Brand
            </label>
            <input
              id="eq-brand"
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. Sony, CAT, John Deere"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="eq-model"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Model
            </label>
            <input
              id="eq-model"
              type="text"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. FX6 / 301.7 CR"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="eq-image"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Equipment Photo URL or imgbb Upload
          </label>
          <input
            id="eq-image"
            type="url"
            required
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://i.ibb.co/..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <div className="mt-2 flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              disabled={uploadingPhoto}
              onChange={handleFileUpload}
              className="text-xs text-slate-600 file:mr-2 file:rounded-md file:border-0 file:bg-slate-100 file:px-2.5 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-200 dark:text-slate-400"
            />
            {uploadingPhoto && (
              <span className="text-xs text-slate-500">Uploading to imgbb...</span>
            )}
          </div>
          {image && (
            <Image
              src={image}
              alt="Equipment preview"
              width={224}
              height={144}
              unoptimized
              className="mt-3 h-36 w-56 rounded-xl border border-slate-200 object-cover dark:border-slate-800"
            />
          )}
        </div>

        <div>
          <label
            htmlFor="eq-description"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Description
          </label>
          <textarea
            id="eq-description"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe capabilities, specs, included accessories, and ideal use cases..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="eq-terms"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Rental Terms and Conditions
          </label>
          <textarea
            id="eq-terms"
            rows={2}
            required
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting || uploadingPhoto}
            className="rounded-lg bg-amber-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-60 transition cursor-pointer"
          >
            {submitting ? "Submitting Listing..." : "Submit Equipment"}
          </button>
        </div>
      </form>
    </div>
  );
}