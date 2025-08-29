import React from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../layouts/_page";

const AnalyticsReport = () => {
      return(
            <PageLayout 
                  title="Analytics Reports" 
            >
                  <Outlet />
            </PageLayout>
      )          
}

export default AnalyticsReport;