import React, { useState } from 'react';
import { Box } from '@mui/system';
import { BasicTable, LoadingButton, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader, StyledIconButton, TYDateRangePicker, } from '../../components';
import { useFundReceiving, useUser } from '../../features';
import dayjs from 'dayjs';
import CreateFundReceiving from './_create';
import { useNavigate } from 'react-router-dom';
import { formatVal } from '../../utils/string';
import EditIcon from '@mui/icons-material/Edit';
import EditFundReceiving from './_edit';

const FundReceivingListView = () => {
      const { hasPermission } = useUser();
      const {
            // Error Handling
            errorMsg,
            isLoading,
            isError,

            // Paganation
            currentPage,
            rowsPerPage,
            totalRows,

            // Filters
            searchTerm,
            start_date,
            end_date,

            //actions
            changeStartDate,
            changeEndDate,
            changeSearchTerm,
            changeCurrentPage,
            changeRowsPerPage,
            fundReceiving,
            fetchFundReceivingList
      } = useFundReceiving();


      const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
      const [editDialog, setEditDialog] = useState({ isOpen: false, data: null });
      const [refreshFlag, setRefreshFlag] = React.useState(false);

      const navigate = useNavigate();

      function handleOnRowClick(data) {
            if (!hasPermission('viewFundingContractDetail')) return;

            navigate(data._id, { state: { name: data.donor_name } })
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

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      function onEdit(data) {
            setEditDialog(prevState => ({ ...prevState, isOpen: true, data  }));
      }

      const columns = [
            { id: 'donor_name', label: 'Donor Name', minWidth: 100 },
            { id: 'funding_received_amount', label: 'Contract Amount', minWidth: 100 },
            { id: 'received_date', label: 'Fund Receiving Date', minWidth: 100 },
            { id: 'created_by', label: 'Created By', minWidth: 100 },
      ];
      hasPermission('editFundingContract') && columns.push(
            { id: 'action', label: 'Action', minWidth: 100 },
      )

      const createData = (data = []) => {
            return data.map(item => {
                  return {
                        ...item,
                        funding_received_amount: formatVal(item.funding_received_amount, 'number'),
                        action: hasPermission('editFundingContract') && 
                              <>
                                    <StyledIconButton onClick={(e) => { e.stopPropagation(); onEdit(item)}} label="Edit">
                                          <EditIcon sx={{ paddig: '10px' }} />
                                    </StyledIconButton>
                              </>
                  }
            })
      }

      React.useEffect(() => {
            fetchFundReceivingList();
      }, [currentPage, rowsPerPage, searchTerm, start_date, end_date, refreshFlag]);

      return (
            hasPermission('viewFundingContractList') &&
            <SessionBox>
                  <EditFundReceiving isOpen={editDialog.isOpen} data={editDialog.data} handleClose={() => setEditDialog(prevState => ({ ...prevState, isOpen: false }))}/>
                  <CreateFundReceiving isOpen={isCreateDialogOpen} handleClose={() => setIsCreateDialogOpen(false)} />
                  <SessionBoxHeader>
                        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                              <SearchBox
                                    placeholder='Search by Donor name'
                                    changedSearchTerm={changeSearchTerm}
                                    sx={{ width: 300 }} />
                              <TYDateRangePicker editable={false} placeholder="Select Date Range" onChange={handleOnChange} style={{ margin: '12px 0px' }} />
                        </Box>
                        <LoadingButton
                              isLoading={false}
                              label="Create"
                              onClick={() => setIsCreateDialogOpen(true)}
                              loadingIconSize={20}
                              action="createFundingContract"
                        />
                  </SessionBoxHeader>

                  <SessionBoxContent>
                        {/* TABLE */}
                        <BasicTable
                              isError={isError}
                              isLoading={isLoading}
                              errorMsg={errorMsg}
                              onError={() => handleOnError()}
                              columnsConfig={columns}
                              rowData={createData(fundReceiving)}
                              rowsPerPage={rowsPerPage}
                              page={currentPage}
                              totalRow={totalRows}
                              handleChangePage={changeCurrentPage}
                              handleChangeRowsPerPage={changeRowsPerPage}
                              handleOnRowClick={(row) => handleOnRowClick(row)}
                        />
                  </SessionBoxContent>
            </SessionBox>
      )
}

export default FundReceivingListView;
