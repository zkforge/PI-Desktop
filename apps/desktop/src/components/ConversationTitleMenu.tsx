import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AnchoredMenu } from "./settings/AnchoredMenu";
import { IconChevronDown } from "./icons";
import { Button } from "./ui";

/** A compact entry to the existing inline title editor. */
export function ConversationTitleMenu({ title, onRename }: { title: string; onRename: () => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const label = t("session.renameAction", { title });
  return (
    <AnchoredMenu
      open={open}
      onClose={() => setOpen(false)}
      label={label}
      role="menu"
      className="ct-title-menu"
      menuClassName="settings-menu-select-menu"
      trigger={(ref) => (
        <Button ref={ref} type="button" variant="ghost" className="ct-title-trigger"
          aria-label={label} aria-haspopup="menu" aria-expanded={open}
          onClick={() => setOpen(!open)}>
          <span>{title}</span><IconChevronDown size={16} aria-hidden />
        </Button>
      )}
    >
      <Button type="button" variant="ghost" role="menuitem" onClick={() => {
        setOpen(false);
        onRename();
      }}>{t("nav.renameTask")}</Button>
    </AnchoredMenu>
  );
}
