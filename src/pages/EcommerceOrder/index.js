import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const EcommerceOrderPage = () => {
  return (
    <>
      <PageLayout title="E-commerce Orders" isLoading={false}>
        <Outlet />
      </PageLayout>
    </>
  );
};

export default EcommerceOrderPage;
