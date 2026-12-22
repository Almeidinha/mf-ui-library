import {
  Controls,
  Description,
  Primary,
  Title,
} from "@storybook/addon-docs/blocks";
import { ReactElement, ReactNode } from "react";

export type DocsLink = {
  label: string;
  href: string;
};

export type CustomDocsPageProps = {
  /** Short summary shown above the example. */
  description?: ReactNode;
  links?: DocsLink[];
};

const pageStyle = {
  maxWidth: 960,
  margin: "0 auto",
  padding: "24px 16px 48px",
} as const;

const ruleStyle = {
  border: 0,
  borderTop: "1px solid #E5E7EB",
  margin: "16px 0",
} as const;

const summaryStyle = {
  margin: "0 0 16px",
  fontSize: 15,
  lineHeight: 1.6,
  color: "#374151",
} as const;

const linksStyle = {
  display: "flex",
  gap: 16,
  margin: "0 0 20px",
  fontSize: 14,
} as const;

const linkStyle = {
  color: "#2563EB",
  textDecoration: "underline",
} as const;

/**
 * Structured docs page: title, short description, links, the primary
 * example and controls. Prose lives in the description instead of being
 * repeated in every story.
 */
export function CustomDocsPage({
  description,
  links,
}: CustomDocsPageProps): ReactElement {
  return (
    <div style={pageStyle}>
      <Title />
      <hr style={ruleStyle} />

      {description ? <p style={summaryStyle}>{description}</p> : null}

      {links && links.length > 0 ? (
        <p style={linksStyle}>
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              style={linkStyle}
            >
              {link.label}
            </a>
          ))}
        </p>
      ) : null}

      <Primary />
      <Description />
      <Controls />
    </div>
  );
}

/** Opt a component into the custom docs page with links or a summary. */
export function getCustomDocs(props: CustomDocsPageProps = {}) {
  return {
    docs: {
      page: () => <CustomDocsPage {...props} />,
    },
  };
}
