import { Borders, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { forwardRef, HTMLAttributes, useState } from "react";
import { styled } from "styled-components";

type ThumbnailSize = "small" | "medium" | "large";

export type ThumbnailProps = HTMLAttributes<HTMLDivElement> & {
  imageUrl?: string | null;
  fallbackUrl?: string;
  size?: ThumbnailSize;
  imageLabel?: string;
};

const SIZE_MAP: Record<ThumbnailSize, string> = {
  small: "40px",
  medium: "60px",
  large: "80px",
};

const Box = styled.div<{ $size: string }>`
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
  border-radius: ${Radii.md};
  border: 1px solid ${Borders.Default.Default};
  box-sizing: border-box;
  overflow: hidden;
  flex-shrink: 0;
  background: ${Surface.Default.Default};
`;

const Image = styled.img`
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
`;

export const Thumbnail = forwardRef<HTMLDivElement, ThumbnailProps>(
  function Thumbnail(
    { imageUrl, fallbackUrl, imageLabel = "", size = "medium", ...rest },
    ref,
  ) {
    const primarySrc = imageUrl?.trim() || "";
    const fallbackSrc = fallbackUrl?.trim() || "";

    const [failedPrimary, setFailedPrimary] = useState(false);
    const [failedFallback, setFailedFallback] = useState(false);

    // Reset failure state when the sources change (render-phase
    // adjustment): previously failedPrimary stuck forever, so a new
    // imageUrl after an error never got tried.
    const [prevSources, setPrevSources] = useState(
      `${primarySrc}|${fallbackSrc}`,
    );
    const sourcesKey = `${primarySrc}|${fallbackSrc}`;
    if (sourcesKey !== prevSources) {
      setPrevSources(sourcesKey);
      setFailedPrimary(false);
      setFailedFallback(false);
    }

    const showingFallback = failedPrimary || !primarySrc;
    const src = showingFallback ? fallbackSrc : primarySrc;
    // Everything that could load has failed: keep the bordered box as a
    // placeholder instead of a broken-image icon.
    const exhausted = failedFallback || (failedPrimary && !fallbackSrc);

    const boxSize = SIZE_MAP[size] ?? SIZE_MAP.medium;

    if (!primarySrc && !fallbackSrc) {
      return null;
    }

    return (
      <Box {...rest} ref={ref} $size={boxSize}>
        {src && !exhausted ? (
          <Image
            key={sourcesKey}
            src={src}
            alt={imageLabel.trim()}
            loading="lazy"
            decoding="async"
            onError={() => {
              if (primarySrc && primarySrc !== fallbackSrc && !failedPrimary) {
                setFailedPrimary(true);
              } else {
                setFailedFallback(true);
              }
            }}
          />
        ) : null}
      </Box>
    );
  },
);
