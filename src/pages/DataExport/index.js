import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const DataExportPage = () => {
    return (
        <>
            <PageLayout title="Data Export" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>
    )
}

export default DataExportPage;