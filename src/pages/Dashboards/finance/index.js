import React, { } from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../../layouts/_page";

const FinanceDashboard = () => {
     return(
           <PageLayout title="Finance Dashboard">
                  <Outlet />
           </PageLayout>
     )           
}

export default FinanceDashboard;