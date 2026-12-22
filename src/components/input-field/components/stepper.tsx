import { Flex } from "components/layout";
import { Icons, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { styled } from "styled-components";

const Controls = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xxs};
  align-self: center;
  box-sizing: border-box;
  :hover {
    cursor: pointer;
  }
`;

const ButtonBox = styled(Flex).attrs({
  align: "center",
  justify: "space-around",
})`
  background: ${Surface.Neutral.Default};
  width: 18px;
  height: 14px;
  border-radius: ${Radii.xs};
`;

const TriangleUp = styled.div`
  width: 0px;
  height: 0px;
  border-inline-start: 3.5px solid transparent;
  border-inline-end: 3.5px solid transparent;
  border-bottom: 3.5px solid ${Icons.Default};
`;

const TriangleDown = styled.div`
  width: 0px;
  height: 0px;
  border-inline-start: 3.5px solid transparent;
  border-inline-end: 3.5px solid transparent;
  border-top: 3.5px solid ${Icons.Default};
`;

interface IStepperProps {
  onUpClick?: () => void;
  onDownClick?: () => void;
}

export const Stepper: FC<IStepperProps> = ({
  onUpClick,
  onDownClick,
}: IStepperProps) => {
  return (
    <Controls>
      <ButtonBox onClick={onUpClick}>
        <TriangleUp />
      </ButtonBox>
      <ButtonBox onClick={onDownClick}>
        <TriangleDown />
      </ButtonBox>
    </Controls>
  );
};
