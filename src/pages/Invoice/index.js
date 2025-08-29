import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const InvoicePage = () => {

    return (
        <>
            <PageLayout title="Invoice" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default InvoicePage;