import React from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../layouts/_page";

const AppVersion = () => {
      return(
            <PageLayout 
                  title="Action Logs" 
            >
                  <Outlet />
            </PageLayout>
      )          
}

export default AppVersion;