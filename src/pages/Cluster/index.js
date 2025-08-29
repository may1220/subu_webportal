import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const ClusterPage = () => {
    return (
        <>
            <PageLayout title="Cluster" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default ClusterPage;