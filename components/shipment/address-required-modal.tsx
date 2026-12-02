"use client";

import React from "react";
import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

/**
 * Props for the AddressRequiredModal gate (DESIGN-HANDOFF §4).
 */
export interface AddressRequiredModalProps {
  isOpen: boolean;
  onDismiss: () => void;
  nextPath?: string;
}

/**
 * Blocks new shipment booking until the customer has saved their address
 * (Modals.dc.html & DESIGN-HANDOFF §4).
 */
export function AddressRequiredModal({
  isOpen,
  onDismiss,
  nextPath = "/app/shipments/new",
}: AddressRequiredModalProps) {
  const accountHref = `/app/account?tab=addresses&next=${encodeURIComponent(nextPath)}`;
  return (
    <Modal
      isOpen={isOpen}
      onClose={onDismiss}
      title="Add your address to start booking"
      description="We need your address before your first shipment. It becomes your default pick-up address, and we use it to show only the carriers that can collect from you."
      icon={<MapPin strokeWidth={1.8} />}
      intent="warning"
      disableBackdropDismiss
    >
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button
          variant="ghost"
          size="md"
          iconLeft={<Clock strokeWidth={2} />}
          onClick={onDismiss}
        >
          Not now
        </Button>
        <Link href={accountHref}>
          <Button
            variant="primary"
            size="md"
            iconLeft={<MapPin strokeWidth={2} />}
          >
            Add address
          </Button>
        </Link>
      </div>
    </Modal>
  );
}
