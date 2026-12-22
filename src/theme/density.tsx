import { FC, PropsWithChildren } from "helpers/generic-types";
import { createContext, CSSProperties, useContext, useMemo } from "react";

export type Density = "compact" | "comfortable" | "spacious";

export const DENSITY_SCALE: Record<Density, number> = {
  compact: 0.85,
  comfortable: 1,
  spacious: 1.15,
};

type DensityContextValue = {
  density: Density;
  scale: number;
};

const DensityContext = createContext<DensityContextValue>({
  density: "comfortable",
  scale: DENSITY_SCALE.comfortable,
});

export type DensityProviderProps = PropsWithChildren<{
  density?: Density;
  className?: string;
}>;

/**
 * Sets the `--mfui-density-scale` CSS variable for its subtree. Components
 * that read it (tables, grids, buttons, menu rows) scale their spacing.
 * The wrapper uses `display: contents`, so it does not affect layout.
 */
export const DensityProvider: FC<DensityProviderProps> = ({
  children,
  density = "comfortable",
  className,
}) => {
  const value = useMemo<DensityContextValue>(
    () => ({ density, scale: DENSITY_SCALE[density] }),
    [density],
  );

  const style = useMemo(
    () =>
      ({
        display: "contents",
        "--mfui-density-scale": value.scale,
      }) as CSSProperties,
    [value.scale],
  );

  return (
    <DensityContext.Provider value={value}>
      <div className={className} data-mfui-density={density} style={style}>
        {children}
      </div>
    </DensityContext.Provider>
  );
};

/** Current density and its numeric scale. Defaults to comfortable (1). */
export function useDensity(): DensityContextValue {
  return useContext(DensityContext);
}
