"use client";

import { Switch } from "@nextui-org/react";

type YearCompareTogglesProps = {
  year: number;
  n1: boolean;
  n2: boolean;
  onN1Change: (value: boolean) => void;
  onN2Change: (value: boolean) => void;
  tourId?: string;
};

/**
 * Interrupteurs pour superposer N-1 et N-2 sur un panneau de statistiques.
 */
export function YearCompareToggles({
  year,
  n1,
  n2,
  onN1Change,
  onN2Change,
  tourId,
}: YearCompareTogglesProps) {
  return (
    <div
      className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4"
      data-tour={tourId}
    >
      <Switch
        isSelected={n1}
        size="sm"
        color="warning"
        onValueChange={onN1Change}
        aria-label={`Comparer avec ${year - 1}`}
      >
        <span className="text-sm text-gray-200">Comparer {year - 1}</span>
      </Switch>
      <Switch
        isSelected={n2}
        size="sm"
        color="secondary"
        onValueChange={onN2Change}
        aria-label={`Comparer avec ${year - 2}`}
      >
        <span className="text-sm text-gray-200">Comparer {year - 2}</span>
      </Switch>
    </div>
  );
}
