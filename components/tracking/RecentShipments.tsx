"use client";

import React from "react";
import { ChevronRight, Package } from "lucide-react";
import { Shipment } from "@/types/shipping";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  formatShipmentRoute,
  formatShipmentSummaryLine,
} from "@/components/dashboard/dashboard-utils";

/**
 * Props for the Track page RecentShipments list.
 */
export interface RecentShipmentsProps {
  shipments: Shipment[];
  onTrack: (id: string) => void;
}

/**
 * Displays the customer's recent shipments for one-click tracking on `/app/track`.
 */
const RecentShipments: React.FC<RecentShipmentsProps> = ({
  shipments,
  onTrack,
}) => {
  if (shipments.length === 0) return null;

  return (
    <section
      aria-labelledby="track-recent-h"
      className="bg-white border border-gray-200 rounded-3xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-5 md:px-6 py-4 border-b border-gray-100">
        <h2
          id="track-recent-h"
          className="font-sans text-lg font-bold text-gray-900 flex items-center gap-2.5"
        >
          <Package
            className="w-5 h-5 text-brand-blue"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>Recent shipments</span>
        </h2>
        <span className="text-xs font-semibold text-gray-500">
          Click any shipment to track
        </span>
      </div>

      <ul className="divide-y divide-gray-100">
        {shipments.map((s) => {
          const ref =
            s.customTrackingNumber || s.carrierTrackingNumber || s.id;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onTrack(ref)}
                className="w-full flex flex-wrap items-center gap-x-5 gap-y-2 px-5 md:px-6 py-4 text-left hover:bg-gray-50 transition-colors cursor-pointer group"
              >
                <div className="flex-1 min-w-[180px] flex flex-col gap-0.5">
                  <span className="font-mono text-[13px] font-semibold text-gray-900 group-hover:text-brand-blue transition-colors">
                    {ref}
                  </span>
                  <span className="text-sm font-medium text-gray-600">
                    {formatShipmentRoute(s)}
                  </span>
                </div>

                <span className="flex-1 min-w-[160px] text-[13px] text-gray-500">
                  {formatShipmentSummaryLine(s)}
                </span>

                <StatusBadge status={s.shipmentStatus} small />

                <ChevronRight
                  className="w-[18px] h-[18px] text-gray-400 group-hover:text-brand-blue transition-colors shrink-0 hidden sm:block"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default RecentShipments;
