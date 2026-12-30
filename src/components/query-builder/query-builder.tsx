import { IconMinor } from "components/icon";
import { InputField } from "components/input-field";
import { Button } from "components/molecules/button";
import { Select } from "components/select";
import { Borders, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import {
  Fragment,
  memo,
  ReactElement,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { css, styled } from "styled-components";

import {
  addNode,
  createCondition,
  createDefaultQuery,
  createGroup,
  getOperatorsForField,
  operatorNeedsRange,
  operatorNeedsValue,
  QUERY_OPERATOR_LABELS,
  QueryCondition,
  QueryField,
  QueryGroup,
  QueryNode,
  QueryOperator,
  removeNode,
  updateNode,
} from "./query-builder.shared";

export type QueryBuilderProps = {
  fields: QueryField[];
  value?: QueryGroup;
  defaultValue?: QueryGroup;
  onChange?: (value: QueryGroup) => void;
  /** How many nested groups are allowed. Defaults to 3. */
  maxDepth?: number;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
};

type QueryActions = {
  updateGroup: (
    groupId: string,
    updater: (group: QueryGroup) => QueryGroup,
  ) => void;
  updateCondition: (
    conditionId: string,
    patch: Partial<QueryCondition>,
  ) => void;
  addCondition: (groupId: string) => void;
  addGroup: (groupId: string) => void;
  removeNode: (nodeId: string) => void;
};

// Select's public type is a heavy generic union. Internally we only need the
// string single/multi variants, so narrow it once instead of instantiating the
// full generic at every call site.
type StringSelectProps = {
  options: { value: string; label: string }[];
  value?: string;
  onChange?: (value: string | undefined) => void;
  ariaLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  menuHeight?: number;
  rowHeight?: number;
};

type StringMultiSelectProps = Omit<StringSelectProps, "value" | "onChange"> & {
  multi: true;
  value?: string[];
  onChange?: (value: string[]) => void;
};

const StringSelect = Select as unknown as FC<StringSelectProps>;
const StringMultiSelect = Select as unknown as FC<StringMultiSelectProps>;

const RootFrame = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
`;

const GroupPanel = styled.div<{ $depth: number }>`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xs};
  padding: ${Padding.s};
  box-sizing: border-box;
  border: 1px solid ${Borders.Default.Muted};
  border-radius: ${Radii.md};
  background: ${({ $depth }) =>
    $depth === 0 ? Surface.Default.Default : Surface.Default.Muted};

  ${({ $depth }) =>
    $depth > 0
      ? css`
          margin-inline-start: ${Padding.m};
        `
      : ""}
`;

const GroupHeader = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: ${Gap.xs};
`;

const GroupTitle = styled.span`
  ${TypographyStyles.Label};
  font-weight: 600;
  white-space: nowrap;
`;

const Spacer = styled.div`
  flex: 1;
`;

const ConjunctionToggle = styled.div`
  display: inline-flex;
  gap: 2px;
`;

const ChildrenList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xxs};
`;

const ConjunctionChip = styled.span`
  ${TypographyStyles.Caption};
  align-self: flex-start;
  margin-inline-start: ${Padding.xs};
  padding: 0 ${Padding.xxs};
  border-radius: ${Radii.sm};
  background: ${Surface.Neutral.Muted};
  color: ${TextColors.Neutral};
  font-weight: 600;
  letter-spacing: 0.04em;
`;

const EmptyGroup = styled.p`
  ${TypographyStyles.Body};
  color: ${TextColors.Muted};
  margin: 0;
  padding: ${Padding.xs};
`;

const ConditionRow = styled.div`
  display: grid;
  grid-template-columns:
    minmax(130px, 1fr) minmax(130px, 1fr) minmax(160px, 1.6fr)
    auto;
  gap: ${Gap.xs};
  align-items: end;

  @media (max-width: 720px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const ValueCell = styled.div`
  display: flex;
  align-items: center;
  gap: ${Gap.xxs};
  min-width: 0;

  > * {
    min-width: 0;
  }
`;

const RemoveCell = styled.div`
  align-self: center;
`;

type ValueEditorProps = {
  field?: QueryField;
  operator: QueryOperator;
  value: unknown;
  disabled?: boolean;
  position: number;
  onChange: (value: unknown) => void;
};

const ValueEditorImpl = function ValueEditor({
  field,
  operator,
  value,
  disabled,
  position,
  onChange,
}: ValueEditorProps) {
  const needsValue = operatorNeedsValue(operator);
  const isRange = operatorNeedsRange(operator);
  const isMultiValue = operator === "in" || operator === "notIn";
  const inputType =
    field?.type === "number"
      ? "number"
      : field?.type === "date"
        ? "date"
        : "text";

  if (!needsValue) {
    return null;
  }

  if (isRange) {
    const range = (value ?? {}) as { from?: string; to?: string };

    return (
      <ValueCell>
        <InputField
          type={inputType}
          value={range.from ?? ""}
          disabled={disabled}
          aria-label={`Range start for condition ${position}`}
          onChange={(event) => onChange({ ...range, from: event.target.value })}
        />
        <span aria-hidden="true">to</span>
        <InputField
          type={inputType}
          value={range.to ?? ""}
          disabled={disabled}
          aria-label={`Range end for condition ${position}`}
          onChange={(event) => onChange({ ...range, to: event.target.value })}
        />
      </ValueCell>
    );
  }

  if (field?.type === "select") {
    const options = field.options ?? [];

    if (isMultiValue) {
      return (
        <ValueCell>
          <StringMultiSelect
            multi
            options={options}
            value={Array.isArray(value) ? (value as string[]) : []}
            disabled={disabled}
            ariaLabel={`Values for condition ${position}`}
            placeholder="Select values"
            menuHeight={220}
            rowHeight={36}
            onChange={(next) => onChange(next)}
          />
        </ValueCell>
      );
    }

    return (
      <ValueCell>
        <StringSelect
          options={options}
          value={typeof value === "string" ? value : undefined}
          disabled={disabled}
          ariaLabel={`Value for condition ${position}`}
          placeholder="Select a value"
          menuHeight={220}
          rowHeight={36}
          onChange={(next) => onChange(next ?? "")}
        />
      </ValueCell>
    );
  }

  if (field?.type === "boolean") {
    const booleanValue =
      typeof value === "boolean"
        ? String(value)
        : value === "true" || value === "false"
          ? value
          : undefined;

    return (
      <ValueCell>
        <StringSelect
          options={[
            { value: "true", label: "True" },
            { value: "false", label: "False" },
          ]}
          value={booleanValue}
          disabled={disabled}
          ariaLabel={`Value for condition ${position}`}
          placeholder="Select a value"
          menuHeight={220}
          rowHeight={36}
          onChange={(next) => onChange(next === "true")}
        />
      </ValueCell>
    );
  }

  return (
    <ValueCell>
      <InputField
        type={inputType}
        value={
          typeof value === "string" || typeof value === "number" ? value : ""
        }
        disabled={disabled}
        aria-label={`Value for condition ${position}`}
        onChange={(event) => onChange(event.target.value)}
      />
    </ValueCell>
  );
};

const ValueEditor = memo(ValueEditorImpl);

type ConditionEditorProps = {
  condition: QueryCondition;
  position: number;
  fields: QueryField[];
  fieldOptions: { value: string; label: string }[];
  disabled?: boolean;
  actions: QueryActions;
};

const ConditionEditorImpl = function ConditionEditor({
  condition,
  position,
  fields,
  fieldOptions,
  disabled,
  actions,
}: ConditionEditorProps) {
  const field = fields.find((item) => item.id === condition.field);
  const operators = useMemo(() => getOperatorsForField(field), [field]);

  const operatorOptions = useMemo(
    () =>
      operators.map((operator) => ({
        value: operator,
        label: QUERY_OPERATOR_LABELS[operator],
      })),
    [operators],
  );

  const handleValueChange = useCallback(
    (value: unknown) => actions.updateCondition(condition.id, { value }),
    [actions, condition.id],
  );

  const handleFieldChange = (fieldId: string | undefined) => {
    if (!fieldId) {
      return;
    }

    const nextField = fields.find((item) => item.id === fieldId);

    actions.updateCondition(condition.id, {
      field: fieldId,
      operator: getOperatorsForField(nextField)[0] ?? "equals",
      value: "",
    });
  };

  const handleOperatorChange = (operator: QueryOperator | undefined) => {
    if (!operator) {
      return;
    }

    actions.updateCondition(condition.id, {
      operator,
      value: operatorNeedsRange(operator) ? { from: "", to: "" } : "",
    });
  };

  return (
    <ConditionRow role="group" aria-label={`Condition ${position}`}>
      <StringSelect
        options={fieldOptions}
        value={condition.field}
        disabled={disabled}
        ariaLabel={`Field for condition ${position}`}
        placeholder="Field"
        menuHeight={220}
        rowHeight={36}
        onChange={handleFieldChange}
      />

      <StringSelect
        options={operatorOptions}
        value={condition.operator}
        disabled={disabled || operators.length === 0}
        ariaLabel={`Operator for condition ${position}`}
        placeholder="Operator"
        menuHeight={220}
        rowHeight={36}
        onChange={(next) =>
          handleOperatorChange(next as QueryOperator | undefined)
        }
      />

      <ValueEditor
        field={field}
        operator={condition.operator}
        value={condition.value}
        disabled={disabled}
        position={position}
        onChange={handleValueChange}
      />

      <RemoveCell>
        <Button
          plain
          subtle
          disabled={disabled}
          aria-label={`Remove condition ${position}`}
          IconPrefix={IconMinor.TrashCan}
          onClick={() => actions.removeNode(condition.id)}
        />
      </RemoveCell>
    </ConditionRow>
  );
};

const ConditionEditor = memo(ConditionEditorImpl);

type GroupEditorProps = {
  group: QueryGroup;
  depth: number;
  maxDepth: number;
  fields: QueryField[];
  fieldOptions: { value: string; label: string }[];
  disabled?: boolean;
  actions: QueryActions;
  "aria-label"?: string;
};

const GroupEditorImpl = function GroupEditor({
  group,
  depth,
  maxDepth,
  fields,
  fieldOptions,
  disabled,
  actions,
  "aria-label": ariaLabel,
}: GroupEditorProps): ReactElement {
  const canNest = depth < maxDepth;
  const isRoot = depth === 0;

  const setConjunction = (conjunction: "and" | "or") => {
    actions.updateGroup(group.id, (current) => ({
      ...current,
      conjunction,
    }));
  };

  return (
    <GroupPanel
      $depth={depth}
      role="group"
      aria-label={
        isRoot
          ? (ariaLabel ??
            `Where: ${group.conjunction === "and" ? "all" : "any"} conditions`)
          : `Group: ${group.conjunction === "and" ? "all" : "any"} conditions`
      }
    >
      <GroupHeader>
        <GroupTitle>{isRoot ? "Where" : "Group"}</GroupTitle>

        <ConjunctionToggle role="group" aria-label="Combine conditions with">
          <Button
            size="small"
            variant={group.conjunction === "and" ? "primary" : "basic"}
            aria-pressed={group.conjunction === "and"}
            disabled={disabled}
            onClick={() => setConjunction("and")}
          >
            AND
          </Button>
          <Button
            size="small"
            variant={group.conjunction === "or" ? "primary" : "basic"}
            aria-pressed={group.conjunction === "or"}
            disabled={disabled}
            onClick={() => setConjunction("or")}
          >
            OR
          </Button>
        </ConjunctionToggle>

        <Spacer />

        <Button
          size="small"
          variant="outline"
          disabled={disabled || fields.length === 0}
          IconPrefix={IconMinor.Plus}
          onClick={() => actions.addCondition(group.id)}
        >
          Condition
        </Button>

        {canNest ? (
          <Button
            size="small"
            variant="outline"
            disabled={disabled || fields.length === 0}
            IconPrefix={IconMinor.Plus}
            onClick={() => actions.addGroup(group.id)}
          >
            Group
          </Button>
        ) : null}

        {isRoot ? null : (
          <Button
            plain
            subtle
            disabled={disabled}
            aria-label="Remove group"
            IconPrefix={IconMinor.TrashCan}
            onClick={() => actions.removeNode(group.id)}
          />
        )}
      </GroupHeader>

      {group.children.length === 0 ? (
        <EmptyGroup>No conditions yet. Add one to start.</EmptyGroup>
      ) : (
        <ChildrenList>
          {group.children.map((child: QueryNode, index) => (
            <Fragment key={child.id}>
              {index > 0 ? (
                <ConjunctionChip aria-hidden="true">
                  {group.conjunction.toUpperCase()}
                </ConjunctionChip>
              ) : null}

              {child.kind === "group" ? (
                <GroupEditor
                  group={child}
                  depth={depth + 1}
                  maxDepth={maxDepth}
                  fields={fields}
                  fieldOptions={fieldOptions}
                  disabled={disabled}
                  actions={actions}
                />
              ) : (
                <ConditionEditor
                  condition={child}
                  position={index + 1}
                  fields={fields}
                  fieldOptions={fieldOptions}
                  disabled={disabled}
                  actions={actions}
                />
              )}
            </Fragment>
          ))}
        </ChildrenList>
      )}
    </GroupPanel>
  );
};

const GroupEditor = memo(GroupEditorImpl);

const QueryBuilderImpl: FC<QueryBuilderProps> = ({
  fields,
  value,
  defaultValue,
  onChange,
  maxDepth = 3,
  disabled = false,
  className,
  "aria-label": ariaLabel,
}) => {
  const [internalValue, setInternalValue] = useState<QueryGroup>(
    () => defaultValue ?? createDefaultQuery(fields),
  );

  const currentValue = value ?? internalValue;

  const commit = useCallback(
    (next: QueryGroup) => {
      if (value === undefined) {
        setInternalValue(next);
      }

      onChange?.(next);
    },
    [onChange, value],
  );

  // Stable actions identity: handlers read the latest value/fields/commit
  // from a ref (updated every commit), so memoized editors don't re-render
  // just because an ancestor edited a sibling subtree.
  const latestRef = useRef({ currentValue, fields, commit });
  useLayoutEffect(() => {
    latestRef.current = { currentValue, fields, commit };
  });

  const actions = useMemo<QueryActions>(
    () => ({
      updateGroup: (groupId, updater) => {
        const { currentValue: current, commit: commitLatest } =
          latestRef.current;
        commitLatest(
          updateNode(current, groupId, (node) =>
            node.kind === "group" ? updater(node) : node,
          ),
        );
      },
      updateCondition: (conditionId, patch) => {
        const { currentValue: current, commit: commitLatest } =
          latestRef.current;
        commitLatest(
          updateNode(current, conditionId, (node) =>
            node.kind === "condition" ? { ...node, ...patch } : node,
          ),
        );
      },
      addCondition: (groupId) => {
        const {
          currentValue: current,
          fields: currentFields,
          commit: commitLatest,
        } = latestRef.current;
        const field = currentFields[0];

        if (!field) {
          return;
        }

        commitLatest(
          addNode(
            current,
            groupId,
            createCondition(
              field.id,
              getOperatorsForField(field)[0] ?? "equals",
            ),
          ),
        );
      },
      addGroup: (groupId) => {
        const {
          currentValue: current,
          fields: currentFields,
          commit: commitLatest,
        } = latestRef.current;
        const field = currentFields[0];
        const children = field
          ? [
              createCondition(
                field.id,
                getOperatorsForField(field)[0] ?? "equals",
              ),
            ]
          : [];

        commitLatest(addNode(current, groupId, createGroup("and", children)));
      },
      removeNode: (nodeId) => {
        const { currentValue: current, commit: commitLatest } =
          latestRef.current;
        commitLatest(removeNode(current, nodeId));
      },
    }),
    [],
  );

  const fieldOptions = useMemo(
    () => fields.map((item) => ({ value: item.id, label: item.label })),
    [fields],
  );

  return (
    <RootFrame className={className}>
      <GroupEditor
        group={currentValue}
        depth={0}
        maxDepth={maxDepth}
        fields={fields}
        fieldOptions={fieldOptions}
        disabled={disabled}
        actions={actions}
        aria-label={ariaLabel}
      />
    </RootFrame>
  );
};

export const QueryBuilder = memo(QueryBuilderImpl);

QueryBuilder.displayName = "QueryBuilder";
