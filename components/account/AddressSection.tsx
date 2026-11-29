"use client";

import React, { useState } from "react";
import { Home, MapPin, Save } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { updateProfile } from "@/api/auth";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { extractApiError } from "@/utils/error-handler";

/**
 * Account › Addresses tab section matching Account.dc.html and DESIGN-HANDOFF §4.
 * Wires "Your address" to the existing `PATCH /auth/update-user-profile` endpoint.
 */
export function AddressSection() {
  const { user, updateUser } = useAuthStore();
  const { addToast } = useToast();

  const [street, setStreet] = useState(user?.address?.street || "");
  const [city, setCity] = useState(user?.address?.city || "");
  const [zip, setZip] = useState(
    user?.address?.zip || user?.address?.postalCode || "",
  );
  const [stateRegion, setStateRegion] = useState(user?.address?.state || "");
  const [country, setCountry] = useState(user?.address?.country || "PL");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasAddress = Boolean(user?.address?.street || user?.address?.city);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!street.trim() || !city.trim() || !zip.trim() || !country.trim()) {
      setError("Street, city, postcode, and country are required.");
      return;
    }

    setSaving(true);
    try {
      const response = await updateProfile({
        address: {
          street: street.trim(),
          city: city.trim(),
          zip: zip.trim(),
          state: stateRegion.trim() || undefined,
          country: country.trim().toUpperCase(),
        },
      });
      const updatedUser = response.data?.data?.user || response.data?.user;
      if (updatedUser) {
        updateUser(updatedUser);
      } else if (user) {
        updateUser({
          ...user,
          address: {
            street: street.trim(),
            city: city.trim(),
            zip: zip.trim(),
            state: stateRegion.trim() || undefined,
            country: country.trim().toUpperCase(),
          },
        });
      }
      addToast({
        message: "Address saved",
        type: "success",
      });
    } catch (err) {
      const msg = extractApiError(err).message || "Could not save address.";
      setError(msg);
      addToast({ message: msg, type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {!hasAddress && (
        <div
          role="status"
          className="flex items-start gap-3 p-4 rounded-[18px] bg-warning-bg text-warning-fg text-sm font-medium leading-5"
        >
          <MapPin
            className="w-[22px] h-[22px] shrink-0 mt-0.5"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>
            <strong>
              Your address is required before you create a shipment.
            </strong>{" "}
            It becomes your default pick-up address and is used to check what
            each carrier can offer you.
          </span>
        </div>
      )}

      <section
        aria-labelledby="your-address-h"
        className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="your-address-h"
            className="font-sans text-lg font-bold text-gray-900 flex items-center gap-2.5"
          >
            <Home
              className="w-[22px] h-[22px] text-brand-blue"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span>Your address</span>
          </h2>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-brand-blue text-white">
            Required
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Street address"
              placeholder="Street and building number"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              wrapperClassName="sm:col-span-2"
              required
            />
            <Input
              label="City"
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
            <Input
              label="Postcode"
              placeholder="Postcode"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              required
            />
            <Input
              label="State / region"
              placeholder="State or region (optional)"
              value={stateRegion}
              onChange={(e) => setStateRegion(e.target.value)}
            />
            <Input
              label="Country code"
              placeholder="e.g. PL, DE, GB"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              maxLength={2}
              required
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-danger">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              isLoading={saving}
              iconLeft={<Save strokeWidth={2} />}
            >
              Save address
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
