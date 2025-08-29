import { Button } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import { Box } from "@mui/system";
import React, {useState} from "react";
import { BasicTable,
            Dropdown, 
             SearchBox, TYDateRangePicker } from "../../components";
import { 
            // useFundAllocation, 
            useFundReceiving, 
            useMetaData 
      } from "../../features";
import CreateFundAllocationDialog from "./_createFundAllocation";
import { formatVal } from '../../utils/string';
import { useNavigate, useParams } from "react-router-dom";
import dayjs from 'dayjs';


/**
 * ### Member tab content
 * @param {String} committeeId  
 * @returns 
 */
const AllocationTabContent = (props) => {
      const { receiving_id } = useParams();
      const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
      const [refreshFlag, setRefreshFlag] = useState(false);
      const navigate = useNavigate();
      const {
            errorMsg,
            isLoading,
            isError,

            // Paganation
            allocationCurrentPage,
            allocationRowsPerPage,
            allocationTotalRows,
            
            // Filters
            allocationSearchTerm,
            allocationStart_date,
            allocationEnd_date,
            branchFilter,

            //actions
            changeAllocationStartDate,
            changeAllocationEndDate,
            changeAllocationSearchTerm,
            changeAllocationCurrentPage,
            changeAllocationRowsPerPage,
            allocation,
            getFundAllocationListByContractId,
            changeBranchFilter
      } = useFundReceiving();

      const { officeMeta } = useMetaData();
      const branch = officeMeta.filter(val => val.is_head == false);

      function handleOnChange(x) {
            // 2023-04-20 format 
            if (x) {
                  changeAllocationStartDate(dayjs(x[0]).format('YYYY-MM-DD'))
                  changeAllocationEndDate(dayjs(x[1]).format('YYYY-MM-DD'))
            } else {
                  changeAllocationStartDate(null)
                  changeAllocationEndDate(null)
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

      function handleOnRowClick(data) {
            navigate('allocation/' + data._id, { state: { name: data.id_number } })
      }

      React.useEffect(() => {
            getFundAllocationListByContractId(receiving_id);
      }, [allocationCurrentPage, allocationRowsPerPage, allocationSearchTerm, allocationStart_date, allocationEnd_date, 
            branchFilter, 
            refreshFlag]);

      React.useEffect(() => {
            changeAllocationCurrentPage(0);
      }, []);

      return (
            <Box sx={{ mt: 1 }}>
                  <CreateFundAllocationDialog
                        isOpen={isCreateDialogOpen}
                        handleClose={() => setIsCreateDialogOpen(false)}
                        onCreateSuccess={() => { setRefreshFlag(!refreshFlag); props.onAllocationCreateSuccess() }}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center ' }}>
                        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                              <SearchBox
                                    placeholder="Search by ID No"
                                    changedSearchTerm={changeAllocationSearchTerm}
                                    sx={{ minWidth: 200, mt: 3 }}
                              />
                              <Dropdown
                                    placeholder="Filter By Branch Name"
                                    selectedOption={(branch_id) => changeBranchFilter(branch_id?.id || '')}
                                    dataSource={branch.map(b => ({...b, label: b.label}))}
                                    sx={{minWidth: '200px'}}
                              />
                              <TYDateRangePicker
                                    editable={false} 
                                    placeholder="Select Date Range"
                                    onChange={handleOnChange}
                                    style={{ margin: '14px 0px' }}
                              />
                        </Box>
                        <Box sx={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                              <Button 
                                 onClick={() => setIsCreateDialogOpen(true)}
                                >
                                    <AddIcon sx={{ mr: 2 }} /> Create new
                              </Button>
                        </Box>
                  </Box>
                  <BasicTable
                        isLoading={isLoading}
                        isError={isError}
                        errorMsg={errorMsg}
                        onError={() => console.log('to handle the error')}
                        columnsConfig={columns}
                        rowData={createData(allocation)}
                        rowsPerPage={allocationRowsPerPage}
                        page={allocationCurrentPage}
                        totalRow={allocationTotalRows}
                        handleChangePage={(val) => {
                              changeAllocationCurrentPage(val);
                        }}
                        handleChangeRowsPerPage={(val) => {
                              changeAllocationRowsPerPage(val);
                        }}
                        handleOnRowClick={handleOnRowClick}
                  />
            </Box>
      )
}

export default AllocationTabContent;