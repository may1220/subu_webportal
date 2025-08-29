import React from 'react';
import { Box } from '@mui/system';
import { BasicTable, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader, TYDateRangePicker } from '../../components';
import { useFundReceivingInvoice, useUser } from '../../features';
import dayjs from 'dayjs';
import { formatVal } from '../../utils/string';
import { useNavigate } from 'react-router-dom';

const FundReceivingInvoicesListView = () => {
      const { hasPermission } = useUser();
      const navigate = useNavigate();
      const [ refreshFlag, setRefreshFlag ] = React.useState(false);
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
            fetchFundReceivingInvoiceList
      } = useFundReceivingInvoice();


      function handleOnRowClick(data) {
            if(!hasPermission('viewFundReceivingInvoicesDetail')) return;
            navigate(data._id, { state: { name: data.invoice_no } })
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
            { id: 'invoice_no', label: 'Invoice ID', minWidth: 100 },
            { id: 'funding_receiving_invoice_date', label: 'Invoice Date', minWidth: 100 },
            { id: 'donor_name', label: 'Donor Name', minWidth: 100 },
            { id: 'funding_receiving_invoice_amount', label: 'Invoice Amount', minWidth: 100 },
            { id: 'created_by', label: 'Created By', minWidth: 100 },
      ];

      const createData = (data = []) => {
            return data.map(item => {
                  return {
                        ...item,
                        funding_receiving_invoice_amount: formatVal(item.funding_receiving_invoice_amount, 'number'),
                  }
            })
      }

      function handleOnError(){
            setRefreshFlag(!refreshFlag);
      }

      React.useEffect(() => {
            fetchFundReceivingInvoiceList();
      }, [currentPage, rowsPerPage, searchTerm, start_date, end_date, refreshFlag]);


      return (
            hasPermission('viewFundReceivingInvoicesList') && 
            <SessionBox>
                  <SessionBoxHeader>
                        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                              <SearchBox
                                    placeholder="Search by Donor Name, Invoice No"
                                    changedSearchTerm={changeSearchTerm}
                                    sx={{ minWidth: 200, mt: 3 }}
                              />
                              <TYDateRangePicker
                                    editable={false}
                                    placeholder="Select Date Range"
                                    onChange={handleOnChange}
                                    style={{ margin: '12px 0px' }} />
                        </Box>
                  </SessionBoxHeader>

                  <SessionBoxContent>
                        {/* TABLE */}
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
                  </SessionBoxContent>
            </SessionBox>
      )
}

export default FundReceivingInvoicesListView;
