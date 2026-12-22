import { Borders, Focus, Surface, TextColors } from "foundation/colors";
import { Motion, transition } from "foundation/motion";
import { Radii } from "foundation/radii";
import { shadow } from "foundation/shadows";
import { Margin, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { styled } from "styled-components";

export const CardFrame = styled.section.withConfig({
  shouldForwardProp: (prop) => !["column"].includes(prop),
})<{
  column?: boolean;
}>`
  background: ${Surface.Default.Default};

  border-radius: ${Radii.md};
  margin-bottom: ${Margin.m};

  ${shadow};
  display: flex;
  flex-direction: ${({ column }) => (column ? "column" : "row")};
`;

/** Mirrors directional icons (chevrons, arrows) in right-to-left layouts. */
export const DirectionalIcon = styled.span`
  display: inline-flex;
  flex: none;

  [dir="rtl"] & {
    transform: scaleX(-1);
  }
`;

/** Hidden from sight, still announced by screen readers. */
export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`;

export const CardFrameV2 = styled.div.withConfig({
  shouldForwardProp: (prop) => !["column"].includes(prop),
})<{
  column?: boolean;
}>`
  background: ${Surface.Default.Default};
  border-radius: ${Radii.md};
  margin-bottom: ${Margin.m};
  ${shadow};
  display: flex;
  flex-direction: ${({ column }) => (column ? "column" : "row")};
`;

export const TransformIconWrapper = styled.span<{
  $rotate?: boolean;
  $angle?: number;
}>`
  flex: 0 0 auto;
  width: var(--accordion-icon-size);
  height: var(--accordion-icon-size);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transform: rotate(
    ${({ $rotate: $expanded, $angle }) =>
      $expanded ? `${$angle ?? 180}deg` : "0deg"}
  );
  transition: ${transition("transform", { duration: Motion.duration.base })};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const CloseButton = styled.button.attrs({ type: "button" })`
  appearance: none;
  border: 0;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${Radii.xs};
  padding: 4px;
  transition: ${transition("background-color", {
    duration: Motion.duration.fast,
  })};

  &:hover {
    background-color: ${Surface.Default.Hover};
  }

  &:active {
    background-color: ${Surface.Default.Pressed};
  }

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
  }
`;

export const NativeSelect = styled.select`
  appearance: none;
  width: 100%;
  height: 36px;
  box-sizing: border-box;
  border: 1px solid ${Borders.Default.Default};
  border-radius: ${Radii.md};
  padding: 0 32px 0 ${Padding.s};
  background: ${Surface.Default.Default};
  background-image:
    linear-gradient(45deg, transparent 50%, ${TextColors.Soft} 50%),
    linear-gradient(135deg, ${TextColors.Soft} 50%, transparent 50%);
  background-position:
    calc(100% - 16px) calc(50% - 2px),
    calc(100% - 11px) calc(50% - 2px);
  background-size:
    5px 5px,
    5px 5px;
  background-repeat: no-repeat;
  color: ${TextColors.Default};
  cursor: pointer;
  ${TypographyStyles.Label}

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: -2px;
  }

  & option {
    ${TypographyStyles.Body}
  }
`;
