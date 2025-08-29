import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const LoanPage = () => {

      return (
            <>
                  <PageLayout title="Loan" isLoading={false}>
                        <Outlet />
                  </PageLayout>
            </>

      )
}

export default LoanPage;