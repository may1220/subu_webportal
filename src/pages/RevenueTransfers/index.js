import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const RevenueTransfersPage = () => {

    return (
        <>
            <PageLayout title="Revenue Transfers" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default RevenueTransfersPage;