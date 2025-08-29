import AddIcon from '@mui/icons-material/Add';
import { Box } from "@mui/system";
import React, { useState } from "react";
import { BasicTable, LoadingButton, SearchBox, StyledIconButton, TYDateRangePicker } from "../../components";
import CreateReceivingInvoicesDialog from "./_createReceivingInvoices";
import { formatVal } from '../../utils/string';
import dayjs from 'dayjs';
import { useNavigate, useParams } from "react-router-dom";
import { useFundReceivingInvoice, useUser } from '../../features';
import EditIcon from "@mui/icons-material/Edit";


/**
 * ### Member tab content
 * @param {String} committeeId  
 * @returns 
 */
const ReceivingInvoicesTabContent = (props) => {
      const { hasPermission } = useUser();
      const { receiving_id } = useParams();
      const [dialogProps, setDialogProps] = React.useState({ data: {}, isOpen: false, mode: 'view' });
      const [refreshFlag, setRefreshFlag] = useState(false);
      const navigate = useNavigate();

      const {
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
            fundReceivingInvoice,
            getFundReceivingInvoiceListByContractId
      } = useFundReceivingInvoice();

      function handleOnRowClick(data) {
            if (!hasPermission('viewFundReceivingInvoicesDetailUnderFundingContract')) return;
            navigate('invoice/' + data._id, { state: { name: data.invoice_no } })
      }

      const handleCreateOpen = () => {
            setDialogProps({
                  data: {},
                  isOpen: true,
                  mode: 'create'
            })
      }

      const handleEditOpen = (val) => {
            setDialogProps({
                  data: val,
                  isOpen: true,
                  mode: 'edit'
            })
      };

      const handleDialogClose = () => {
            setDialogProps({
                  data: {},
                  isOpen: false,
                  mode: 'view'
            })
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
            { id: 'invoice_no', label: 'Invoice No', minWidth: 100 },
            { id: 'reference_number', label: 'Reference Number', minWidth: 100 },
            { id: 'funding_receiving_invoice_date', label: 'Invoice Date', minWidth: 100 },
            { id: 'funding_receiving_invoice_amount', label: 'Total Amount', minWidth: 100 },
            { id: 'created_by', label: 'Created By', minWidth: 100 },
            { id: 'action', label: 'Action', minWidth: 100 }
      ];

      const createData = (data = []) => {
            return data.map(item => {
                  return {
                        ...item,
                        funding_receiving_invoice_amount: formatVal(item.funding_receiving_invoice_amount, 'number'),
                        action: (
                              <StyledIconButton onClick={(e) => { e.stopPropagation(); handleEditOpen(item) }} label="Edit" actionName="editAppVersion">
                                    <EditIcon sx={{ paddig: '10px' }} />
                              </StyledIconButton>
                              )
                  }
            })
      }
  
      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      React.useEffect(() => {
            getFundReceivingInvoiceListByContractId(receiving_id)
      }, [refreshFlag, currentPage, rowsPerPage, searchTerm, start_date, end_date]);


      return (
            hasPermission('viewFundReceivingInvoicesListUnderFundingContract') &&
            <Box sx={{ mt: 1 }}>
                  {/* <CreateReceivingInvoicesDialog
                        isOpen={isCreateDialogOpen}
                        handleClose={() => setIsCreateDialogOpen(false)}
                        onCreateSuccess={() => setRefreshFlag(!refreshFlag)}
                  /> */}
                  <CreateReceivingInvoicesDialog
                        dialogProps={dialogProps}
                        handleClose={handleDialogClose}
                        onCreateSuccess={() => { setRefreshFlag(!refreshFlag); props.onReceivingInvoiceCreateSuccess() }}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center ' }}>
                        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                              <SearchBox
                                    placeholder="Search by Invoice No"
                                    changedSearchTerm={changeSearchTerm}
                                    sx={{ minWidth: 200, mt: 3 }}
                              />

                              <TYDateRangePicker
                                    editable={false}
                                    placeholder="Select Date Range"
                                    onChange={handleOnChange}
                                    style={{ margin: '12px 0px' }}
                              />

                        </Box>
                        <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                              <LoadingButton
                                    isLoading={false}
                                    label="Create"
                                    onClick={handleCreateOpen}
                                    loadingIconSize={20}
                                    action="createFundReceivingInvoicesUnderFundingContract"
                              >
                                    <AddIcon sx={{ mr: 2 }} /> Create new
                              </LoadingButton>
                        </Box>
                  </Box>
                  <BasicTable
                        isLoading={isLoading}
                        isError={isError}
                        errorMsg={errorMsg}
                        onError={() => handleOnError()}
                        columnsConfig={columns}
                        rowData={createData(fundReceivingInvoice)}
                        rowsPerPage={rowsPerPage}
                        page={currentPage}
                        totalRow={totalRows}
                        handleChangePage={(val) => {
                              changeCurrentPage(val);
                        }}
                        handleChangeRowsPerPage={(val) => {
                              changeRowsPerPage(val);
                        }}
                        handleOnRowClick={handleOnRowClick}
                  />
            </Box>
      )
}

export default ReceivingInvoicesTabContent;