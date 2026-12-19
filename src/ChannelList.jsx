import { ActionIcon, Button, Group, Menu, Paper, ScrollArea, Stack, Title } from "@mantine/core";
import { useTranslation } from "react-i18next";

import { useChatStore } from "./appStores.js";

const ChannelMenu = ({ channel }) => {
  const { t } = useTranslation();
  const openDialog = useChatStore((state) => state.openDialog);

  return (
    <Menu position="bottom-end" shadow="md">
      <Menu.Target>
        <ActionIcon
          variant="subtle"
          aria-label={t("channels.manage")}
          aria-description={channel.name}
          title={t("channels.manage")}
          style={{ flexShrink: 0 }}
        >
          <span aria-hidden="true">⋮</span>
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item onClick={() => openDialog("rename", channel.id)}>{t("channels.rename")}</Menu.Item>
        <Menu.Item color="red" onClick={() => openDialog("remove", channel.id)}>{t("actions.remove")}</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
};

const ChannelList = ({ channels, activeChannelId }) => {
  const { t } = useTranslation();
  const openDialog = useChatStore((state) => state.openDialog);
  const selectChannel = useChatStore((state) => state.selectChannel);

  return (
    <Paper component="nav" aria-label={t("channels.list")} withBorder p="md" radius="md">
      <Group justify="space-between" mb="sm">
        <Title order={2} size="h4">{t("channels.list")}</Title>
        <ActionIcon
          variant="light"
          aria-label={t("channels.add")}
          title={t("channels.add")}
          onClick={() => openDialog("create")}
        >
          <span aria-hidden="true">+</span>
        </ActionIcon>
      </Group>
      <ScrollArea.Autosize mah={440} scrollbars="y" offsetScrollbars="present">
        <Stack gap="xs">
          {channels.map((channel) => (
            <Group key={channel.id} gap={4} wrap="nowrap">
              <Button
                justify="start"
                variant={channel.id === activeChannelId ? "light" : "subtle"}
                aria-pressed={channel.id === activeChannelId}
                title={t("channels.nameFormat", { name: channel.name })}
                onClick={() => selectChannel(channel.id)}
                flex={1}
                miw={0}
                styles={{ inner: { minWidth: 0 }, label: { display: "block", textOverflow: "ellipsis" } }}
              >
                {t("channels.nameFormat", { name: channel.name })}
              </Button>
              {channel.removable && <ChannelMenu channel={channel} />}
            </Group>
          ))}
        </Stack>
      </ScrollArea.Autosize>
    </Paper>
  );
};

export default ChannelList;
