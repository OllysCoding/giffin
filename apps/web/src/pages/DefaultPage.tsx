// Copyright (c) 2026 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { Layout, theme } from "antd";
import React from "react";
import { Header } from "../components/Header.js";
import { Outlet } from "react-router";
import { SuspenseErrorBoundary } from "../components/ErrorBoundary.js";
import { Footer } from "../components/Footer.js";

export const DefaultPage: React.FC = () => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header />
      <Layout style={{ padding: "24px 24px" }}>
        <Layout.Content
          style={{
            padding: 24,
            margin: 0,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <SuspenseErrorBoundary>
            <Outlet />
          </SuspenseErrorBoundary>
        </Layout.Content>
        <Footer />
      </Layout>
    </Layout>
  );
};
