import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const CatelogPage = () => {

    return (
        <>
            <PageLayout title="Product List" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default CatelogPage;