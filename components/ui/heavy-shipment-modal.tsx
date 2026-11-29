"use client";

import React from "react";
import { Scale } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { SupportButtons } from "@/components/ui/support-buttons";

/**
 * Props for the HeavyShipmentModal dialog (70 kg+ freight handoff).
 */
export interface HeavyShipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Heavy shipment dialog matching Modals.dc.html:
 * 48px amber icon chip, freight team contact buttons (WhatsApp, Call, Email),
 * and ghost button to adjust package weight.
 */
const HeavyShipmentModal: React.FC<HeavyShipmentModalProps> = ({
  isOpen,
  onClose,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="This is a heavy shipment"
      description="Packages of 70 kg or more go to our freight team, who will quote it personally, usually within 24 hours."
      icon={<Scale strokeWidth={1.8} />}
      intent="warning"
    >
      <div className="flex flex-col gap-4">
        <SupportButtons
          channels={["whatsapp", "call", "email"]}
          variant="grid"
        />

        <Button
          variant="ghost"
          className="w-full"
          iconLeft={<Scale strokeWidth={2} />}
          onClick={onClose}
        >
          Change package weight
        </Button>
      </div>
    </Modal>
  );
};

export { HeavyShipmentModal };
export default HeavyShipmentModal;
