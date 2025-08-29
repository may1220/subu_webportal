import React, { } from "react";
import PageLayout from "../../layouts/_page";
import { Outlet } from "react-router-dom";

const VillageTractPage = () => {
      return (
            <PageLayout title="Village Tracts" isLoading={false}>
                  <Outlet />
            </PageLayout>
      )
}

export default VillageTractPage;