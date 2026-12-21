import { Radii } from "foundation/radii";
import { css } from "styled-components";

const shadowSm = css`
  box-shadow: var(--mfui-shadow-shadowsm);
  border-radius: ${Radii.md};
`;

const shadow = css`
  box-shadow: var(--mfui-shadow-shadow);
  border-radius: ${Radii.md};
`;

const shadowMd = css`
  box-shadow: var(--mfui-shadow-shadowmd);
  border-radius: ${Radii.md};
`;

const shadowLg = css`
  box-shadow: var(--mfui-shadow-shadowlg);
  border-radius: ${Radii.md};
`;

const shadowXl = css`
  box-shadow: var(--mfui-shadow-shadowxl);
  border-radius: ${Radii.md};
`;

const shadow2Xl = css`
  box-shadow: var(--mfui-shadow-shadow2xl);
  border-radius: ${Radii.md};
`;

const shadowInner = css`
  box-shadow: var(--mfui-shadow-shadowinner);
  border-radius: ${Radii.md};
`;

export {
  shadow,
  shadow2Xl,
  shadowInner,
  shadowLg,
  shadowMd,
  shadowSm,
  shadowXl,
};
