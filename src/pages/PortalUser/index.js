import React, {  } from "react";
import PageLayout from "../../layouts/_page";
import { Outlet } from "react-router";

const PortalUserPage = () => {

      return (
            <PageLayout title="Portal User">
                  <Outlet />
            </PageLayout>
      )
}

export default PortalUserPage;