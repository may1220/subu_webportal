import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const CategoryPage = () => {

    return (
        <>
            <PageLayout title="Product Category" isLoading={false}>
                <Outlet />
            </PageLayout>
        </>

    )
}

export default CategoryPage;