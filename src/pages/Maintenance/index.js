import React from "react";
import { Outlet } from "react-router";
import PageLayout from "../../layouts/_page";

const MaintenancePage = () => {

      return (
            <>
                  <PageLayout title="Maintenance" isLoading={false}>
                        <Outlet />
                  </PageLayout>
            </>

      )
}

export default MaintenancePage;