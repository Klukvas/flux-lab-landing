"use client";

import { cn } from "@/lib/utils";

export interface Choice<T extends string | number> {
  readonly value: T;
  readonly title: string;
  readonly hint?: string;
}

interface ChoiceGroupProps<T extends string | number> {
  readonly legend: string;
  readonly name: string;
  /** Radio picks one; checkbox toggles any number. */
  readonly kind: "radio" | "checkbox";
  readonly choices: readonly Choice<T>[];
  readonly isSelected: (value: T) => boolean;
  readonly onSelect: (value: T) => void;
  readonly className?: string;
}

/**
 * Native radios and checkboxes styled as cards: arrow keys, space and screen readers
 * behave as they would on a plain form, with no extra wiring.
 */
export function ChoiceGroup<T extends string | number>({
  legend,
  name,
  kind,
  choices,
  isSelected,
  onSelect,
  className,
}: ChoiceGroupProps<T>) {
  return (
    <fieldset>
      <legend className="mb-3 font-mono text-xs font-medium uppercase tracking-widest text-gray-500 dark:text-gray-400">
        {legend}
      </legend>
      <div className={cn("grid gap-2", className)}>
        {choices.map((choice) => (
          <label
            key={choice.value}
            className={cn(
              // relative keeps the visually hidden input inside the card, so focusing it never scrolls the page.
              "pressable relative flex cursor-pointer flex-col rounded-lg border border-gray-200 bg-white px-4 py-3 transition-colors hover:border-gray-300 dark:border-gray-800 dark:bg-gray-950 dark:hover:border-gray-700",
              // The inset shadow doubles the selected border so selection is not shown by colour alone.
              "has-checked:border-brand has-checked:shadow-[inset_0_0_0_1px_var(--brand)] has-checked:bg-brand/5 dark:has-checked:border-brand dark:has-checked:bg-brand/10",
              "has-focus-visible:ring-2 has-focus-visible:ring-foreground has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background",
            )}
          >
            <input
              type={kind}
              name={name}
              value={choice.value}
              checked={isSelected(choice.value)}
              onChange={() => onSelect(choice.value)}
              className="sr-only"
            />
            <span className="font-medium text-foreground">{choice.title}</span>
            {choice.hint && (
              <span className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                {choice.hint}
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
