import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChoiceGroup } from "./choice-group";

const choices = [
  { value: "small", title: "Small" },
  { value: "large", title: "Large" },
] as const;

describe("ChoiceGroup", () => {
  it("marks a checked card with a thicker brand border, not colour alone", () => {
    render(
      <ChoiceGroup
        legend="Size"
        name="size"
        kind="radio"
        choices={choices}
        isSelected={(value) => value === "small"}
        onSelect={() => {}}
      />,
    );

    const card = screen.getByLabelText("Small").closest("label");

    expect(screen.getByLabelText("Small")).toBeChecked();
    expect(card).toHaveClass("has-checked:border-brand", "has-checked:shadow-[inset_0_0_0_1px_var(--brand)]");
  });
});
