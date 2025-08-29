import React, { } from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../layouts/_page";

const Shop = () => {
      return (
            <PageLayout title="Shops">
                  <Outlet />
            </PageLayout>
      )
}

export default Shop;