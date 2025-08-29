import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const DonorPage = () => {
    return (
        <>
            <PageLayout title="Donor" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default DonorPage;