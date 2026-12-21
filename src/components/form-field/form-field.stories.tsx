import type { Meta, StoryObj } from "@storybook/react-vite";
import { InputField } from "components/input-field";
import { Button } from "components/molecules/button";
import { CardFrame } from "components/shared-styled-components";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormField } from ".";

type FormValues = {
  email: string;
  password: string;
};

function ReactHookFormDemo() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ mode: "onTouched" });

  const [submitted, setSubmitted] = useState<FormValues | null>(null);

  const onSubmit = async (values: FormValues) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    setSubmitted(values);
    reset();
  };

  return (
    <CardFrame column style={{ width: 380 }}>
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        style={{ display: "grid", gap: 16 }}
      >
        <FormField
          label="Email"
          required
          description="We will never share it."
          error={errors.email?.message}
        >
          <InputField
            type="email"
            placeholder="you@example.com"
            {...register("email", {
              required: "Email is required",
              pattern: { value: /@/, message: "Enter a valid email" },
            })}
          />
        </FormField>

        <FormField label="Password" required error={errors.password?.message}>
          <InputField
            type="password"
            {...register("password", {
              required: "Password is required",
              minLength: { value: 8, message: "At least 8 characters" },
            })}
          />
        </FormField>

        <Button primary type="submit" loading={isSubmitting}>
          Submit
        </Button>

        {submitted ? (
          <pre style={{ margin: 0 }}>{JSON.stringify(submitted, null, 2)}</pre>
        ) : null}
      </form>
    </CardFrame>
  );
}

function BasicDemo(props: {
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <CardFrame column style={{ width: 380 }}>
      <FormField {...props}>
        <InputField placeholder="Type here" />
      </FormField>
    </CardFrame>
  );
}

const meta = {
  title: "Components/FormField",
  component: BasicDemo,
  parameters: { layout: "centered" },
  args: {
    label: "Project name",
    description: "Shown in dashboards and reports.",
    required: false,
    disabled: false,
  },
} satisfies Meta<typeof BasicDemo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithError: Story = {
  args: { error: "Project name is required" },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const WithReactHookForm: StoryObj = {
  render: () => <ReactHookFormDemo />,
};
