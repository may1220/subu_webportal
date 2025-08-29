import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const ArticlePage = () => {
  return (
    <>
      <PageLayout title="Article" isLoading={false}>
        <Outlet />
      </PageLayout>
    </>
  );
};

export default ArticlePage;
