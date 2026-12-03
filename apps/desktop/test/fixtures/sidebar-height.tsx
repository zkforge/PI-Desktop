import { useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { CollapsedTitlebarActions } from "../../src/features/app/chrome";
import { SIDEBAR_WIDTH_DEFAULT } from "../../src/lib/sidebar-preferences";
import { Sidebar } from "../../src/components/Sidebar";
import { useAppStore } from "../../src/stores/app-store";
import "../../src/styles/globals.css";

async function renderSidebar() {
  await i18n.use(initReactI18next).init({
    lng: "en",
    resources: { en: { translation: { nav: { recentSessions: "Recent sessions" } } } },
  });

  const projectPath = "/fixture/project";
  const calls: string[] = [];
  const sessions = Array.from({ length: 19 }, (_, index) => {
    const date = new Date(Date.UTC(2026, 0, 1, 0, 19 - index)).toISOString();
    return {
      id: `session-${index}`,
      title: `Session ${index}`,
      projectPath: index < 14 ? projectPath : "/fixture/other",
      messageCount: 2,
      createdAt: date,
      updatedAt: date,
    };
  });
  useAppStore.setState({
    page: "chat",
    sessions,
    openProjectPaths: [projectPath],
    sessionMeta: { "session-0": { pinned: true } },
    prefetchSession: async () => {},
    selectSession: async (id) => { calls.push(id); },
  });
  function Shell() {
    const [collapsed, setCollapsed] = useState(false);
    const [home, setHome] = useState(true);
    const [width, setWidth] = useState(SIDEBAR_WIDTH_DEFAULT);
    const toggle = () => setCollapsed((value) => !value);
    return <div className="app-shell">
      <div className="app-shell-body">
        {collapsed ? <div className="main-titlebar"><div className="main-titlebar-left"><CollapsedTitlebarActions
          onToggleSidebar={toggle} onNewTask={() => setHome(true)} sidebarToggleShortcut=""
        /></div></div> : <Sidebar
          sidebarWidth={width}
          sidebarToggleShortcut=""
          onToggleSidebar={toggle}
          onNewTask={() => { setHome(true); useAppStore.setState({ activeSessionId: null, page: "chat" }); }}
          onWidthChange={setWidth}
          onWidthCommit={setWidth}
          onResizeCollapse={toggle}
        />}
        {/* ChatSurface's existing marker is the presentation contract; no second
            empty-session predicate belongs in the navigation component. */}
        {home && <div data-testid="home-empty" />}
        <button data-fixture="conversation" onClick={() => {
          setHome(false);
          useAppStore.setState({ activeSessionId: "session-1" });
        }}>Conversation</button>
      </div>
    </div>;
  }
  const root = createRoot(document.getElementById("root")!);
  flushSync(() => root.render(<Shell />));
  return {
    calls,
    showMorePins() {
      const pins = [sessions[0], ...sessions.slice(-6)];
      useAppStore.setState({
        sessionMeta: Object.fromEntries(pins.map(({ id }) => [id, { pinned: true }])),
      });
    },
  };
}

Object.assign(window, { sidebarProbe: renderSidebar() });
