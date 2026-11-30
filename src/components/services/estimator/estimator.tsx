"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ESTIMATE_MODES,
  PROJECT_ADDONS,
  PROJECT_PACES,
  PROJECT_SIZES,
  PROJECT_TYPES,
  TEAM_MONTHS,
  TEAM_SIZES,
  type EstimateMode,
  type ProjectAddon,
} from "@/data/pricing";
import {
  DEFAULT_PROJECT_SELECTION,
  DEFAULT_TEAM_SELECTION,
  type ProjectSelection,
  type TeamSelection,
} from "@/lib/estimate";
import { ChoiceGroup } from "./choice-group";
import { EstimatorResult } from "./estimator-result";

function toggleAddon(addons: readonly ProjectAddon[], addon: ProjectAddon): readonly ProjectAddon[] {
  return addons.includes(addon) ? addons.filter((item) => item !== addon) : [...addons, addon];
}

export function Estimator() {
  const t = useTranslations("services.estimator");
  const [mode, setMode] = useState<EstimateMode>("project");
  // Each mode keeps its own choices, so switching back and forth loses nothing.
  const [project, setProject] = useState<ProjectSelection>(DEFAULT_PROJECT_SELECTION);
  const [team, setTeam] = useState<TeamSelection>(DEFAULT_TEAM_SELECTION);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
      <div className="space-y-8">
        <ChoiceGroup
          legend={t("modeLegend")}
          name="estimate-mode"
          kind="radio"
          className="grid-cols-2"
          choices={ESTIMATE_MODES.map((value) => ({ value, title: t(`modes.${value}`) }))}
          isSelected={(value) => value === mode}
          onSelect={setMode}
        />

        {mode === "project" ? (
          <>
            <ChoiceGroup
              legend={t("steps.type")}
              name="estimate-type"
              kind="radio"
              className="sm:grid-cols-2"
              choices={PROJECT_TYPES.map((value) => ({
                value,
                title: t(`types.${value}.title`),
                hint: t(`types.${value}.hint`),
              }))}
              isSelected={(value) => value === project.type}
              onSelect={(type) => setProject((current) => ({ ...current, type }))}
            />
            <ChoiceGroup
              legend={t("steps.size")}
              name="estimate-size"
              kind="radio"
              className="sm:grid-cols-3"
              choices={PROJECT_SIZES.map((value) => ({
                value,
                title: t(`sizes.${value}.title`),
                hint: t(`sizes.${value}.hint`),
              }))}
              isSelected={(value) => value === project.size}
              onSelect={(size) => setProject((current) => ({ ...current, size }))}
            />
            <ChoiceGroup
              legend={t("steps.addons")}
              name="estimate-addons"
              kind="checkbox"
              className="sm:grid-cols-2"
              choices={PROJECT_ADDONS.map((value) => ({
                value,
                title: t(`addons.${value}.title`),
                hint: t(`addons.${value}.hint`),
              }))}
              isSelected={(value) => project.addons.includes(value)}
              onSelect={(addon) =>
                setProject((current) => ({ ...current, addons: toggleAddon(current.addons, addon) }))
              }
            />
            <ChoiceGroup
              legend={t("steps.pace")}
              name="estimate-pace"
              kind="radio"
              className="sm:grid-cols-2"
              choices={PROJECT_PACES.map((value) => ({
                value,
                title: t(`paces.${value}.title`),
                hint: t(`paces.${value}.hint`),
              }))}
              isSelected={(value) => value === project.pace}
              onSelect={(pace) => setProject((current) => ({ ...current, pace }))}
            />
          </>
        ) : (
          <>
            <ChoiceGroup
              legend={t("steps.developers")}
              name="estimate-developers"
              kind="radio"
              className="grid-cols-3 sm:grid-cols-6"
              choices={TEAM_SIZES.map((value) => ({ value, title: String(value) }))}
              isSelected={(value) => value === team.developers}
              onSelect={(developers) => setTeam((current) => ({ ...current, developers }))}
            />
            <ChoiceGroup
              legend={t("steps.months")}
              name="estimate-months"
              kind="radio"
              className="grid-cols-2 sm:grid-cols-4"
              choices={TEAM_MONTHS.map((value) => ({
                value,
                title: t("monthsValue", { count: value }),
              }))}
              isSelected={(value) => value === team.months}
              onSelect={(months) => setTeam((current) => ({ ...current, months }))}
            />
          </>
        )}
      </div>

      <EstimatorResult selection={mode === "project" ? project : team} />
    </div>
  );
}
