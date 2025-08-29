import React, { useEffect, useState } from 'react';
import { Box } from '@mui/system';
// LOCAL
import { BasicTable, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader, SessionBoxTabPanel, StyledTab, StyledTabs, Dropdown, StatusChip, TYDateRangePicker, LocationSelector } from '../../components';
import { useEcommerceOrder, useUser } from '../../features';
import { useLocation, useNavigate } from 'react-router-dom';
import { formatVal } from '../../utils/string';
import dayjs from 'dayjs';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Tooltip from '@mui/material/Tooltip';

const EcommerceOrderLists = () => {
      const { hasPermission } = useUser();
      const {
            //data
            ecommerceOrder,
            statusFilter,
            searchTerm,
            startDate,
            endDate,
            region_id,
            errorMsg,
            isLoading,
            isError,
            currentPage,
            rowsPerPage,
            totalRows,
            // apiAction,

            // action
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm,
            changeStartDate,
            changeEndDate,
            changeRegionCodeFilter,
            changeStatusFilter,
            fetchEcommerceOrderList,
      } = useEcommerceOrder();

      const [tab, setTab] = useState(0);
      const location = useLocation();
      const hash = location.hash;
      const path = location.pathname;
      const [refreshFlag, setRefreshFlag] = useState(false);
      const navigate = useNavigate();

      const columns = [
            { id: 'order_id', label: 'Order Id', minWidth: 100 },
            { id: 'created_at', label: 'Date', minWidth: 100 },
            { id: 'user_name', label: 'Account Name', minWidth: 100 },
            { id: 'region_mm_name', label: 'Ordered Region', minWidth: 100 },
            { id: 'customer_name', label: 'Customer Name', minWidth: 100 },
            { id: 'customer_phone', label: 'Customer Ph', minWidth: 100 },
            { id: 'net_total', label: 'Total', minWidth: 100 },
            { id: 'status_chip', label: 'Status', minWidth: 100 },
            { id: 'actions', label: 'Actions', minWidth: 100 },
      ];

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      function handleChangeTab(tabValue) {
            if (tab !== (tabValue === 'open' ? 0 : 1)) {
                navigate(`${path}#${tabValue}`);
                changeStatusFilter(tabValue);
            }
        }
        

      function handleOnDateRangeChange (value) {
            if(value) {
                  changeStartDate(dayjs(value[0]).format("YYYY-MM-DD"))
                  changeEndDate(dayjs(value[1]).format("YYYY-MM-DD"))
            }
            else {
                  changeStartDate(null)
                  changeEndDate(null)
            }
      }

      function handleLocationSelected (val) {
            changeRegionCodeFilter(val.region?.id ?? '');
      }

      const createData = (data = []) => {
            return data.map((item) => {
                  return {
                        ...item,
                        net_total: formatVal(item?.net_total, "number") ?? "-",
                        customer_name: item?.customer_name ?? "-",
                        customer_phone: item?.customer_phone ?? "-",
                        created_at: item?.created_at ? formatVal(item.created_at, "date") : "-",
                        status_chip: <StatusChip type={`${item.status === 'submitted' ? 'submitted' :
                              item.status === 'confirm' ? 'confirm' :
                                    item.status === 'readyToDeliver' ? 'readyToDeliver' :
                                          item.status === 'delivering' ? 'delivering' :
                                                item.status === 'complete' ? 'complete' : 'default'}`}
                              text={item.status}
                        />,
                        actions: <Tooltip title="Detail">
                              <VisibilityIcon onClick={() => navigate(`/ecommerce-orders/${item._id}`, { state: { name: item.order_id, productList: item?.product_list_data, hash: hash } })} />
                        </Tooltip>
                  };
            });
      };

      useEffect(() => {
            const tabMap = {
                '#open': 'open',
                '#closed': 'closed',
            };
            const selectedTab = tabMap[hash] || 'open'; // Default to 'open' if no hash
            setTab(selectedTab === 'open' ? 0 : 1);
        
            if (statusFilter !== selectedTab) {
                changeStatusFilter(selectedTab);
            }
        
            changeCurrentPage(0);
        }, [hash]);

      useEffect(() => {
            if (!statusFilter) return; // Ensure statusFilter is set before fetching
            fetchEcommerceOrderList();
        }, [currentPage, rowsPerPage, searchTerm, refreshFlag, statusFilter, startDate, endDate, region_id]);

      return (
            hasPermission('viewEcommerceOrderList') &&
            <SessionBox>
                  <SessionBoxTabPanel>
                        <StyledTabs value={tab}>
                              <StyledTab
                                    id={0}
                                    label="Open"
                                    onClick={() => handleChangeTab('open')}
                              />
                              <StyledTab
                                    id={0}
                                    label="Closed"
                                    onClick={() => handleChangeTab('closed')}
                              />
                        </StyledTabs>
                  </SessionBoxTabPanel>

                  <SessionBoxHeader>
                        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                              <SearchBox
                                    placeholder='Search by Customer name and phone no'
                                    changedSearchTerm={changeSearchTerm}
                                    sx={{ width: 300 }}
                              />

                              <Dropdown
                                    sx={{ minWidth: '200px' }}
                                    placeholder="Filter by status"
                                    dataSource={[
                                          { label: 'Submitted', status: 'submitted' },
                                          { label: 'Confirm', status: 'confirm' },
                                          { label: 'ReadyToDeliver', status: 'readyToDeliver' },
                                          { label: 'Delivering', status: 'delivering' },
                                          { label: 'Complete', status: 'complete' },
                                          { label: 'Cancel', status: 'cancel' },
                                    ]}
                                    selectedOption={(option) => changeStatusFilter(option?.status ?? '')}
                              />
                              <LocationSelector option={1} selectedlocation={(val) => handleLocationSelected(val)}/>
                              
                              <TYDateRangePicker editable={false} placeholder={"Select Date Range"} onChange={handleOnDateRangeChange}/>
                        </Box>
                  </SessionBoxHeader>

                  <SessionBoxContent>
                        {/* TABLE */}
                        <BasicTable
                              isError={isError}
                              isLoading={isLoading}
                              errorMsg={errorMsg}
                              onError={() => handleOnError()}
                              columnsConfig={columns}
                              rowData={createData(ecommerceOrder)}
                              rowsPerPage={rowsPerPage}
                              page={currentPage}
                              totalRow={totalRows}
                              handleChangePage={changeCurrentPage}
                              handleChangeRowsPerPage={changeRowsPerPage}
                              handleOnRowClick={() => {}} />
                  </SessionBoxContent>

            </SessionBox>
      )
}

export default EcommerceOrderLists;