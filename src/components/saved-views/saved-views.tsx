import { IconMinor } from "components/icon";
import { InputField } from "components/input-field";
import { Button } from "components/molecules/button";
import { Popover } from "components/popover";
import { Body, Label } from "components/typography";
import { Focus, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap } from "foundation/spacing";
import { ReactElement, useCallback, useRef, useState } from "react";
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
  max-height: ${Gap.xxl};
  overflow-y: auto;
`;

const ViewRow = styled.div<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border-radius: ${Radii.sm};
  background: ${({ $active }) =>
    $active ? Surface.Selected.Soft : "transparent"};

  /* Visible keyboard focus inside the row (the row itself isn't
     focusable, so the ring must come from its controls). */
  &:focus-within {
    outline: 2px solid ${Focus.Default};
    outline-offset: -2px;
  }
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
  // Guards the blur-commit against Escape/Enter handling in the same
  // tick, where the renamingId state update hasn't flushed yet.
  const renameCancelledRef = useRef(false);
  const renameCommittedRef = useRef(false);

  const close = useCallback(() => {
    setOpen(false);
    setRenamingId(null);
    setDraftName("");
  }, []);

  const handleSave = useCallback(() => {
    if (!onSave || !draftName.trim()) {
      return;
    }

    onSave(draftName.trim());
    setDraftName("");
  }, [draftName, onSave]);

  const startRename = useCallback((view: SavedView<TState>) => {
    renameCancelledRef.current = false;
    renameCommittedRef.current = false;
    setRenamingId(view.id);
    setRenameDraft(view.name);
  }, []);

  const commitRename = useCallback(() => {
    if (renameCommittedRef.current || renameCancelledRef.current) {
      return;
    }
    renameCommittedRef.current = true;

    if (renamingId && onRename) {
      onRename(renamingId, renameDraft.trim() || renameDraft);
    }

    setRenamingId(null);
  }, [onRename, renameDraft, renamingId]);

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      // Closing discards an in-progress rename (Escape/outside-click
      // close the popover, unmounting the input and firing blur —
      // flag first so that blur can't commit the draft).
      renameCancelledRef.current = true;
      setRenamingId(null);
      setDraftName("");
    }
  }, []);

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
                      event.preventDefault();
                      commitRename();
                    }

                    if (event.key === "Escape") {
                      // Cancel: flag it synchronously so the blur that
                      // follows can't commit the draft. (With Popover's
                      // default closeOnEscape, Escape is stopped at the
                      // document capture phase and closes the popover
                      // instead — handleOpenChange flags cancellation
                      // there too.)
                      event.preventDefault();
                      renameCancelledRef.current = true;
                      setRenamingId(null);
                    }
                  }}
                  onBlur={() => {
                    if (renamingId === view.id) {
                      commitRename();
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
                event.preventDefault();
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
      onOpenChange={handleOpenChange}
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
