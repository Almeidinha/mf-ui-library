import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import { Flex } from "components/layout";
import { Button } from "components/molecules";
import { BodyLarge } from "components/typography";
import { Gap, Padding } from "foundation/spacing";
import { isDefined } from "helpers/safe-navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { InputField } from "./input-field";
import { InputNumber } from "./input-number";
import { InputText } from "./input-text";

type ReactFormHookExampleData = {
  firstName: string;
  lastName: string;
  age: number;
};

const meta = {
  title: "Components/InputField",
  component: InputField,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
An Input Field lets users enter text or numbers. It mirrors the native HTML
input API, so it accepts the usual input props, and adds styling helpers:
\`prefix\`, \`suffix\`, an inner label (\`labelPosition: top | side\`), an
\`invalid\` state and an \`errorText\` validation message rendered below the
input (which implies \`invalid\`).

The module also exports simpler value-based inputs (\`InputText\`, \`InputNumber\`)
and slots: \`InputField.Icon\`, \`InputField.Controls\` and \`InputField.Label\`
(an outer label with help text and error messages).
        `,
      },
    },
  },
  args: {
    invalid: false,
    disabled: false,
    prefix: "",
    suffix: "",
    label: "Input Label",
    labelPosition: "top",
    required: false,
  },
  argTypes: {
    invalid: {
      description: "Applies invalid styling to the input field.",
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
    errorText: {
      description:
        "Validation message rendered below the input. Implies the invalid state.",
      control: { type: "text" },
      table: {
        category: "State",
        defaultValue: { summary: "undefined" },
      },
    },
    disabled: {
      description: "Disables the input and prevents interaction.",
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
    prefix: {
      description: "Small text rendered before the input control.",
      table: {
        category: "Content",
        defaultValue: { summary: '""' },
      },
    },
    suffix: {
      description: "Small text rendered after the input control.",
      table: {
        category: "Content",
        defaultValue: { summary: '""' },
      },
    },
    label: {
      description: "Label rendered with the input field.",
      table: {
        category: "Content",
        defaultValue: { summary: "Input Label" },
      },
    },
    labelPosition: {
      description:
        "Sets whether the label is rendered above or beside the input.",
      options: ["top", "side"],
      control: { type: "radio" },
      table: {
        category: "Layout",
        defaultValue: { summary: "top" },
      },
    },
    required: {
      description:
        "Marks the field as required and adds the required indicator.",
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
  },
} satisfies Meta<typeof InputField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Docs: Story = {
  args: { name: "InputField" },
};

export const ReactFormHookExample: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: function Render() {
    const {
      register,
      formState: { errors },
      handleSubmit,
    } = useForm<ReactFormHookExampleData>();
    const onSubmit = (data: ReactFormHookExampleData): void => {
      alert(JSON.stringify(data));
    };

    return (
      <form
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
      >
        <Flex column gap={Gap.m}>
          <BodyLarge style={{ maxWidth: "720px" }}>
            Because InputField is a drop-in replacement for a standard HTML
            input, it works smoothly with common state management and form
            libraries. For example, the implementation below shows how it can be
            used with react-hook-form to handle form state and validation. You
            can try the sample to see how the integration works in practice.
          </BodyLarge>
          <InputField
            label="First name"
            invalid={isDefined(errors.firstName)}
            required
            {...register("firstName", { required: true, maxLength: 20 })}
          />
          <InputField
            label="Last name"
            invalid={isDefined(errors.lastName)}
            {...register("lastName", { pattern: /^[A-Za-z]+$/i })}
          />
          <InputField
            label="Age"
            type="number"
            invalid={isDefined(errors.age)}
            {...register("age", { min: 18, max: 99 })}
          />
          <Button primary type="submit">
            Submit
          </Button>
        </Flex>
      </form>
    );
  },
};

export const SimpleInputExample: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: function Render() {
    const [state, setState] = useState({
      firstName: "",
      lastName: "",
      age: 18,
    });

    const onChange = (change: object) =>
      setState({
        ...state,
        ...change,
      });

    return (
      <Flex column gap={Gap.m}>
        <BodyLarge style={{ maxWidth: "720px" }}>
          The input-field module also provides higher-level components with
          simplified APIs for common UI patterns. These components are
          lightweight alternatives to the base InputField when you don’t need
          the full flexibility of a native HTML input, or when you’re working
          outside a form and only managing local state (for example, with
          useState). They are designed around a simple, value-focused API —
          essentially “string in, string out” — so you don’t have to handle
          low-level HTML events. They follow the API described below and support
          the same optional properties mentioned earlier.
        </BodyLarge>
        <InputText
          label="First name"
          value={state.firstName}
          onChange={(firstName) => onChange({ firstName })}
        />
        <InputText
          label="Last name"
          value={state.lastName}
          onChange={(lastName) => onChange({ lastName })}
        />
        <InputNumber
          label="Age"
          value={state.age}
          onChange={(age) => onChange({ age })}
          required
        />
      </Flex>
    );
  },
};

export const SlotsExample: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: function Render() {
    const [likes, setLikes] = useState(0);

    return (
      <Flex column gap={Gap.m} style={{ maxWidth: "720px" }}>
        <InputField label="Icon slot" type="text" prefix="🍺">
          <InputField.Icon>
            <IconMinor.FolderOpen />
          </InputField.Icon>
        </InputField>

        <InputField
          label="Controls slot"
          value={likes}
          onChange={() => undefined}
          type="number"
        >
          <InputField.Controls>
            <Flex justify="space-between" style={{ width: Padding.xll }}>
              <button
                type="button"
                style={{ minHeight: 32 }}
                onClick={() => setLikes(likes + 1)}
                aria-label="Like"
              >
                👍
              </button>
              <div>/</div>
              <button
                type="button"
                style={{ minHeight: 32 }}
                onClick={() => setLikes(Math.max(likes - 1, 0))}
                aria-label="Dislike"
              >
                👎
              </button>
            </Flex>
          </InputField.Controls>
        </InputField>

        <InputField.Label
          label="Everything at once"
          helpText="Enter a price in AUD"
          errors={[{ message: "Too many UI decorations!" }]}
        >
          <InputField
            type="number"
            label="Price"
            prefix="$"
            suffix="AUD"
            step={0.01}
            min={0}
            placeholder="Enter an amount..."
          >
            <InputField.Icon>
              <IconMinor.CircleDollar />
            </InputField.Icon>
            <InputField.Controls>
              <IconMinor.FolderOpen />
            </InputField.Controls>
          </InputField>
        </InputField.Label>
      </Flex>
    );
  },
};

export const StepperExample: Story = {
  render: function Render() {
    const [age, setAge] = useState<number>(0);
    const onUp = () => setAge((prevAge) => Math.min(prevAge + 1, 99));
    const onDown = () => setAge((prevAge) => Math.max(prevAge - 1, 0));
    const errors = [];

    if (0 > age || age > 100) {
      errors.push({ message: "Please choose an age between 0 and 99" });
    }
    return (
      <Flex column gap={Gap.m}>
        <BodyLarge style={{ maxWidth: "720px" }}>
          This utility is provided as a sub-component of the InputNumber simple
          input, but it can be used with any input component, as shown in the
          example below.
        </BodyLarge>
        <form onSubmit={(e) => e.preventDefault()}>
          <InputNumber.Label
            helpText="Age should be a number between 0 and 99"
            errors={errors}
          >
            <InputNumber
              label="Age"
              name="age"
              onChange={(age) => age && setAge(age)}
              value={age}
              invalid={errors.length > 0}
              placeholder="Enter your age..."
            >
              <InputNumber.Controls>
                <InputNumber.Stepper onUpClick={onUp} onDownClick={onDown} />
              </InputNumber.Controls>
            </InputNumber>
          </InputNumber.Label>
          <Button type="submit" primary>
            Submit
          </Button>
        </form>
      </Flex>
    );
  },
  parameters: {
    controls: { disable: true },
  },
};
