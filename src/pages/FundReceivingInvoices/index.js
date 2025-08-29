import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const FundReceivingInvoicesPage = () => {

    return (
        <>
            <PageLayout title="Fund Receiving Invoices" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default FundReceivingInvoicesPage;