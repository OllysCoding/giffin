import { Suspense } from "react";
import { App, Button, Form, Input, Typography } from "antd";
import { useAppInitialization } from "../../hooks/useInitialization.js";
import { useRequireInitialization } from "../../hooks/useRequireInitialization.js";
import { InitializeType } from "@giffin/common/schemas/initialize";
import { Loading } from "../../components/Loading.js";

const Setup: React.FC = () => {
  useRequireInitialization({ require: "not-to-be-initialized" });

  const { message } = App.useApp();

  const { initialize, isInitializing } = useAppInitialization();

  const [form] = Form.useForm<InitializeType>();

  const onFinish = async (data: InitializeType) => {
    try {
      await initialize(data);
      message.success("Bumpgen has been set up!");
    } catch (err) {
      console.error(err);
      message.error("Something went wrong when trying to set up bumpgen");
    }
  };

  return (
    <>
      <Typography.Title level={2}>Setup Bumpgen</Typography.Title>
      <Form
        disabled={isInitializing}
        form={form}
        name="setup"
        layout="vertical"
        requiredMark="optional"
        onFinish={onFinish}
        style={{ maxWidth: 400, width: 400 }}
      >
        <Form.Item<InitializeType>
          label="Jellyfin Server URL"
          name="jellyfinUrl"
          tooltip="URL to your jellyfin server. Everything before /web if you visit it in your browser"
          rules={[
            {
              required: true,
              message: "Please provide the URL to your Jellyfin server",
            },
            { type: "url" },
          ]}
        >
          <Input placeholder="e.g 'https://jellyfin.your-domain.com/'" />
        </Form.Item>
        <Form.Item<InitializeType>
          label="Jellyfin API Key"
          name="jellyfinApiKey"
          tooltip="API key created in your Jellyfin server's admin dashboard"
          rules={[{ required: true }]}
        >
          <Input placeholder="e.g 'en'" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">
            Set up
          </Button>
        </Form.Item>
      </Form>
    </>
  );
};

export const SetupWithSuspense: React.FC = () => {
  return (
    <Suspense fallback={<Loading />}>
      <Setup />
    </Suspense>
  );
};
