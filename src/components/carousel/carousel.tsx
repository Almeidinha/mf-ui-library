import { IconMinor } from "components/icon";
import { DirectionalIcon } from "components/shared-styled-components";
import { Actions, Borders, Focus, Surface } from "foundation/colors";
import { Motion, transition } from "foundation/motion";
import { Radii } from "foundation/radii";
import { Gap } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { clamp } from "helpers/numbers";
import { useDirection } from "hooks/useDirection";
import {
  Children,
  ReactElement,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { styled } from "styled-components";

export type CarouselProps = {
  children: ReactNode;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  showArrows?: boolean;
  showIndicators?: boolean;
  loop?: boolean;
  ariaLabel?: string;
  className?: string;
};

const Root = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xs};
  width: 100%;
  min-width: 0;
  position: relative;
  /* The slides must never inflate the carousel's own width. */
  contain: inline-size;
`;

const Viewport = styled.div`
  position: relative;
  overflow: hidden;
  border-radius: ${Radii.md};
  background: ${Surface.Default.Muted};
`;

const Track = styled.div<{ $index: number; $isRtl: boolean }>`
  display: flex;
  width: 100%;
  transform: translateX(
    ${({ $index, $isRtl }) => `${($isRtl ? $index : -$index) * 100}%`}
  );
  transition: ${transition("transform", { duration: Motion.duration.base })};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const SlideFrame = styled.div<{ $active: boolean }>`
  flex: 0 0 100%;
  min-width: 0;
`;

const ArrowButton = styled.button.attrs({ type: "button" })`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: ${Radii.pill};
  border: 1px solid ${Borders.Default.Default};
  background: ${Surface.Default.Default};
  color: ${Surface.Neutral.Active};
  cursor: pointer;
  z-index: 1;

  &:hover {
    background: ${Surface.Default.Hover};
  }

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: 2px;
  }
`;

const PreviousArrow = styled(ArrowButton)`
  inset-inline-start: 8px;
`;

const NextArrow = styled(ArrowButton)`
  inset-inline-end: 8px;
`;

const Indicators = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
`;

const Dot = styled.button.attrs({ type: "button" })<{ $active: boolean }>`
  position: relative;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;

  &::before {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 8px;
    height: 8px;
    transform: translate(-50%, -50%);
    border-radius: ${Radii.pill};
    background: ${({ $active }) =>
      $active ? Actions.Primary.Default : Borders.Default.Default};
    transition: ${transition("background-color", {
      duration: Motion.duration.fast,
    })};
  }

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: -2px;
    border-radius: ${Radii.pill};
  }
`;

function Slide({
  active,
  label,
  children,
}: {
  active: boolean;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    if (active) {
      element.removeAttribute("inert");
    } else {
      element.setAttribute("inert", "");
    }
  }, [active]);

  return (
    <SlideFrame
      ref={ref}
      $active={active}
      role="group"
      aria-roledescription="slide"
      aria-label={label}
      aria-hidden={!active}
    >
      {children}
    </SlideFrame>
  );
}

function getSlideKey(slide: ReactNode): string {
  if (slide && typeof slide === "object" && "key" in slide) {
    return String((slide as ReactElement).key);
  }

  return "slide";
}

export const Carousel: FC<CarouselProps> = ({
  children,
  index,
  defaultIndex = 0,
  onIndexChange,
  showArrows = true,
  showIndicators = true,
  loop = true,
  ariaLabel = "Carousel",
  className,
}) => {
  const slides = Children.toArray(children);
  const count = slides.length;
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const [rootRef, direction] = useDirection<HTMLElement>();
  const isRtl = direction === "rtl";
  const isControlled = index !== undefined;
  const currentIndex =
    count === 0 ? 0 : clamp(isControlled ? index : internalIndex, 0, count - 1);

  const goTo = (next: number) => {
    if (count === 0) {
      return;
    }

    const resolved = loop ? (next + count) % count : clamp(next, 0, count - 1);

    if (resolved === currentIndex) {
      return;
    }

    if (!isControlled) {
      setInternalIndex(resolved);
    }

    onIndexChange?.(resolved);
  };

  return (
    <Root
      ref={rootRef}
      className={className}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <Viewport>
        <Track $index={currentIndex} $isRtl={isRtl}>
          {slides.map((slide, slideIndex) => (
            <Slide
              key={getSlideKey(slide)}
              active={slideIndex === currentIndex}
              label={`${slideIndex + 1} of ${count}`}
            >
              {slide}
            </Slide>
          ))}
        </Track>

        {showArrows && count > 1 ? (
          <>
            <PreviousArrow
              aria-label="Previous slide"
              onClick={() => goTo(currentIndex - 1)}
            >
              <DirectionalIcon>
                <IconMinor.ChevronLeftSolid />
              </DirectionalIcon>
            </PreviousArrow>
            <NextArrow
              aria-label="Next slide"
              onClick={() => goTo(currentIndex + 1)}
            >
              <DirectionalIcon>
                <IconMinor.ChevronRightSolid />
              </DirectionalIcon>
            </NextArrow>
          </>
        ) : null}
      </Viewport>

      {showIndicators && count > 1 ? (
        <Indicators role="group" aria-label="Choose slide">
          {slides.map((slide, slideIndex) => (
            <Dot
              key={`indicator-${getSlideKey(slide)}`}
              $active={slideIndex === currentIndex}
              aria-label={`Go to slide ${slideIndex + 1}`}
              aria-current={slideIndex === currentIndex ? "true" : undefined}
              onClick={() => goTo(slideIndex)}
            />
          ))}
        </Indicators>
      ) : null}
    </Root>
  );
};
