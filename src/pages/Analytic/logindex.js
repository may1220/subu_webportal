import React from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../layouts/_page";

const AnalyticsLog = () => {
      return(
            <PageLayout 
                  title="Analytics Logs" 
            >
                  <Outlet />
            </PageLayout>
      )          
}

export default AnalyticsLog;