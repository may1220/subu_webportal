import React from 'react';
import { Button, TextField } from '@mui/material';
import { Box } from '@mui/system';
// LOCAL
import { BasicTable, LocationSelector, StyledTab, StyledTabs } from '../../components';
import SessionBox from '../../components/SessionBox';
import PageLayout from '../../layouts/_page';
import SampleDetailView from './SampleDetail';
import { useNoti } from '../../providers';


const columns = [
      { id: 'name', label: 'Name', minWidth: 170 },
      { id: 'code', label: 'ISO\u00a0Code', minWidth: 100 },
      {
            id: 'population',
            label: 'Population',
            minWidth: 170,
            align: 'right',
            format: (value) => value.toLocaleString('en-US'),
      },
      {
            id: 'size',
            label: 'Size\u00a0(km\u00b2)',
            minWidth: 170,
            align: 'right',
            format: (value) => value.toLocaleString('en-US'),
      },
      {
            id: 'density',
            label: 'Density',
            minWidth: 170,
            align: 'right',
            format: (value) => value.toFixed(2),
      },
];
function createData(name, code, population, size) {
      const density = population / size;
      return { name, code, population, size, density };
}
const rows = [
      createData('India', 'IN', 1324171354, 3287263),
      createData('China', 'CN', 1403500365, 9596961),
      createData('Italy', 'IT', 60483973, 301340),
      createData('United States', 'US', 327167434, 9833520),
      createData('Canada', 'CA', 37602103, 9984670),
      createData('Australia', 'AU', 25475400, 7692024),
      createData('Germany', 'DE', 83019200, 357578),
      createData('Ireland', 'IE', 4857000, 70273),
      createData('Mexico', 'MX', 126577691, 1972550),
      createData('Japan', 'JP', 126317000, 377973),
      createData('France', 'FR', 67022000, 640679),
      createData('United Kingdom', 'GB', 67545757, 242495),
      createData('Russia', 'RU', 146793744, 17098246),
      createData('Nigeria', 'NG', 200962417, 923768),
      createData('Brazil', 'BR', 210147125, 8515767),
];

const SamplePage = () => {
      const [open, setOpen] = React.useState(false);
      const [page, setPage] = React.useState(0);
      const [rowsPerPage, setRowPerPage] = React.useState(10);
      const { showNoti } = useNoti();


      const handleOnRowClick = () => {
            setOpen(true);
      };
      const handleOnClose = () => {
            setOpen(false);
      };

      return (
            <PageLayout
                  title='Sample'
                  isLoading={false}
                  tabs={
                        <StyledTabs value={1}>
                              <StyledTab label='Active' />
                              <StyledTab label='Inactive' />
                        </StyledTabs>
                  }>
                  <SessionBox title={'Sample List'} >
                        {/* TOOL BAR */}
                        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', width: '100%', }} whiteSpace={2}>
                              <TextField size='small' placeholder='Search by phone number' sx={{ width: 300, mr: 2 }} />
                              <LocationSelector option={3} selectedlocation={(v) => console.log(v)} />
                              <Box sx={{ flexGrow: 1 }} />
                              <Button variant='contained' onClick={() => showNoti('Hello World!', 'success')} >Create</Button>
                        </Box>

                        {/* TABLE */}
                        <BasicTable
                              isError={false}
                              isLoading={false}
                              errorMsg={''}
                              onError={() => console.log('to handle the error')}
                              columnsConfig={columns}
                              rowData={rows}
                              rowsPerPage={rowsPerPage}
                              page={page}
                              totalRow={rows.length}
                              handleChangePage={(num) => setPage(num)}
                              handleChangeRowsPerPage={(num) => setRowPerPage(num)}
                              handleOnRowClick={handleOnRowClick} />

                        {/* DETAIL DIALOG BOX */}
                        <SampleDetailView open={open} onClose={handleOnClose} />

                  </SessionBox>
            </PageLayout>
      )
}

export default SamplePage;
