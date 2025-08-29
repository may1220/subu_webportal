import React, {useState} from 'react';
import { Box } from '@mui/system';
import { BasicTable, ClearFilterButton, Dropdown, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader, TYDateRangePicker } from '../../components';
import { useFundAllocation, useMetaData, useUser } from "../../features";
import dayjs from 'dayjs';
import { formatVal } from '../../utils/string';
import { useNavigate } from 'react-router-dom';

const FundAllocationListView = () => {
      const { hasPermission } = useUser();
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
            branchFilter,

            //actions
            changeStartDate,
            changeEndDate,
            changeSearchTerm,
            changeCurrentPage,
            changeRowsPerPage,
            fundAllocation,
            fetchFundAllocationList,
            changeBranchFilter
      } = useFundAllocation();

      const { officeMeta, refreshMetaData } = useMetaData();
      const branch = officeMeta.filter(val => val.is_head == false);
      const [resetFlag, setResetFlag] = useState(false);
      const [ refreshFlag, setRefreshFlag ] = useState(false);
      const [dateRange, setDateRange] = useState([null, null]);
      const [selectedBranch, setSelectedBranch] = useState(null);

      function handleOnRowClick(data) {
        navigate( data._id, { state: { name: data.id_number } })
      }

      function handleOnChange(x) {
            // 2023-04-20 format 
            if (x) {
                  changeStartDate(dayjs(x[0]).format('YYYY-MM-DD'))
                  changeEndDate(dayjs(x[1]).format('YYYY-MM-DD'))
                  setDateRange(x);
            } else {
                  changeStartDate(null)
                  changeEndDate(null)
                  setDateRange([null, null])
            }
      }

      const columns = [
                { id: 'id_number', label: 'ID Number', minWidth: 100 },
                { id: 'allocated_date', label: 'Allocated Date', minWidth: 100 },
                { id: 'branch', label: 'Branch Name', minWidth: 100 },
                { id: 'fund_allocated_total_amount', label: 'Total Amount', minWidth: 100 },
                { id: 'created_by', label: 'Created By', minWidth: 100 },
        ];

        const createData = (data = []) => {
            return data.map(item => {
                  return {
                        ...item,
                        fund_allocated_total_amount: formatVal(item.fund_allocated_total_amount, 'number'),
                  }
            })
      }
      function handleOnError(){
            setRefreshFlag(!refreshFlag);
      }


      React.useEffect(() => {
        fetchFundAllocationList();
        refreshMetaData(['office']);
      }, [currentPage, rowsPerPage, searchTerm, start_date, end_date, branchFilter, refreshFlag]);

      React.useEffect(() => {
            if (resetFlag) {
                setDateRange([null, null]);
                changeStartDate(null);
                changeEndDate(null);
                setSelectedBranch(null);
                changeBranchFilter('');
                setResetFlag(false); // Reset the flag after clearing
            }
        }, [resetFlag]);

      return (
            hasPermission('viewFundAllocationList') && 
            <SessionBox>
                  <SessionBoxHeader>
                        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                              <SearchBox
                                    placeholder="Search by ID No"
                                    changedSearchTerm={changeSearchTerm}
                                    sx={{ minWidth: 200, mt: 3 }}
                                    reset={resetFlag}
                              />
                               <Dropdown
                                    placeholder="Filter By Branch Name"
                                    selectedOption={(branch_id) => {
                                          setSelectedBranch(branch_id);
                                          changeBranchFilter(branch_id?.id || '');
                                      }}
                                    dataSource={branch.map(b => ({...b, label: b.label}))}
                                    iniValue={selectedBranch}
                                    sx={{minWidth: '200px'}}
                                    reset={resetFlag}
                              />
                              <TYDateRangePicker
                                    editable={false}
                                    placeholder="Select Date Range"
                                    onChange={handleOnChange}
                                    style={{ margin: '12px 0px' }}
                                    reset={resetFlag}
                                    value={dateRange} 
                               />

                             <ClearFilterButton onClearFilter={() => setResetFlag(!resetFlag)}/>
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
                              rowData={createData(fundAllocation)}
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

export default FundAllocationListView;
