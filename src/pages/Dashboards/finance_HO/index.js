import React, { } from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../../layouts/_page";

const FinanceHODashboard = () => {
     return(
           <PageLayout title="Finance HeadOffice Dashboard">
                  <Outlet />
           </PageLayout>
     )           
}

export default FinanceHODashboard;