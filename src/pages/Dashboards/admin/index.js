import React, { } from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../../layouts/_page";

const AdminDashboard = () => {
     return(
           <PageLayout title="Admin Dashboard">
                  <Outlet />
           </PageLayout>
     )           
}

export default AdminDashboard;