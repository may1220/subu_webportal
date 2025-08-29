import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const OfficePage = () => {

    return (
        <>
            <PageLayout title="Office" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default OfficePage;