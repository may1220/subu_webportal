import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const FundingHandoverPage = () => {

      return (
            <>
                  <PageLayout title="Funding Transfer" isLoading={false}>
                        <Outlet />
                  </PageLayout>
            </>

      )
}

export default FundingHandoverPage;