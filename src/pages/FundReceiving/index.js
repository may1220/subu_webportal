import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const FundingReceivingPage = () => {

      return (
            <>
                  <PageLayout title="Funding Contract" isLoading={false}>
                        <Outlet />
                  </PageLayout>
            </>

      )
}
export default FundingReceivingPage;