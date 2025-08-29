import React from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../layouts/_page";


const RegionPage = () => {
      return (
            <PageLayout title="Region">
                  <Outlet />
            </PageLayout>
      )
}

export default RegionPage;