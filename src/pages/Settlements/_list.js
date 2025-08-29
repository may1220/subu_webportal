import React from 'react';
import { Box } from '@mui/system';
// LOCAL
import { BasicTable, Dropdown, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader, StatusChip, TYDateRangePicker } from '../../components';
import { useSettlement, useUser } from '../../features';
import dayjs from 'dayjs';

import { useNavigate } from 'react-router-dom';
import { formatVal } from '../../utils/string';
import CreateSettlementDialog from '../Shop/__createSettlement';

const statusFilterValue = {
      Draft: 'draft',
      Pending: 'pending',
      ReadyToSettle: 'readytosettle',
      Completed: 'completed',
      Transfered: 'transfered'
}

const SettlementListView = () => {
      const { hasPermission } = useUser();
      const [refreshFlag, setRefreshFlag] = React.useState(false);
      const [dialogProps, setDialogProps] = React.useState({ shop: {}, isOpen: false, mode: 'view' });

      const {
            fetchSettlementList,
            changeSearchTerm,
            changeStartDate,
            changeEndDate,
            changeCurrentPage,
            changeRowsPerPage,
            changeStatusFilter,

            settlements,
            isLoading,
            isError,
            searchTerm, 
            regionCodeFilter,
            townshipCodeFilter,
            startDate,
            endDate,
            statusFilter,

            errorMessage,
            rowsPerPage,
            currentPage,
            totalRows
      } = useSettlement();

      const navigate = useNavigate();


      function handleOnRowClick(data) {
            if(!hasPermission('viewSettlementDetail')) return;

            navigate(data._id, { state: { name: data.settlement_id } })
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
            { id: 'settlement_id', label: 'ID', minWidth: 100 },
            { id: 'shop_mm_name', label: 'Shop Name', minWidth: 100 },
            { id: 'shop_phone_number', label: 'Phone Number', minWidth: 100 },
            { id: 'office_mm_name', label: 'Connected Office', minWidth: 100 },
            { id: 'committee_mm_name', label: 'Committee Name', minWidth: 100 },
            { id: 'settled_amount', label: 'Settled Amount', minWidth: 100 },
            { id: 'status_chip', label: 'Status', minWidth: 100 },
            { id: 'settled_date', label: 'Created date and time', minWidth: 100 },
            { id: 'created_by', label: 'Created By', minWidth: 100 },
      ];

      const createData = (data = []) => {
            return data.map(item => {
                  return {
                        ...item,
                        settled_amount: formatVal(item.settled_amount, 'number'),
                        shop_mm_name: item.shop?.mm_name ?? "-",
                        shop_phone_number: item.shop?.username ?? "-",
                        office_mm_name: item.office?.mm_name ?? "-",
                        committee_mm_name: item.committee_mm_name ?? "-",
                        settled_date: item.created_at ? formatVal(item.created_at, 'date') : '-',
                        created_by: item.created_by ?? '-',
                        status_chip: <StatusChip type={`${item.status == 'completed' ? 'success' : 'warning'}`} text={item.status} />,
                  }
            })
      }

      function handleOnError(){
            setRefreshFlag(!refreshFlag);
      }

      React.useEffect(() => {
            fetchSettlementList();
      }, [currentPage, rowsPerPage, searchTerm, regionCodeFilter, townshipCodeFilter, startDate, endDate, refreshFlag, statusFilter]);

      return (
            hasPermission('viewSettlementList') && 
            <SessionBox>
                  {
                        dialogProps.isOpen &&
                        <CreateSettlementDialog
                              dialogProps={dialogProps}
                              handleClose={() => setDialogProps({
                                    shop: {}, isOpen: false, mode: 'view'
                              })}
                              onCreateSuccess={() => {setRefreshFlag(!refreshFlag)}}
                        />
                  }
                  <SessionBoxHeader>
                        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                              <SearchBox
                                    placeholder='Search by Shop name, phone no, settlement Id'
                                    changedSearchTerm={changeSearchTerm}
                                    sx={{ width: 300 }} />
                              <Dropdown
                                    placeholder="Filter By Status"
                                    selectedOption={(status) => changeStatusFilter(status?.value || '')}
                                    dataSource={Object.keys(statusFilterValue).map(k => ({ label: k, value: statusFilterValue[k] }))}
                                    sx={{ minWidth: '200px' }}
                              />
                              <TYDateRangePicker editable={false} placeholder="Select Date Range" onChange={handleOnChange} style={{ margin: '12px 0px' }} />
                        </Box>
                        {/* <Button variant="contained" color="primary" onClick={() => setIsCreateDialogOpen(true)}>Create</Button> */}
                  </SessionBoxHeader>

                  <SessionBoxContent>
                        {/* TABLE */}
                        <BasicTable
                              isError={isError}
                              isLoading={isLoading}
                              errorMsg={errorMessage}
                              onError={() => handleOnError()}
                              columnsConfig={columns}
                              rowData={createData(settlements)}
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

export default SettlementListView;
