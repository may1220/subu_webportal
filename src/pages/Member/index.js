import React, { } from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../layouts/_page";

const Member = () => {
      return(
            <PageLayout 
                  title="Members"
            >
                  <Outlet />
            </PageLayout>
      )           
}

export default Member;