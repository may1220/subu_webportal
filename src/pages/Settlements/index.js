import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const SettlementPage = () => {

    return (
        <>
            <PageLayout title="Settlement" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default SettlementPage;