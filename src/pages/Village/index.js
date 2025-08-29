import React from 'react';
import { Outlet } from 'react-router-dom';
// LOCAL
import PageLayout from '../../layouts/_page';

const VillagePage = () => {

      return (
            <PageLayout title='Village'>
                  <Outlet />
            </PageLayout>
      )
}

export default VillagePage;
