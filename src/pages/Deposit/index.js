import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const DepositPage = () => {

    return (
        <>
            <PageLayout title="Deposit" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default DepositPage;