import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const FundAllocationPage = () => {

    return (
        <>
            <PageLayout title="Fund Allocation" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default FundAllocationPage;