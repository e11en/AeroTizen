import { House, LayoutGrid, Settings } from "lucide-preact";

import { useStore, useStoreSelector } from "../../../shared/hooks/useStore";
import { useTranslation } from "../../../shared/i18n/useTranslation";
import { Icon } from "../../../shared/icons/Icon/Icon";
import { HeaderStatus } from "../../../status/HeaderStatus/HeaderStatus";
import { NetworkStatus } from "../../../status/NetworkStatus/NetworkStatus";
import type { HomeEnvironment } from "../../types";
import { HeaderFocusIndicator } from "../HeaderFocusIndicator/HeaderFocusIndicator";
import { HomeControl } from "../HomeControl/HomeControl";

import styles from "./HomeHeader.module.css";

export const HomeHeader = ({ env }: { env: HomeEnvironment }) => {
  const { t } = useTranslation();
  const page = useStoreSelector(env.state, (state) => state.page);
  const active = useStoreSelector(env.state, (state) => state.active);
  const { unread } = useStore(env.updates);
  const settings = useStore(env.settings);
  const settingsTitle = t(unread ? "settings.about.homeNotice" : "common.settings");
  return (
    <header
      class={styles.header}
      data-home-header
      data-expanded={settings.clockLayout === "custom" ? "true" : "false"}
      data-clock-position={settings.clockPosition}
      aria-hidden={!active}
    >
      <div class={styles.shortcuts} data-header-shortcuts>
        <HeaderFocusIndicator key={settings.clockPosition} env={env} theme={settings.theme} />
        <HomeControl
          env={env}
          id="gear"
          controlKey="gear"
          className={styles.shortcut}
          preserveSelection
          title={settingsTitle}
        >
          <Icon icon={Settings} />
          {unread && <span class={styles.notice} data-home-update-notice aria-hidden="true" />}
        </HomeControl>
        <HomeControl
          env={env}
          id="samsung-home-shortcut"
          controlKey="samsung-home-shortcut"
          className={styles.shortcut + " " + styles.nativeShortcut}
          title={t("common.samsungHome")}
        >
          <Icon icon={House} />
        </HomeControl>
        <HomeControl
          env={env}
          id="apps-toggle"
          controlKey="apps-toggle"
          className={styles.shortcut}
          title={t(page === "apps" ? "home.home" : "home.allApps")}
          pressed={page === "apps"}
        >
          <Icon icon={LayoutGrid} />
        </HomeControl>
        <NetworkStatus status={env.status} />
      </div>
      <HeaderStatus settings={env.settings} status={env.status} clock={env.runtime.clock} />
    </header>
  );
};
