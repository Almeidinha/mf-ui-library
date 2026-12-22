import { IconMinor } from "components/icon";
import { InputField } from "components/input-field";
import { Button } from "components/molecules/button";
import { Popover } from "components/popover";
import { Body, Label } from "components/typography";
import { Radii } from "foundation/radii";
import { Gap } from "foundation/spacing";
import { ReactElement, useState } from "react";
import { styled } from "styled-components";

import { SavedView } from "./use-saved-views";

export type SavedViewsMenuProps<TState> = {
  views: SavedView<TState>[];
  activeViewId?: string;
  onSelect: (view: SavedView<TState>) => void;
  onSave?: (name: string) => void;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
  onReset?: () => void;
  label?: string;
  emptyText?: string;
  savePlaceholder?: string;
  disabled?: boolean;
  className?: string;
};

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xs};
  min-width: 260px;
  max-width: 320px;
`;

const ViewList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 240px;
  overflow-y: auto;
`;

const ViewRow = styled.div<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border-radius: ${Radii.sm};
`;

const SaveRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: ${Gap.xxs};
`;

const EmptyText = styled(Body)`
  margin: 0;
`;

const viewButtonStyle = {
  flex: 1,
  justifyContent: "flex-start",
  minWidth: 0,
} as const;

export function SavedViewsMenu<TState>({
  views,
  activeViewId,
  onSelect,
  onSave,
  onRename,
  onDelete,
  onReset,
  label = "Views",
  emptyText = "No saved views yet.",
  savePlaceholder = "View name",
  disabled = false,
  className,
}: SavedViewsMenuProps<TState>): ReactElement {
  const [open, setOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");

  const close = () => {
    setOpen(false);
    setRenamingId(null);
    setDraftName("");
  };

  const handleSave = () => {
    if (!onSave || !draftName.trim()) {
      return;
    }

    onSave(draftName.trim());
    setDraftName("");
  };

  const startRename = (view: SavedView<TState>) => {
    setRenamingId(view.id);
    setRenameDraft(view.name);
  };

  const commitRename = () => {
    if (renamingId && onRename) {
      onRename(renamingId, renameDraft);
    }

    setRenamingId(null);
  };

  const content = (
    <Panel>
      <Label strong>{label}</Label>

      {views.length === 0 ? (
        <EmptyText muted>{emptyText}</EmptyText>
      ) : (
        <ViewList role="list">
          {views.map((view) => (
            <ViewRow
              key={view.id}
              $active={view.id === activeViewId}
              role="listitem"
            >
              {renamingId === view.id ? (
                <InputField
                  // Focusing is user-initiated (they clicked Rename), so a
                  // callback ref is preferable to the autoFocus attribute.
                  ref={(element) => element?.focus()}
                  value={renameDraft}
                  aria-label={`Rename ${view.name}`}
                  onChange={(event) => setRenameDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      commitRename();
                    }

                    if (event.key === "Escape") {
                      setRenamingId(null);
                    }
                  }}
                />
              ) : (
                <Button
                  plain
                  subtle
                  style={viewButtonStyle}
                  aria-pressed={view.id === activeViewId}
                  onClick={() => {
                    onSelect(view);
                    close();
                  }}
                >
                  {view.name}
                </Button>
              )}

              {onRename ? (
                renamingId === view.id ? (
                  <Button
                    plain
                    subtle
                    aria-label="Confirm rename"
                    IconPrefix={IconMinor.Check}
                    onClick={commitRename}
                  />
                ) : (
                  <Button
                    plain
                    subtle
                    aria-label={`Rename ${view.name}`}
                    IconPrefix={IconMinor.Pen}
                    onClick={() => startRename(view)}
                  />
                )
              ) : null}

              {onDelete ? (
                <Button
                  plain
                  subtle
                  aria-label={`Delete ${view.name}`}
                  IconPrefix={IconMinor.TrashCan}
                  onClick={() => onDelete(view.id)}
                />
              ) : null}
            </ViewRow>
          ))}
        </ViewList>
      )}

      {onSave ? (
        <SaveRow>
          <InputField
            value={draftName}
            placeholder={savePlaceholder}
            aria-label="New view name"
            onChange={(event) => setDraftName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleSave();
              }
            }}
          />
          <Button
            size="small"
            variant="primary"
            disabled={!draftName.trim()}
            onClick={handleSave}
          >
            Save
          </Button>
        </SaveRow>
      ) : null}

      {onReset ? (
        <Button
          plain
          subtle
          onClick={() => {
            onReset();
            close();
          }}
        >
          Reset to default
        </Button>
      ) : null}
    </Panel>
  );

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button
          variant="outline"
          size="small"
          disabled={disabled}
          IconPrefix={IconMinor.Bookmark}
        >
          {views.length > 0 ? `${label} (${views.length})` : label}
        </Button>
      }
      content={content}
      placement="bottom-start"
      offset={4}
      aria-label="Saved views"
      className={className}
    />
  );
}
