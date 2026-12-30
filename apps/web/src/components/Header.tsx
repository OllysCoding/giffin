import { GithubOutlined } from "@ant-design/icons";

import { Layout, Typography } from "antd";

export const Header: React.FC = () => (
  <Layout.Header
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    }}
  >
    <Typography.Title style={{ color: "#ffffff", marginBottom: 4 }}>
      giffin
    </Typography.Title>
    <a href={"https://github.com/ollyscoding/giffin"} style={{ lineHeight: 2 }}>
      <GithubOutlined style={{ fontSize: "30px" }} />
    </a>
  </Layout.Header>
);
