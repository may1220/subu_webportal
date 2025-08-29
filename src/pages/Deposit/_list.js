import React, { useState } from 'react';
import { Box } from '@mui/system';
// LOCAL
import { 
      BasicTable, LocationSelector, SearchBox, 
      SessionBox, SessionBoxContent, SessionBoxHeader, 
      StatusChip, TYDateRangePicker, SessionBoxTabPanel,
      StyledTabs, StyledTab, LoadingButton } from '../../components';
      
import { useDeposit, useMetaData, useUser } from '../../features';
import dayjs from 'dayjs';

import CreateDepositDialog from './_create';
import { useNavigate } from 'react-router-dom';
import { formatVal } from '../../utils/string';

const DepositListView = () => {
      const { hasPermission } = useUser();

      const {
            //status
            deposits,
            errorMsg,
            isLoading,
            isError,
            searchTerm,
            regionCodeFilter,
            townshipCodeFilter,
            villageTractCodeFilter,
            dueDateFilter,
            currentPage,
            rowsPerPage,
            totalRows,
            start_date,
            end_date,
            apiAction,

            //actions
            fetchDepositList,
            changeSearchTerm,
            changeCurrentPage,
            changeRowsPerPage,
            changeStartDate,
            changeEndDate,
            changeRegionCodeFilter,
            changeTownshipCodeFilter,
            changeVillageTractCodeFilter,
            changeDueDateFilter,
            exportDepositData
      } = useDeposit();

      const { refreshMetaData } = useMetaData();

      const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
      const [refreshFlag, setRefreshFlag] = React.useState(false);
      const [tab, setTab] = React.useState(0);
      const navigate = useNavigate();

      const hash = location.hash;
      const path = location.pathname;

      function handleOnRowClick(data) {
            if (!hasPermission('viewDepositDetail')) return;

            navigate(data._id, { state: { name: data.deposit_id } })
      }

      function handleOnSwitchTab(status) {
            navigate(path + `#${status}`);
            changeDueDateFilter(status);
      }


      const handleLocationSelected = (location) => {
            changeRegionCodeFilter(location.region?.id ?? '');
            changeTownshipCodeFilter(location.township?.id ?? '');
            changeVillageTractCodeFilter(location.villageTract?.id ?? '');
      };

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      function handleOnChange(x) {
            // 2023-04-20 format 
            if (x) {
                  changeStartDate(dayjs(x[0]).format('YYYY-MM-DD'))
                  changeEndDate(dayjs(x[1]).format('YYYY-MM-DD'))
            } else {
                  changeStartDate(null)
                  changeEndDate(null)
            }
      }

      const columns = [
            { id: 'deposit_id', label: 'Deposit ID', minWidth: 100 },
            { id: 'mm_committee_name', label: 'Village Name(MM)', minWidth: 100 },
            { id: 'phone_number', label: 'Phone No', minWidth: 100 },
            { id: 'cash_amount', label: 'Deposit Cash Amount', minWidth: 100 },
            { id: 'credit_point', label: 'Credit Point Amount', minWidth: 100 },
            { id: 'mm_office_name', label: 'Connected Office', minWidth: 100 },
            { id: 'status_chip', label: 'Status', minWidth: 100 },
            { id: 'deposit_date', label: 'Deposit Date/Time', minWidth: 100 },
            { id: 'created_by', label: 'Created By', minWidth: 100 },
      ];

      const createData = (data = []) => {
            return data.map(item => {
                  return {
                        ...item,
                        cash_amount: formatVal(item.cash_amount, 'number'),
                        credit_point: formatVal(item.credit_point, 'number'),
                        village_location: item.mm_committee_name + ", " + item.mm_township_name + ", " + item.mm_region_name + " .",
                        deposit_date: formatVal(item.deposit_date, 'date'),
                        status_chip: <StatusChip type={`${item.status == 'completed' ? 'success' : 'warning'}`} text={item.status} />,
                  }
            })
      }

      React.useEffect(() => {
            fetchDepositList();
      }, [currentPage, rowsPerPage, searchTerm, regionCodeFilter, townshipCodeFilter, villageTractCodeFilter, start_date, end_date, refreshFlag, dueDateFilter]);

      React.useEffect(() => {
            changeCurrentPage(0);
            refreshMetaData(['office']);
      }, []);

      React.useEffect(() => {
            if (hash == '#all') {
                  setTab(0);
                  changeDueDateFilter('all');
            } else if (hash == '#upcoming') {
                  setTab(1);
                  changeDueDateFilter('upcoming');
            } else if (hash == '#overdue') {
                  setTab(2);
                  changeDueDateFilter('overdue')
            } else {
                  setTab(0);
                  changeDueDateFilter('active');
            }
            changeCurrentPage(0);
      }, [hash]);

      const onExport = async () => {
            try {
              if(!hasPermission('exportCSV')) return; 
            await exportDepositData(regionCodeFilter, townshipCodeFilter, villageTractCodeFilter, start_date, end_date);
            } catch (err) {
                 console.error(err)
            }
      }

      return (
            hasPermission('viewDepositList') &&
            <SessionBox>
                  <SessionBoxTabPanel>
                        <StyledTabs value={tab}>
                              <StyledTab
                                    label='All'
                                    id={0}
                                    onClick={() => handleOnSwitchTab('all')} />
                              <StyledTab
                                    label='Upcoming'
                                    id={1}
                                    onClick={() => handleOnSwitchTab('upcoming')} />
                              <StyledTab
                                    label='Overdue'
                                    id={2}
                                    onClick={() => handleOnSwitchTab('overdue')} />
                        </StyledTabs>
                  </SessionBoxTabPanel>
                  <CreateDepositDialog isOpen={isCreateDialogOpen} handleClose={() => setIsCreateDialogOpen(false)} />

                  <SessionBoxHeader>
                        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                              <SearchBox
                                    placeholder='Search by Village name, phone or phone no'
                                    changedSearchTerm={changeSearchTerm}
                                    sx={{ width: 300 }} />
                              <LocationSelector
                                    selectedlocation={(val) => handleLocationSelected(val)}
                                    option={3} />
                              <TYDateRangePicker editable={false} placeholder="Select Date Range" onChange={handleOnChange} style={{ margin: '12px 0px' }} />
                        </Box>
                        {/* <Button variant="contained" color="primary" onClick={() => setIsCreateDialogOpen(true)}>Create</Button> */}
                        {
                          hasPermission('exportCSV') &&
                          <LoadingButton
                              isLoading={apiAction.isLoading}
                              label="Export"
                              onClick={() => onExport()}
                              loadingIconSize={20}
                              disabled={!regionCodeFilter && !start_date && !end_date}
                          />
                        }
                  </SessionBoxHeader>

                  <SessionBoxContent>
                        {/* TABLE */}
                        <BasicTable
                              isError={isError}
                              isLoading={isLoading}
                              errorMsg={errorMsg}
                              onError={() => handleOnError()}
                              columnsConfig={columns}
                              rowData={createData(deposits)}
                              rowsPerPage={rowsPerPage}
                              page={currentPage}
                              totalRow={totalRows}
                              handleChangePage={changeCurrentPage}
                              handleChangeRowsPerPage={changeRowsPerPage}
                              handleOnRowClick={handleOnRowClick} />
                  </SessionBoxContent>

            </SessionBox>
      )
}

export default DepositListView;
